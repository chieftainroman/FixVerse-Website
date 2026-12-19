import json
import logging

from django.conf import settings
from django.core.cache import cache
from django.db import transaction
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.http import require_GET, require_POST

from . import emails
from .forms import BookingForm
from .schedule import open_windows, window_full

log = logging.getLogger(__name__)


def client_ip(request):
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    return forwarded.split(",")[0].strip() or request.META.get("REMOTE_ADDR", "")


def rate_limited(request):
    key = f"booking-rate:{client_ip(request)}"
    count = cache.get_or_set(key, 0, timeout=3600)
    if count >= settings.BOOKING_RATE_LIMIT:
        return True
    try:
        cache.incr(key)
    except ValueError:
        cache.set(key, 1, timeout=3600)
    return False


@require_GET
def availability(request):
    """Open arrival windows, keyed by ISO date: {"windows": {"2027-01-04": [[8, 10], ...]}}."""
    windows = open_windows()
    return JsonResponse({
        "windows": {day.isoformat(): [list(w) for w in slots] for day, slots in windows.items()},
        "today": timezone.localdate().isoformat(),
    })


@require_POST
def create_booking(request):
    if rate_limited(request):
        return JsonResponse({"error": "Too many requests. Please call us instead."}, status=429)
    try:
        payload = json.loads(request.body or b"{}")
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid request."}, status=400)
    if not isinstance(payload, dict):
        return JsonResponse({"error": "Invalid request."}, status=400)

    form = BookingForm(payload)
    if not form.is_valid():
        errors = form.errors.get_json_data()
        if any(e["code"] == "spam" for e in errors.get("__all__", [])):
            # Look successful to bots, store nothing.
            return JsonResponse({"reference": "FV-000000"}, status=201)
        return JsonResponse(
            {"error": "Please check the highlighted fields.",
             "fields": {k: [e["message"] for e in v] for k, v in errors.items()}},
            status=400,
        )

    with transaction.atomic():
        data = form.cleaned_data
        if window_full(data["date"], data["start_hour"]):
            return JsonResponse(
                {"error": "Sorry, that arrival window just filled up. Please pick another time.",
                 "fields": {"date": ["That window is full."]}},
                status=409,
            )
        booking = form.save()
        transaction.on_commit(lambda: emails.send_booking_emails(booking))

    log.info("New booking %s for %s", booking.reference, booking.date)
    return JsonResponse({"reference": booking.reference, "when": booking.when_label}, status=201)
