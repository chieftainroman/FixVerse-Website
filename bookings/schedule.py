"""Which arrival windows are open, based on settings and existing bookings."""
from datetime import datetime, timedelta

from django.conf import settings
from django.db.models import Count
from django.utils import timezone

from .models import Booking


def windows_for(day):
    return [tuple(w) for w in settings.BOOKING_WINDOWS.get(day.weekday(), [])]


def booking_range():
    today = timezone.localdate()
    return today, today + timedelta(days=settings.BOOKING_DAYS_AHEAD)


def too_soon(day, start_hour):
    now = timezone.localtime()
    start = timezone.make_aware(datetime.combine(day, datetime.min.time()).replace(hour=start_hour))
    return start < now + timedelta(hours=settings.BOOKING_MIN_NOTICE_HOURS)


def taken_counts(first, last):
    rows = (
        Booking.objects.filter(date__range=(first, last))
        .exclude(status=Booking.Status.CANCELLED)
        .values("date", "start_hour")
        .annotate(n=Count("id"))
    )
    return {(r["date"], r["start_hour"]): r["n"] for r in rows}


def open_windows(first=None, last=None):
    """Return {date: [(start, end), ...]} for every day with at least one open window."""
    start, end = booking_range()
    first, last = max(first or start, start), min(last or end, end)
    taken = taken_counts(first, last)
    result = {}
    day = first
    while day <= last:
        free = [
            (s, e)
            for s, e in windows_for(day)
            if not too_soon(day, s) and taken.get((day, s), 0) < settings.BOOKINGS_PER_WINDOW
        ]
        if free:
            result[day] = free
        day += timedelta(days=1)
    return result


def window_problem(day, start_hour, end_hour):
    """Explain why a window can't be booked, or return None if it is open."""
    first, last = booking_range()
    if not first <= day <= last:
        return "Please pick a date within the next %d days." % settings.BOOKING_DAYS_AHEAD
    if (start_hour, end_hour) not in windows_for(day):
        return "We don't have that arrival window on this day."
    if too_soon(day, start_hour):
        return "That arrival window has already started. Please pick a later one."
    return None


def window_full(day, start_hour):
    taken = (
        Booking.objects.filter(date=day, start_hour=start_hour)
        .exclude(status=Booking.Status.CANCELLED)
        .count()
    )
    return taken >= settings.BOOKINGS_PER_WINDOW
