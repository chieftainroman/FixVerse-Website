"""Booking emails, sent through Resend (https://resend.com/docs)."""
import logging

import resend
from django.conf import settings
from django.template.loader import render_to_string
from django.urls import reverse

log = logging.getLogger(__name__)


def _send(to, subject, template, context, reply_to=None, idempotency_key=None):
    html = render_to_string(f"bookings/emails/{template}.html", context)
    text = render_to_string(f"bookings/emails/{template}.txt", context)
    if not settings.RESEND_API_KEY:
        log.warning("RESEND_API_KEY not set; email not sent.\nTo: %s\nSubject: %s\n\n%s", to, subject, text)
        return False
    resend.api_key = settings.RESEND_API_KEY
    params = {
        "from": settings.BOOKING_FROM_EMAIL,
        "to": to,
        "subject": subject,
        "html": html,
        "text": text,
    }
    if reply_to:
        params["reply_to"] = reply_to
    options = {"idempotency_key": idempotency_key} if idempotency_key else None
    resend.Emails.send(params, options)
    return True


def send_booking_emails(booking, retry=False):
    """Email the customer and the owner. Failures are logged and saved on the booking, never raised.

    The idempotency key stops duplicate sends if a request is retried; a manual
    re-send from the admin (retry=True) skips it so the email really goes out again.
    """
    key = None if retry else f"booking-{booking.reference}"
    context = {
        "b": booking,
        "phone": settings.BUSINESS_PHONE,
        "site_url": settings.SITE_URL,
        "admin_url": settings.SITE_URL + reverse("admin:bookings_booking_change", args=[booking.pk]),
    }
    errors = []

    try:
        booking.customer_email_sent = _send(
            [booking.email],
            f"We got your repair request ({booking.reference})",
            "customer",
            context,
            reply_to=settings.BOOKING_OWNER_EMAILS or None,
            idempotency_key=key and f"{key}-customer",
        )
    except Exception as exc:  # noqa: BLE001 - any provider error must not break booking
        log.exception("Customer email failed for %s", booking.reference)
        errors.append(f"customer: {exc}")

    if settings.BOOKING_OWNER_EMAILS:
        try:
            booking.owner_email_sent = _send(
                settings.BOOKING_OWNER_EMAILS,
                f"New booking: {booking.get_appliance_display()} on {booking.date:%a %b} {booking.date.day} ({booking.reference})",
                "owner",
                context,
                reply_to=[booking.email],
                idempotency_key=key and f"{key}-owner",
            )
        except Exception as exc:  # noqa: BLE001
            log.exception("Owner email failed for %s", booking.reference)
            errors.append(f"owner: {exc}")
    else:
        log.warning("BOOKING_OWNER_EMAILS not set; owner not notified of %s", booking.reference)

    booking.email_error = "\n".join(errors)
    booking.save(update_fields=["customer_email_sent", "owner_email_sent", "email_error", "updated_at"])
