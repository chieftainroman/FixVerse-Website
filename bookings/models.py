import secrets

from django.db import models


def make_reference():
    # Short, readable, unambiguous: e.g. FV-7K3Q9P
    alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
    return "FV-" + "".join(secrets.choice(alphabet) for _ in range(6))


class Booking(models.Model):
    class Appliance(models.TextChoices):
        FRIDGE = "fridge", "Refrigerator"
        WASHER = "washer", "Washer"
        DRYER = "dryer", "Dryer"
        RANGE = "range", "Oven & range"
        COOKTOP = "cooktop", "Cooktop"
        DISHWASHER = "dishwasher", "Dishwasher"
        MICROWAVE = "microwave", "Microwave"
        OTHER = "other", "Something else"

    class Status(models.TextChoices):
        NEW = "new", "New"
        CONFIRMED = "confirmed", "Confirmed"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    class ContactPreference(models.TextChoices):
        TEXT = "Text message", "Text message"
        CALL = "Phone call", "Phone call"
        EMAIL = "Email", "Email"

    reference = models.CharField(max_length=12, unique=True, default=make_reference, editable=False)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.NEW, db_index=True)

    appliance = models.CharField(max_length=20, choices=Appliance.choices)
    brand = models.CharField(max_length=60, blank=True)
    age = models.CharField("appliance age", max_length=30, blank=True)
    issues = models.JSONField("common issues picked", default=list, blank=True)
    description = models.TextField(blank=True)

    date = models.DateField(db_index=True)
    start_hour = models.PositiveSmallIntegerField()
    end_hour = models.PositiveSmallIntegerField()

    name = models.CharField(max_length=120)
    phone = models.CharField(max_length=40)
    email = models.EmailField()
    street = models.CharField(max_length=200)
    city = models.CharField(max_length=100)
    zip_code = models.CharField("ZIP code", max_length=10)
    contact_preference = models.CharField(
        "confirm by", max_length=20, choices=ContactPreference.choices, default=ContactPreference.TEXT
    )
    notes = models.CharField("access notes", max_length=300, blank=True)

    customer_email_sent = models.BooleanField(default=False)
    owner_email_sent = models.BooleanField(default=False)
    email_error = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "start_hour"]
        indexes = [models.Index(fields=["date", "start_hour"])]

    def __str__(self):
        return f"{self.reference} · {self.get_appliance_display()} · {self.name}"

    @staticmethod
    def format_hour(hour):
        return f"{(hour + 11) % 12 + 1} {'am' if hour < 12 else 'pm'}"

    @property
    def window_label(self):
        return f"{self.format_hour(self.start_hour)} – {self.format_hour(self.end_hour)}"

    @property
    def when_label(self):
        return f"{self.date:%A, %B} {self.date.day}, {self.window_label}"

    @property
    def address(self):
        return f"{self.street}, {self.city} {self.zip_code}"

    @property
    def problem_summary(self):
        return "; ".join([*self.issues, self.description]).strip("; ")
