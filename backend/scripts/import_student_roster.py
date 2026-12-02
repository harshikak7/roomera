
from __future__ import annotations

import argparse
import sys
from collections import Counter
from pathlib import Path
from typing import Any

from email_validator import EmailNotValidError, validate_email
from openpyxl import load_workbook
from sqlalchemy import select

# Add the backend directory to Python's import path.
BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

from app.db.session import SessionLocal
from app.models.student import Student

REQUIRED_COLUMNS = {
    "student_code": {"student_id", "student_code", "student id"},
    "full_name": {"name", "full_name", "full name"},
    "institutional_email": {
        "email",
        "institutional_email",
        "institutional email",
    },
    "gender": {"gender"},
    "course": {"course"},
    "academic_year": {"academic_year", "academic year", "year"},
    "eligible_for_hostel": {
        "eligible_for_hostel",
        "eligible for hostel",
    },
    "is_active": {"is_active", "is active"},
}


def normalize_header(value: Any) -> str:
    return str(value or "").strip().lower().replace("-", "_")


def parse_boolean(value: Any) -> bool:
    if isinstance(value, bool):
        return value

    normalized = str(value).strip().lower()

    if normalized in {"true", "yes", "1", "y"}:
        return True

    if normalized in {"false", "no", "0", "n"}:
        return False

    raise ValueError(f"Expected TRUE/FALSE, YES/NO or 1/0; got {value!r}")


def parse_row(
    row_number: int,
    values: tuple[Any, ...],
    column_positions: dict[str, int],
) -> tuple[dict[str, Any] | None, list[str]]:
    errors: list[str] = []

    def get_value(field: str) -> Any:
        position = column_positions[field]
        return values[position] if position < len(values) else None

    student_code = str(get_value("student_code") or "").strip().upper()
    full_name = str(get_value("full_name") or "").strip()
    email = str(get_value("institutional_email") or "").strip().lower()
    gender = str(get_value("gender") or "").strip().lower()
    course = str(get_value("course") or "").strip()

    if not student_code:
        errors.append("Student ID is missing")

    if not full_name:
        errors.append("Name is missing")

    if not course:
        errors.append("Course is missing")

    if gender not in {"male", "female"}:
        errors.append("Gender must be Male or Female")
    else:
        gender = gender.capitalize()

    try:
        email = validate_email(
            email,
            check_deliverability=False,
        ).normalized
    except EmailNotValidError:
        errors.append(f"Invalid email address: {email!r}")

    try:
        academic_year = int(get_value("academic_year"))
        if not 1 <= academic_year <= 6:
            raise ValueError
    except (TypeError, ValueError):
        academic_year = 0
        errors.append("Academic year must be a number between 1 and 6")

    try:
        eligible_for_hostel = parse_boolean(
            get_value("eligible_for_hostel")
        )
    except ValueError as exc:
        eligible_for_hostel = False
        errors.append(f"Eligible_For_Hostel: {exc}")

    try:
        is_active = parse_boolean(get_value("is_active"))
    except ValueError as exc:
        is_active = False
        errors.append(f"Is_Active: {exc}")

    if errors:
        return None, [f"Row {row_number}: {error}" for error in errors]

    return {
        "student_code": student_code,
        "full_name": full_name,
        "institutional_email": email,
        "gender": gender,
        "course": course,
        "academic_year": academic_year,
        "eligible_for_hostel": eligible_for_hostel,
        "is_active": is_active,
    }, []


def load_roster(file_path: Path) -> tuple[list[dict], list[str]]:
    if not file_path.exists():
        raise FileNotFoundError(f"Excel file not found: {file_path}")

    workbook = load_workbook(
        filename=file_path,
        read_only=True,
        data_only=True,
    )

    if "Students" not in workbook.sheetnames:
        raise ValueError("The workbook must contain a 'Students' worksheet.")

    worksheet = workbook["Students"]
    rows = worksheet.iter_rows(values_only=True)

    try:
        headers = next(rows)
    except StopIteration:
        raise ValueError("The Students worksheet is empty.")

    normalized_headers = [normalize_header(header) for header in headers]

    column_positions: dict[str, int] = {}

    for field, aliases in REQUIRED_COLUMNS.items():
        matching_positions = [
            index
            for index, header in enumerate(normalized_headers)
            if header in aliases
        ]

        if not matching_positions:
            raise ValueError(
                f"Missing required Excel column for '{field}'. "
                f"Accepted names: {sorted(aliases)}"
            )

        column_positions[field] = matching_positions[0]

    valid_records: list[dict] = []
    errors: list[str] = []

    for row_number, values in enumerate(rows, start=2):
        if not values or all(value is None for value in values):
            continue

        record, row_errors = parse_row(
            row_number,
            values,
            column_positions,
        )

        errors.extend(row_errors)

        if record:
            valid_records.append(record)

    workbook.close()
    return valid_records, errors


def find_workbook_duplicates(records: list[dict]) -> list[str]:
    errors: list[str] = []

    code_counts = Counter(record["student_code"] for record in records)
    email_counts = Counter(
        record["institutional_email"] for record in records
    )

    for code, count in code_counts.items():
        if count > 1:
            errors.append(
                f"Duplicate Student ID in workbook: {code} ({count} occurrences)"
            )

    for email, count in email_counts.items():
        if count > 1:
            errors.append(
                f"Duplicate email in workbook: {email} ({count} occurrences)"
            )

    return errors


def find_database_duplicates(
    records: list[dict],
    db,
) -> list[str]:
    codes = {record["student_code"] for record in records}
    emails = {record["institutional_email"] for record in records}

    existing_rows = db.execute(
        select(Student.student_code, Student.institutional_email).where(
            (Student.student_code.in_(codes))
            | (Student.institutional_email.in_(emails))
        )
    ).all()

    errors: list[str] = []

    for existing_code, existing_email in existing_rows:
        if existing_code in codes:
            errors.append(
                f"Student ID already exists in database: {existing_code}"
            )

        if existing_email in emails:
            errors.append(
                f"Email already exists in database: {existing_email}"
            )

    return errors


def print_preview(records: list[dict]) -> None:
    print("\n========== ROOMERA ROSTER PREVIEW ==========")
    print(f"Valid records: {len(records)}")

    if not records:
        print("No valid records to preview.")
        return

    print("\nFirst 10 records:")

    for record in records[:10]:
        print(
            f"{record['student_code']} | "
            f"{record['full_name']} | "
            f"{record['institutional_email']} | "
            f"{record['gender']} | "
            f"{record['course']} | "
            f"Year {record['academic_year']} | "
            f"Hostel eligible: {record['eligible_for_hostel']}"
        )

    print("============================================\n")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Validate and safely import the Roomera student roster."
    )

    parser.add_argument(
        "file",
        type=Path,
        help="Path to the Excel roster workbook.",
    )

    parser.add_argument(
        "--commit",
        action="store_true",
        help="Write the validated roster into PostgreSQL.",
    )

    args = parser.parse_args()

    try:
        records, validation_errors = load_roster(args.file)
    except Exception as exc:
        print(f"\nIMPORT ERROR: {exc}")
        raise SystemExit(1)

    workbook_errors = find_workbook_duplicates(records)
    all_errors = validation_errors + workbook_errors

    print_preview(records)

    if validation_errors:
        print("VALIDATION ERRORS:")
        for error in validation_errors:
            print(f" - {error}")

    if workbook_errors:
        print("\nWORKBOOK DUPLICATES:")
        for error in workbook_errors:
            print(f" - {error}")

    if not records:
        print("\nNo valid records found. Nothing to import.")
        raise SystemExit(1)

    db = SessionLocal()

    try:
        database_errors = find_database_duplicates(records, db)
        all_errors.extend(database_errors)

        if database_errors:
            print("\nDATABASE DUPLICATES:")
            for error in database_errors:
                print(f" - {error}")

        if all_errors:
            print(
                f"\nImport blocked: {len(all_errors)} issue(s) found. "
                "Fix the workbook and run the preview again."
            )
            raise SystemExit(1)

        print(f"\nValidation successful: {len(records)} records are ready.")

        if not args.commit:
            print(
                "\nPREVIEW ONLY: The database has not been changed.\n"
                "Run the same command with --commit to import these records."
            )
            return

        db.add_all([Student(**record) for record in records])
        db.commit()

        print(
            f"\nSUCCESS: {len(records)} student records imported into PostgreSQL."
        )

    except SystemExit:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        print(f"\nIMPORT FAILED. All changes rolled back: {exc}")
        raise SystemExit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()
