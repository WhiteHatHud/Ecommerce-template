"""
Utility functions and helpers.
Includes ICS calendar generation, currency formatting, and timezone utilities.
"""

from datetime import datetime, timezone
from typing import List
from ics import Calendar, Event
from ics.grammar.parse import ContentLine


def generate_ics_calendar(
    course_title: str,
    sessions: List[dict]
) -> str:
    """
    Generate ICS calendar file content for course sessions.

    Args:
        course_title: Title of the course
        sessions: List of session dicts with start_time_utc, end_time_utc, location, meeting_url

    Returns:
        str: ICS file content
    """
    calendar = Calendar()

    for session in sessions:
        event = Event()
        event.name = f"{course_title} - Session {session.get('session_number', '')}"
        event.begin = session["start_time_utc"]
        event.end = session["end_time_utc"]

        # Add location
        if session.get("location"):
            event.location = session["location"]

        # Add meeting URL to description
        description_parts = []
        if session.get("meeting_url"):
            description_parts.append(f"Meeting URL: {session['meeting_url']}")

        if description_parts:
            event.description = "\n".join(description_parts)

        calendar.events.add(event)

    return str(calendar)


def format_currency(amount_cents: int, currency: str = "SGD") -> str:
    """
    Format currency amount from cents to human-readable string.

    Args:
        amount_cents: Amount in cents
        currency: Currency code (default: SGD)

    Returns:
        str: Formatted currency string (e.g., "$99.00")
    """
    amount_dollars = amount_cents / 100

    currency_symbols = {
        "SGD": "$",
        "USD": "$",
        "EUR": "€",
        "GBP": "£",
    }

    symbol = currency_symbols.get(currency, currency + " ")
    return f"{symbol}{amount_dollars:.2f}"


def utc_now() -> datetime:
    """
    Get current UTC datetime.

    Returns:
        datetime: Current time in UTC timezone
    """
    return datetime.now(timezone.utc)


def parse_datetime_utc(dt_string: str) -> datetime:
    """
    Parse ISO format datetime string to UTC datetime.

    Args:
        dt_string: ISO format datetime string

    Returns:
        datetime: Parsed datetime in UTC
    """
    dt = datetime.fromisoformat(dt_string.replace("Z", "+00:00"))
    return dt.astimezone(timezone.utc)
