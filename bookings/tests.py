import json
from datetime import timedelta
from unittest import mock

from django.core.cache import cache
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from .models import Booking


def next_weekday(weekday, min_days=2):
    day = timezone.localdate() + timedelta(days=min_days)
    while day.weekday() != weekday:
        day += timedelta(days=1)
    return day


def payload(**overrides):
    data = {
        "appliance": "washer",
        "brand": "LG",
        "age": "2–5 years",
        "issues": ["Won't drain or won't spin"],
        "description": "",
        "date": next_weekday(0).isoformat(),  # a Monday
        "start_hour": 8,
        "end_hour": 10,
        "name": "Jane Doe",
        "phone": "(555) 111-2222",
        "email": "jane@example.com",
        "street": "12 Elm St",
        "city": "Springfield",
        "zip_code": "12345",
        "contact_preference": "Text message",
        "notes": "",
        "website": "",
    }
    data.update(overrides)
    return data


@override_settings(
    RESEND_API_KEY="re_test",
    BOOKING_OWNER_EMAILS=["owner@example.com"],
    BOOKING_FROM_EMAIL="FixVerse <bookings@example.com>",
    BOOKINGS_PER_WINDOW=2,
)
class BookingApiTests(TestCase):
    url = reverse("bookings:create")

    def setUp(self):
        cache.clear()
        patcher = mock.patch("bookings.emails.resend.Emails.send", return_value={"id": "email_123"})
        self.send = patcher.start()
        self.addCleanup(patcher.stop)

    def post(self, data):
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post(self.url, json.dumps(data), content_type="application/json")

    def test_creates_booking_and_emails_customer_and_owner(self):
        r = self.post(payload())
        self.assertEqual(r.status_code, 201, r.content)
        booking = Booking.objects.get()
        self.assertEqual(r.json()["reference"], booking.reference)
        self.assertEqual(booking.appliance, "washer")
        self.assertTrue(booking.customer_email_sent)
        self.assertTrue(booking.owner_email_sent)

        self.assertEqual(self.send.call_count, 2)
        customer, owner = (c.args[0] for c in self.send.call_args_list)
        self.assertEqual(customer["to"], ["jane@example.com"])
        self.assertIn(booking.reference, customer["subject"])
        self.assertIn("Jane Doe", customer["html"])
        self.assertEqual(owner["to"], ["owner@example.com"])
        self.assertEqual(owner["reply_to"], ["jane@example.com"])
        self.assertIn("(555) 111-2222", owner["text"])

    def test_email_failure_still_saves_booking(self):
        self.send.side_effect = RuntimeError("Resend is down")
        r = self.post(payload())
        self.assertEqual(r.status_code, 201)
        booking = Booking.objects.get()
        self.assertFalse(booking.customer_email_sent)
        self.assertIn("Resend is down", booking.email_error)

    def test_missing_fields_return_field_errors(self):
        r = self.post(payload(name="", email="not-an-email", zip_code="12"))
        self.assertEqual(r.status_code, 400)
        fields = r.json()["fields"]
        self.assertIn("name", fields)
        self.assertIn("email", fields)
        self.assertIn("zip_code", fields)
        self.assertFalse(Booking.objects.exists())

    def test_needs_an_issue_or_description(self):
        r = self.post(payload(issues=[], description=""))
        self.assertEqual(r.status_code, 400)
        self.assertIn("description", r.json()["fields"])

    def test_rejects_sunday_and_unknown_windows(self):
        r = self.post(payload(date=next_weekday(6).isoformat()))
        self.assertEqual(r.status_code, 400)
        r = self.post(payload(start_hour=7, end_hour=9))
        self.assertEqual(r.status_code, 400)
        self.assertIn("date", r.json()["fields"])

    def test_rejects_past_dates(self):
        r = self.post(payload(date=(timezone.localdate() - timedelta(days=1)).isoformat()))
        self.assertEqual(r.status_code, 400)

    def test_full_window_returns_409(self):
        self.assertEqual(self.post(payload()).status_code, 201)
        self.assertEqual(self.post(payload()).status_code, 201)
        r = self.post(payload())
        self.assertEqual(r.status_code, 409)
        self.assertEqual(Booking.objects.count(), 2)

    def test_cancelled_bookings_free_the_window(self):
        self.post(payload())
        self.post(payload())
        Booking.objects.update(status=Booking.Status.CANCELLED)
        self.assertEqual(self.post(payload()).status_code, 201)

    def test_honeypot_stores_nothing(self):
        r = self.post(payload(website="http://spam.example"))
        self.assertEqual(r.status_code, 201)
        self.assertFalse(Booking.objects.exists())
        self.send.assert_not_called()

    @override_settings(BOOKING_RATE_LIMIT=2)
    def test_rate_limit(self):
        self.post(payload(start_hour=8, end_hour=10))
        self.post(payload(start_hour=10, end_hour=12))
        r = self.post(payload(start_hour=12, end_hour=14))
        self.assertEqual(r.status_code, 429)

    def test_invalid_json(self):
        r = self.client.post(self.url, "nope", content_type="application/json")
        self.assertEqual(r.status_code, 400)

    def test_get_not_allowed(self):
        self.assertEqual(self.client.get(self.url).status_code, 405)


@override_settings(BOOKINGS_PER_WINDOW=1)
class AvailabilityTests(TestCase):
    def test_lists_open_windows_and_hides_full_ones(self):
        monday = next_weekday(0)
        Booking.objects.create(**{k: v for k, v in payload(date=monday).items() if k != "website"})
        r = self.client.get(reverse("bookings:availability"))
        self.assertEqual(r.status_code, 200)
        windows = r.json()["windows"]
        self.assertNotIn([8, 10], windows[monday.isoformat()])
        self.assertIn([10, 12], windows[monday.isoformat()])
        self.assertNotIn(next_weekday(6).isoformat(), windows)  # closed Sundays


class PageTests(TestCase):
    def test_pages_render(self):
        for name in ["home", "about", "booking"]:
            r = self.client.get(reverse(name))
            self.assertEqual(r.status_code, 200, name)
            self.assertContains(r, "FixVerse")

    def test_booking_page_sets_csrf_cookie_and_endpoints(self):
        r = self.client.get(reverse("booking"))
        self.assertIn("csrftoken", r.cookies)
        self.assertContains(r, 'data-endpoint="/api/bookings/"')
        self.assertContains(r, 'data-availability="/api/availability/"')

    def test_csrf_is_enforced_on_booking_api(self):
        client = self.client_class(enforce_csrf_checks=True)
        r = client.post(reverse("bookings:create"), json.dumps(payload()), content_type="application/json")
        self.assertEqual(r.status_code, 403)
