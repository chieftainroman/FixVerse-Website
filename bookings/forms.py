import re

from django import forms

from .models import Booking
from .schedule import window_problem

COMMON_ISSUE_MAX = 10


class BookingForm(forms.ModelForm):
    # Spam trap: real visitors never see or fill this field.
    website = forms.CharField(required=False)

    class Meta:
        model = Booking
        fields = [
            "appliance", "brand", "age", "issues", "description",
            "date", "start_hour", "end_hour",
            "name", "phone", "email", "street", "city", "zip_code",
            "contact_preference", "notes",
        ]

    def clean_issues(self):
        issues = self.cleaned_data.get("issues") or []
        if not isinstance(issues, list) or not all(isinstance(i, str) for i in issues):
            raise forms.ValidationError("Issues must be a list of text.")
        return [i.strip()[:120] for i in issues if i.strip()][:COMMON_ISSUE_MAX]

    def clean_name(self):
        name = self.cleaned_data["name"].strip()
        if len(name) < 2:
            raise forms.ValidationError("Please enter your name.")
        return name

    def clean_phone(self):
        phone = self.cleaned_data["phone"].strip()
        if len(re.sub(r"\D", "", phone)) < 10:
            raise forms.ValidationError("Please enter a phone number we can reach you on.")
        return phone

    def clean_zip_code(self):
        zip_code = self.cleaned_data["zip_code"].strip()
        if not re.fullmatch(r"\d{5}(-\d{4})?", zip_code):
            raise forms.ValidationError("Please enter a 5-digit ZIP code.")
        return zip_code

    def clean(self):
        data = super().clean()
        if data.get("website"):
            raise forms.ValidationError("Spam check failed.", code="spam")
        if not data.get("issues") and len((data.get("description") or "").strip()) < 5:
            self.add_error("description", "Pick an issue or describe the problem in a few words.")
        day, start, end = data.get("date"), data.get("start_hour"), data.get("end_hour")
        if day and start is not None and end is not None:
            problem = window_problem(day, start, end)
            if problem:
                self.add_error("date", problem)
        return data
