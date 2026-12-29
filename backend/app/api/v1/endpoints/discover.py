from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.api.dependencies import get_current_student
from app.db.session import get_db
from app.models.student import Student
from app.models.roommate_interaction import (
    RoommateInteraction,
    RoommateMatch,
)
from app.schemas.discover import (
    RoommateCandidateResponse,
    RoommateDiscoveryResponse,
)
from app.schemas.roommate_interaction import (
    RoommateInteractionCreate,
    RoommateInteractionResponse,
    RoommateMatchesResponse,
    RoommateMatchResponse,
    RoommateMatchStudentResponse,
)
from app.services.compatibility import calculate_compatibility


router = APIRouter(prefix="/discover", tags=["Discover"])

REQUIRED_QUESTION_KEYS = {
    "sleep_schedule",
    "cleanliness",
    "noise_tolerance",
    "study_environment",
    "personal_space",
    "guests",
    "social_style",
}


def has_completed_onboarding(student: Student) -> bool:
    profile = student.profile
    preferences = student.preferences

    profile_complete = bool(
        profile
        and profile.bio
        and profile.bio.strip()
    )

    preferences_complete = preferences is not None

    answered_keys = {
        answer.question_key
        for answer in student.questionnaire_answers
    }

    answers_complete = REQUIRED_QUESTION_KEYS.issubset(
        answered_keys
    )

    return (
        profile_complete
        and preferences_complete
        and answers_complete
    )


def load_student_with_details(db: Session, student_id: int):
    return db.scalar(
        select(Student)
        .options(
            selectinload(Student.profile),
            selectinload(Student.preferences),
            selectinload(Student.questionnaire_answers),
        )
        .where(Student.id == student_id)
    )


def get_match_pair(first_id: int, second_id: int):
    return min(first_id, second_id), max(first_id, second_id)


def get_candidate_response(candidate, compatibility):
    profile = candidate.profile

    return RoommateCandidateResponse(
        id=candidate.id,
        full_name=candidate.full_name,
        gender=candidate.gender,
        course=candidate.course,
        academic_year=candidate.academic_year,
        bio=profile.bio if profile else None,
        avatar_key=profile.avatar_key if profile else None,
        interests=profile.interests if profile else None,
        is_demo=candidate.is_demo,
        compatibility_score=compatibility["score"],
        compatibility_label=compatibility["label"],
        compatibility_reasons=compatibility["reasons"],
    )


@router.get(
    "/roommates",
    response_model=RoommateDiscoveryResponse,
)
def discover_roommates(
    search: str | None = Query(default=None, max_length=100),
    limit: int = Query(default=12, ge=1, le=30),
    offset: int = Query(default=0, ge=0),
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    current_student = load_student_with_details(
        db,
        student.id,
    )

    if not current_student or not has_completed_onboarding(
        current_student
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Complete your profile, living preferences, and all lifestyle questions before discovering roommates.",
        )

    # Students already liked or passed by the current user.
    interacted_ids = select(
        RoommateInteraction.target_student_id
    ).where(
        RoommateInteraction.actor_student_id
        == current_student.id
    )

    candidates_query = (
        select(Student)
        .options(
            selectinload(Student.profile),
            selectinload(Student.preferences),
            selectinload(Student.questionnaire_answers),
        )
        .where(
            Student.id != current_student.id,
            Student.is_active.is_(True),
            Student.eligible_for_hostel.is_(True),
            
            func.lower(Student.gender)
            == current_student.gender.strip().lower(),
            ~Student.id.in_(interacted_ids),
        )
    )

    if search and search.strip():
        search_term = f"%{search.strip()}%"

        candidates_query = candidates_query.where(
            or_(
                Student.full_name.ilike(search_term),
                Student.course.ilike(search_term),
            )
        )

    candidates = db.scalars(candidates_query).all()

    ranked_candidates = []

    for candidate in candidates:
        if not has_completed_onboarding(candidate):
            continue

        compatibility = calculate_compatibility(
            current_student,
            candidate,
        )

        score = compatibility["score"]

        # Real students must meet the 50% threshold.
        # Demo profiles are previews and can appear below 50%.
        if not candidate.is_demo:
            if score is None or score < 50:
                continue

        ranked_candidates.append(
            (candidate, compatibility)
        )

    ranked_candidates.sort(
        key=lambda item: (
            item[0].is_demo,
            item[1]["score"] is None,
            -(item[1]["score"] or 0),
            item[0].full_name.lower(),
        )
    )

    total = len(ranked_candidates)
    page = ranked_candidates[offset:offset + limit]

    results = [
        get_candidate_response(candidate, compatibility)
        for candidate, compatibility in page
    ]

    return RoommateDiscoveryResponse(
        candidates=results,
        total=total,
        limit=limit,
        offset=offset,
        has_more=offset + len(results) < total,
    )


@router.post(
    "/interactions",
    response_model=RoommateInteractionResponse,
)
def create_roommate_interaction(
    payload: RoommateInteractionCreate,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    current_student = load_student_with_details(
        db,
        student.id,
    )

    if not current_student or not has_completed_onboarding(
        current_student
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Complete your onboarding before interacting with roommates.",
        )

    if payload.target_student_id == current_student.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot interact with your own profile.",
        )

    target = load_student_with_details(
        db,
        payload.target_student_id,
    )

    if (
        not target
        or not target.is_active
        or not target.eligible_for_hostel
        or target.is_demo
        or target.gender.strip().lower()
        != current_student.gender.strip().lower()
        or not has_completed_onboarding(target)
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="This student is not available for roommate discovery.",
        )
    target_compatibility = calculate_compatibility(
        current_student,
        target,
    )

    target_score = target_compatibility["score"]

    if target_score is None or target_score < 50:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="This student does not meet the minimum compatibility requirement.",
        )
    interaction = db.scalar(
        select(RoommateInteraction).where(
            RoommateInteraction.actor_student_id
            == current_student.id,
            RoommateInteraction.target_student_id
            == target.id,
        )
    )

    if interaction:
        # A repeated swipe does not create duplicate records.
        # Allow a changed decision to update the existing interaction.
        interaction.action = payload.action
    else:
        interaction = RoommateInteraction(
            actor_student_id=current_student.id,
            target_student_id=target.id,
            action=payload.action,
        )
        db.add(interaction)

    db.flush()

    matched = False
    match_id = None

    if payload.action == "like":
        reciprocal_like = db.scalar(
            select(RoommateInteraction).where(
                RoommateInteraction.actor_student_id
                == target.id,
                RoommateInteraction.target_student_id
                == current_student.id,
                RoommateInteraction.action == "like",
            )
        )

        if reciprocal_like:
            low_id, high_id = get_match_pair(
                current_student.id,
                target.id,
            )

            existing_match = db.scalar(
                select(RoommateMatch).where(
                    RoommateMatch.student_low_id == low_id,
                    RoommateMatch.student_high_id == high_id,
                )
            )

            if existing_match:
                existing_match.status = "active"
                match_id = existing_match.id
            else:
                new_match = RoommateMatch(
                    student_low_id=low_id,
                    student_high_id=high_id,
                    status="active",
                )
                db.add(new_match)
                db.flush()
                match_id = new_match.id

            matched = True

    db.commit()

    if matched:
        return RoommateInteractionResponse(
            action=payload.action,
            matched=True,
            match_id=match_id,
            message="It's a match! You both liked each other.",
        )

    message = (
        "Profile passed."
        if payload.action == "pass"
        else "Like saved. You'll match if they like you too."
    )

    return RoommateInteractionResponse(
        action=payload.action,
        matched=False,
        match_id=None,
        message=message,
    )


@router.get(
    "/matches",
    response_model=RoommateMatchesResponse,
)
def get_roommate_matches(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    match_query = (
        select(RoommateMatch)
        .where(
            or_(
                RoommateMatch.student_low_id == student.id,
                RoommateMatch.student_high_id == student.id,
            ),
            RoommateMatch.status == "active",
        )
        .order_by(RoommateMatch.created_at.desc())
    )

    matches = db.scalars(match_query).all()

    results = []

    for match in matches:
        other_student_id = (
            match.student_high_id
            if match.student_low_id == student.id
            else match.student_low_id
        )

        other_student = load_student_with_details(
            db,
            other_student_id,
        )

        if not other_student:
            continue

        profile = other_student.profile

        results.append(
            RoommateMatchResponse(
                id=match.id,
                status=match.status,
                created_at=match.created_at.isoformat(),
                student=RoommateMatchStudentResponse(
                    id=other_student.id,
                    full_name=other_student.full_name,
                    course=other_student.course,
                    academic_year=other_student.academic_year,
                    bio=profile.bio if profile else None,
                    avatar_key=profile.avatar_key if profile else None,
                    interests=profile.interests if profile else None,
                ),
            )
        )

    return RoommateMatchesResponse(
        matches=results,
        total=len(results),
    )

QUESTION_LABELS = {
    "sleep_schedule": "Sleep schedule",
    "cleanliness": "Cleanliness",
    "noise_tolerance": "Noise tolerance",
    "study_environment": "Study environment",
    "personal_space": "Personal space",
    "guests": "Guests",
    "social_style": "Social style",
}


def build_match_comparison(current_student, other_student):

    current_answers = {
        answer.question_key: answer.answer_value
        for answer in current_student.questionnaire_answers
    }

    other_answers = {
        answer.question_key: answer.answer_value
        for answer in other_student.questionnaire_answers
    }

    comparisons = []

    for key, label in QUESTION_LABELS.items():

        mine = current_answers.get(key)
        theirs = other_answers.get(key)

        if mine is None or theirs is None:
            continue

        comparisons.append({
            "key": key,
            "label": label,
            "my_answer": mine,
            "their_answer": theirs,
            "same": mine == theirs,
        })

    my_preferences = current_student.preferences
    their_preferences = other_student.preferences

    preference_fields = [
        ("ac_preference", "AC preference"),
        ("sharing_preference", "Room sharing"),
        ("laundry_preference", "Laundry"),
        ("mess_preference", "Mess preference"),
        ("budget_period", "Budget period"),
    ]

    preferences = []

    for field, label in preference_fields:

        mine = getattr(my_preferences, field, None)
        theirs = getattr(their_preferences, field, None)

        if mine is None or theirs is None:
            continue

        preferences.append({
            "label": label,
            "my_answer": str(mine),
            "their_answer": str(theirs),
            "same": mine == theirs,
        })

    # Compare budgets only when both use the same period.
    if (
        my_preferences.budget_max is not None
        and their_preferences.budget_max is not None
        and my_preferences.budget_period
        == their_preferences.budget_period
    ):
        preferences.append({
            "label": "Maximum budget",
            "my_answer": str(my_preferences.budget_max),
            "their_answer": str(their_preferences.budget_max),
            "same": (
                my_preferences.budget_max
                == their_preferences.budget_max
            ),
        })

    return {
        "questions": comparisons,
        "preferences": preferences,
    }


@router.get("/matches/{match_id}/details")
def get_match_details(
    match_id: int,
    current_student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):

    match = db.scalar(
        select(RoommateMatch).where(
            RoommateMatch.id == match_id,
            RoommateMatch.status == "active",
            or_(
                RoommateMatch.student_low_id == current_student.id,
                RoommateMatch.student_high_id == current_student.id,
            ),
        )
    )

    if not match:
        raise HTTPException(
            status_code=404,
            detail="Active match not found.",
        )

    other_id = (
        match.student_high_id
        if match.student_low_id == current_student.id
        else match.student_low_id
    )

    current = load_student_with_details(
        db,
        current_student.id,
    )

    other = load_student_with_details(
        db,
        other_id,
    )

    if not current or not other:
        raise HTTPException(404, "Student details not found.")

    comparison = build_match_comparison(
        current,
        other,
    )

    compatibility = calculate_compatibility(
        current,
        other,
    )

    return {
        "match_id": match.id,
        "student": {
            "id": other.id,
            "full_name": other.full_name,
            "gender": other.gender,
            "course": other.course,
            "academic_year": other.academic_year,
            "bio": other.profile.bio if other.profile else None,
            "avatar_key": (
                other.profile.avatar_key if other.profile else None
            ),
            "interests": (
                other.profile.interests if other.profile else None
            ),
        },
        "compatibility_score": compatibility["score"],
        "compatibility_label": compatibility["label"],
        "compatibility_reasons": compatibility["reasons"],
        "comparison": comparison,
    }