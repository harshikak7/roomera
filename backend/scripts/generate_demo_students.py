
import argparse
import random
from decimal import Decimal

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.student import Student, RoomeraProfile
from app.models.preferences import StudentPreference
from app.models.questionnaire import QuestionnaireAnswer


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

MIN_DEMO_STUDENT_ID = 7
RANDOM_SEED = 20261228

QUESTION_KEYS = [
    "sleep_schedule",
    "cleanliness",
    "noise_tolerance",
    "study_environment",
    "personal_space",
    "guests",
    "social_style",
]

AVATAR_KEYS = [
    "minimal",
    "nature",
    "reader",
    "music",
    "coffee",
    "chill",
]


# --------------------------------------------------
# STUDENT PERSONALITY ARCHETYPES
# --------------------------------------------------

PERSONAS = [
    {
        "name": "organised",
        "bios": [
            "I like keeping my surroundings organised and following a steady routine.",
            "I am a fairly organised person who values cleanliness and a peaceful environment.",
            "I enjoy planning my day and keeping my personal space neat.",
        ],
        "interests": [
            "Reading, journaling, music",
            "Walking, cooking, movies",
            "Yoga, reading, photography",
        ],
        "answers": {
            "sleep_schedule": ["early_riser", "regular_schedule"],
            "cleanliness": ["daily_organised", "regular_weekly"],
            "noise_tolerance": ["quiet_environment", "low_background_noise"],
            "study_environment": ["room_silence", "library_focused"],
            "personal_space": ["strong_boundaries", "friendly_with_boundaries"],
            "guests": ["rare_guests", "occasional_planned"],
            "social_style": ["quiet_independent", "small_circle"],
        },
        "avatars": ["minimal", "reader", "nature"],
    },
    {
        "name": "night_owl",
        "bios": [
            "I am more productive at night and enjoy creative activities.",
            "My schedule is usually flexible, and I tend to stay up late.",
            "I enjoy music, late-night conversations and exploring new interests.",
        ],
        "interests": [
            "Music, movies, gaming",
            "Photography, music, cafés",
            "Gaming, sketching, movies",
        ],
        "answers": {
            "sleep_schedule": ["late_sleeper", "variable_schedule"],
            "cleanliness": ["regular_weekly", "relaxed_clutter"],
            "noise_tolerance": ["headphones_preferred", "noise_flexible"],
            "study_environment": ["flexible_study", "group_study"],
            "personal_space": ["friendly_with_boundaries", "shared_everyday"],
            "guests": ["occasional_planned", "frequent_social"],
            "social_style": ["shared_activities", "highly_social"],
        },
        "avatars": ["music", "chill"],
    },
    {
        "name": "academic",
        "bios": [
            "I enjoy learning new things and usually spend my free time studying or reading.",
            "I am focused on academics but also enjoy relaxing with friends.",
            "I prefer a balanced routine with enough time for college and personal interests.",
        ],
        "interests": [
            "Reading, coding, documentaries",
            "Technology, chess, podcasts",
            "Books, research, music",
        ],
        "answers": {
            "sleep_schedule": ["early_riser", "regular_schedule"],
            "cleanliness": ["daily_organised", "regular_weekly"],
            "noise_tolerance": ["quiet_environment", "low_background_noise"],
            "study_environment": ["room_silence", "library_focused"],
            "personal_space": ["strong_boundaries", "friendly_with_boundaries"],
            "guests": ["rare_guests", "occasional_planned"],
            "social_style": ["quiet_independent", "small_circle"],
        },
        "avatars": ["reader", "minimal"],
    },
    {
        "name": "easygoing",
        "bios": [
            "I am easygoing and believe that good communication makes sharing a room easier.",
            "I enjoy meeting people and adapting to different situations.",
            "I like keeping things simple and maintaining a comfortable living environment.",
        ],
        "interests": [
            "Movies, food, travelling",
            "Music, cafés, exploring",
            "Cooking, sports, movies",
        ],
        "answers": {
            "sleep_schedule": ["regular_schedule", "variable_schedule"],
            "cleanliness": ["regular_weekly", "relaxed_clutter"],
            "noise_tolerance": ["low_background_noise", "noise_flexible"],
            "study_environment": ["flexible_study", "group_study"],
            "personal_space": ["friendly_with_boundaries", "shared_everyday"],
            "guests": ["occasional_planned", "frequent_social"],
            "social_style": ["small_circle", "shared_activities"],
        },
        "avatars": ["coffee", "chill", "nature"],
    },
    {
        "name": "social",
        "bios": [
            "I enjoy meeting new people and making memories through shared activities.",
            "I am outgoing, enjoy conversations and like exploring new places.",
            "I enjoy spending time with friends but also understand the importance of boundaries.",
        ],
        "interests": [
            "Dancing, travelling, music",
            "Sports, cafés, movies",
            "Events, photography, exploring",
        ],
        "answers": {
            "sleep_schedule": ["regular_schedule", "late_sleeper"],
            "cleanliness": ["shared_space_priority", "regular_weekly"],
            "noise_tolerance": ["noise_flexible", "low_background_noise"],
            "study_environment": ["group_study", "flexible_study"],
            "personal_space": ["social_and_open", "shared_everyday"],
            "guests": ["frequent_social", "occasional_planned"],
            "social_style": ["highly_social", "shared_activities"],
        },
        "avatars": ["music", "coffee"],
    },
    {
        "name": "private",
        "bios": [
            "I value personal space and prefer a calm and comfortable living environment.",
            "I am friendly but appreciate having some quiet time to myself.",
            "I enjoy my own hobbies and believe mutual respect is important when sharing a room.",
        ],
        "interests": [
            "Reading, painting, music",
            "Walking, photography, books",
            "Movies, journaling, cooking",
        ],
        "answers": {
            "sleep_schedule": ["early_riser", "regular_schedule"],
            "cleanliness": ["daily_organised", "shared_space_priority"],
            "noise_tolerance": ["quiet_environment", "low_background_noise"],
            "study_environment": ["room_silence", "library_focused"],
            "personal_space": ["strong_boundaries", "friendly_with_boundaries"],
            "guests": ["rare_guests", "occasional_planned"],
            "social_style": ["quiet_independent", "small_circle"],
        },
        "avatars": ["minimal", "nature", "reader"],
    },
    {
        "name": "creative",
        "bios": [
            "I enjoy creative hobbies and trying new things whenever I get the chance.",
            "I like expressing myself through music, art and photography.",
            "I am curious, creative and enjoy a mix of quiet time and social activities.",
        ],
        "interests": [
            "Sketching, music, photography",
            "Design, movies, travelling",
            "Painting, dancing, cafés",
        ],
        "answers": {
            "sleep_schedule": ["late_sleeper", "variable_schedule"],
            "cleanliness": ["relaxed_clutter", "regular_weekly"],
            "noise_tolerance": ["headphones_preferred", "low_background_noise"],
            "study_environment": ["flexible_study", "group_study"],
            "personal_space": ["friendly_with_boundaries", "shared_everyday"],
            "guests": ["occasional_planned", "frequent_social"],
            "social_style": ["shared_activities", "small_circle"],
        },
        "avatars": ["music", "reader", "chill"],
    },
    {
        "name": "active",
        "bios": [
            "I enjoy staying active and spending my free time playing sports or exploring.",
            "I like maintaining a healthy routine and trying different activities.",
            "I enjoy fitness, outdoor activities and spending time with friends.",
        ],
        "interests": [
            "Badminton, fitness, travelling",
            "Cricket, running, music",
            "Football, gym, movies",
        ],
        "answers": {
            "sleep_schedule": ["early_riser", "regular_schedule"],
            "cleanliness": ["daily_organised", "shared_space_priority"],
            "noise_tolerance": ["noise_flexible", "low_background_noise"],
            "study_environment": ["group_study", "library_focused"],
            "personal_space": ["friendly_with_boundaries", "social_and_open"],
            "guests": ["frequent_social", "occasional_planned"],
            "social_style": ["highly_social", "shared_activities"],
        },
        "avatars": ["nature", "coffee", "chill"],
    },
]


# --------------------------------------------------
# PREFERENCE GENERATION
# --------------------------------------------------

AC_OPTIONS = [
    "ac",
    "non_ac",
    "no_preference",
]

SHARING_OPTIONS = [
    "single",
    "double",
    "triple",
    "any",
]

SERVICE_OPTIONS = [
    "required",
    "not_required",
    "no_preference",
]

BUDGETS = {
    "monthly": [4000, 5000, 6000, 7000, 8000, 9000, 10000, 12000, 15000],
    "semester": [24000, 30000, 36000, 42000, 48000, 54000, 60000, 72000, 90000],
    "yearly": [48000, 60000, 72000, 84000, 96000, 108000, 120000, 144000, 180000],
}


def generate_preferences(rng):
    # Some students have not decided their budget yet.
    if rng.random() < 0.10:
        budget_max = None
        budget_period = None
    else:
        budget_period = rng.choice(list(BUDGETS.keys()))
        budget_max = Decimal(str(rng.choice(BUDGETS[budget_period])))

    return {
        "ac_preference": rng.choice(AC_OPTIONS),
        "budget_max": budget_max,
        "budget_period": budget_period,
        "sharing_preference": rng.choice(SHARING_OPTIONS),
        "laundry_preference": rng.choice(SERVICE_OPTIONS),
        "mess_preference": rng.choice(SERVICE_OPTIONS),
    }


# --------------------------------------------------
# PROFILE GENERATION
# --------------------------------------------------

def generate_profile(rng, persona):
    bio = rng.choice(persona["bios"])

    additional_details = [
        "I value open communication and mutual respect.",
        "I believe a comfortable room starts with understanding each other's habits.",
        "I am happy to share responsibilities and keep things fair.",
        "I enjoy a good balance between college, hobbies and downtime.",
        "I appreciate people who are considerate and straightforward.",
        "I am always open to learning and trying something new.",
    ]

    bio = f"{bio} {rng.choice(additional_details)}"

    interests = rng.choice(persona["interests"])

    return {
        "bio": bio[:500],
        "interests": interests[:500],
        "avatar_key": rng.choice(persona["avatars"]),
    }


# --------------------------------------------------
# QUESTIONNAIRE GENERATION
# --------------------------------------------------

def generate_answers(rng, persona):
    answers = {}

    for question_key in QUESTION_KEYS:
        allowed_values = persona["answers"][question_key]
        answers[question_key] = rng.choice(allowed_values)

    return answers


# --------------------------------------------------
# DATABASE GENERATION
# --------------------------------------------------

def generate_demo_data(apply_changes=False):
    rng = random.Random(RANDOM_SEED)

    with SessionLocal() as db:
        students = db.scalars(
            select(Student)
            .where(Student.id >= MIN_DEMO_STUDENT_ID)
            .order_by(Student.id)
        ).all()

        if not students:
            print("No demo students found with IDs 7 or above.")
            return

        print(f"\nFound {len(students)} students with IDs 7 or above.")

        if not apply_changes:
            print("\nDRY RUN: No database changes were made.")
            print("Student IDs:", [student.id for student in students])
            print("\nRun again with --apply to generate the data.")
            return

        profile_count = 0
        preference_count = 0
        answer_count = 0

        for student in students:
            # A separate deterministic random generator per student.
            student_rng = random.Random(RANDOM_SEED + student.id)

            persona = student_rng.choice(PERSONAS)

            profile_data = generate_profile(student_rng, persona)
            preference_data = generate_preferences(student_rng)
            answer_data = generate_answers(student_rng, persona)

            # --------------------------------------
            # PROFILE: create or update
            # --------------------------------------

            profile = student.profile

            if profile is None:
                profile = RoomeraProfile(student_id=student.id)
                db.add(profile)

            profile.bio = profile_data["bio"]
            profile.interests = profile_data["interests"]
            profile.avatar_key = profile_data["avatar_key"]

            profile_count += 1

            # --------------------------------------
            # PREFERENCES: create or update
            # --------------------------------------

            preferences = student.preferences

            if preferences is None:
                preferences = StudentPreference(student_id=student.id)
                db.add(preferences)

            for key, value in preference_data.items():
                setattr(preferences, key, value)

            preference_count += 1

            # --------------------------------------
            # QUESTIONNAIRE: create or update
            # --------------------------------------

            existing_answers = {
                answer.question_key: answer
                for answer in student.questionnaire_answers
            }

            for question_key, answer_value in answer_data.items():
                existing_answer = existing_answers.get(question_key)

                if existing_answer:
                    existing_answer.answer_value = answer_value
                else:
                    db.add(
                        QuestionnaireAnswer(
                            student_id=student.id,
                            question_key=question_key,
                            answer_value=answer_value,
                        )
                    )

                answer_count += 1

        try:
            db.commit()
        except Exception:
            db.rollback()
            raise

        print("\nDemo data generated successfully.")
        print("------------------------------------")
        print(f"Students processed: {len(students)}")
        print(f"Profiles created/updated: {profile_count}")
        print(f"Preferences created/updated: {preference_count}")
        print(f"Questionnaire answers created/updated: {answer_count}")
        print("------------------------------------")
        print("Student records and IDs 1-6 were not modified.")
        print("Interactions and matches were not modified.")


# --------------------------------------------------
# COMMAND LINE
# --------------------------------------------------

if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Generate varied Roomera demo student data."
    )

    parser.add_argument(
        "--apply",
        action="store_true",
        help="Apply generated data to the database.",
    )

    args = parser.parse_args()

    generate_demo_data(apply_changes=args.apply)
