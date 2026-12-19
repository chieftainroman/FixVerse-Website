from django.contrib import admin, messages

from . import emails
from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("reference", "date", "window", "appliance", "name", "phone", "city", "status", "emails_ok", "created_at")
    list_filter = ("status", "appliance", "date", "contact_preference")
    search_fields = ("reference", "name", "phone", "email", "street", "city", "zip_code")
    date_hierarchy = "date"
    list_editable = ("status",)
    ordering = ("-date", "start_hour")
    readonly_fields = ("reference", "created_at", "updated_at", "customer_email_sent", "owner_email_sent", "email_error")
    actions = ["mark_confirmed", "mark_completed", "mark_cancelled", "resend_emails"]
    fieldsets = (
        (None, {"fields": ("reference", "status")}),
        ("Visit", {"fields": ("date", "start_hour", "end_hour")}),
        ("Appliance", {"fields": ("appliance", "brand", "age", "issues", "description")}),
        ("Customer", {"fields": ("name", "phone", "email", "contact_preference", "street", "city", "zip_code", "notes")}),
        ("Emails", {"fields": ("customer_email_sent", "owner_email_sent", "email_error"), "classes": ("collapse",)}),
        ("Record", {"fields": ("created_at", "updated_at")}),
    )

    @admin.display(description="Window", ordering="start_hour")
    def window(self, obj):
        return obj.window_label

    @admin.display(description="Emails", boolean=True)
    def emails_ok(self, obj):
        return obj.customer_email_sent and obj.owner_email_sent

    def _set_status(self, request, queryset, status):
        updated = queryset.update(status=status)
        self.message_user(request, f"{updated} booking(s) marked {Booking.Status(status).label.lower()}.")

    @admin.action(description="Mark selected as confirmed")
    def mark_confirmed(self, request, queryset):
        self._set_status(request, queryset, Booking.Status.CONFIRMED)

    @admin.action(description="Mark selected as completed")
    def mark_completed(self, request, queryset):
        self._set_status(request, queryset, Booking.Status.COMPLETED)

    @admin.action(description="Mark selected as cancelled")
    def mark_cancelled(self, request, queryset):
        self._set_status(request, queryset, Booking.Status.CANCELLED)

    @admin.action(description="Re-send booking emails")
    def resend_emails(self, request, queryset):
        for booking in queryset:
            emails.send_booking_emails(booking, retry=True)
        failed = [b.reference for b in queryset if b.email_error]
        if failed:
            self.message_user(request, f"Some emails failed: {', '.join(failed)}", level=messages.WARNING)
        else:
            self.message_user(request, "Emails sent.")
