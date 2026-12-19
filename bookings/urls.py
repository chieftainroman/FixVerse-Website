from django.urls import path

from . import views

app_name = "bookings"

urlpatterns = [
    path("bookings/", views.create_booking, name="create"),
    path("availability/", views.availability, name="availability"),
]
