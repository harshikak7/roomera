
from decimal import Decimal


NEUTRAL_VALUES = {
    "no_preference",
    "any",
    "",
    None,
}

QUESTION_WEIGHTS = {
    "sleep_schedule": 2,
    "cleanliness": 2,
    "noise_tolerance": 2,
    "study_environment": 2,
    "personal_space": 2,
    "guests": 1,
    "social_style": 1,
}

PREFERENCE_WEIGHTS = {
    "ac_preference": 1,
    "sharing_preference": 1,
    "laundry_preference": 1,
    "mess_preference": 1,
}


def calculate_compatibility(current_student, candidate):
    current_answers = {
        answer.question_key: answer.answer_value
        for answer in current_student.questionnaire_answers
    }

    candidate_answers = {
        answer.question_key: answer.answer_value
        for answer in candidate.questionnaire_answers
    }

    earned = 0
    possible = 0
    reasons = []

    # Compare lifestyle questionnaire answers.
    for key, weight in QUESTION_WEIGHTS.items():
        first = current_answers.get(key)
        second = candidate_answers.get(key)

        if not first or not second:
            continue

        possible += weight

        if first == second:
            earned += weight

            reason = {
                "sleep_schedule": "Similar sleep schedules",
                "cleanliness": "Similar cleanliness habits",
                "noise_tolerance": "Similar noise preferences",
                "study_environment": "Similar study environments",
                "personal_space": "Similar personal space preferences",
                "guests": "Similar preferences about guests",
                "social_style": "Similar social preferences",
            }.get(key)

            if reason:
                reasons.append(reason)

    # Compare living preferences.
    first_preferences = current_student.preferences
    second_preferences = candidate.preferences

    if first_preferences and second_preferences:
        for key, weight in PREFERENCE_WEIGHTS.items():
            first = getattr(first_preferences, key)
            second = getattr(second_preferences, key)

            if first in NEUTRAL_VALUES or second in NEUTRAL_VALUES:
                continue

            possible += weight

            if first == second:
                earned += weight

                reason = {
                    "ac_preference": "Same AC preference",
                    "sharing_preference": "Similar room-sharing preference",
                    "laundry_preference": "Same laundry preference",
                    "mess_preference": "Same mess preference",
                }.get(key)

                if reason:
                    reasons.append(reason)

        # Compare budgets only when both students use the same period.
        first_budget = first_preferences.budget_max
        second_budget = second_preferences.budget_max

        same_period = (
            first_preferences.budget_period
            and first_preferences.budget_period
            == second_preferences.budget_period
        )

        if (
            first_budget is not None
            and second_budget is not None
            and same_period
        ):
            first_budget = Decimal(str(first_budget))
            second_budget = Decimal(str(second_budget))

            possible += 1

            difference = abs(first_budget - second_budget)
            larger_budget = max(first_budget, second_budget)

            if larger_budget == 0:
                budget_score = 1
            else:
                budget_score = max(
                    Decimal("0"),
                    Decimal("1") - difference / larger_budget,
                )

            earned += float(budget_score)

            if budget_score >= Decimal("0.8"):
                reasons.append("Similar accommodation budgets")

    if possible == 0:
        return {
            "score": None,
            "label": "Not enough information yet",
            "reasons": [],
        }

    score = round((earned / possible) * 100)

    if score >= 80:
        label = "Great compatibility"
    elif score >= 60:
        label = "Good compatibility"
    elif score >= 40:
        label = "Some similarities"
    else:
        label = "Different preferences"

    return {
        "score": score,
        "label": label,
        "reasons": reasons[:4],
    }
