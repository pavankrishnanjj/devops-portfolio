"""Attendance maths, kept separate from the web code so it is easy to test."""


def calculate(attended, conducted, target):
    """Say how many classes can be skipped, or must be attended, for a target %.

    Whole-number maths is used so that rounding never gives a wrong answer.
    """
    percentage = round(attended * 100 / conducted, 2)

    if attended * 100 >= target * conducted:
        # Largest s where attended / (conducted + s) is still >= target %
        can_skip = attended * 100 // target - conducted
        return {"percentage": percentage, "can_skip": can_skip, "must_attend": 0}

    if target == 100:
        # A missed class can never be undone, so 100% is out of reach.
        return {"percentage": percentage, "can_skip": 0, "must_attend": None}

    # Smallest n where (attended + n) / (conducted + n) is >= target %
    shortfall = target * conducted - attended * 100
    must_attend = -(-shortfall // (100 - target))  # division rounded up
    return {"percentage": percentage, "can_skip": 0, "must_attend": must_attend}
