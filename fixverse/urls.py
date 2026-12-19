from django.contrib import admin
from django.urls import include, path
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.generic import TemplateView

admin.site.site_header = "FixVerse admin"
admin.site.site_title = "FixVerse admin"
admin.site.index_title = "Bookings and settings"


def page(template, name):
    return TemplateView.as_view(template_name=f"pages/{template}.html", extra_context={"page": name})


urlpatterns = [
    path("", page("index", "home"), name="home"),
    path("about/", page("about", "about"), name="about"),
    # The booking page sets the CSRF cookie that the booking form sends back.
    path("booking/", ensure_csrf_cookie(page("booking", "booking")), name="booking"),
    path("api/", include("bookings.urls")),
    path("admin/", admin.site.urls),
]
