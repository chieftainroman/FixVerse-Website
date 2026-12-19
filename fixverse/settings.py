"""
Django settings for the FixVerse website.

Everything that changes between your laptop and production comes from
environment variables. See .env.example for the full list.
"""
import os
from pathlib import Path

import dj_database_url
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent


def env(name, default=None):
    return os.environ.get(name, default)


def env_bool(name, default=False):
    return env(name, str(default)).strip().lower() in {"1", "true", "yes", "on"}


def env_list(name, default=""):
    return [item.strip() for item in env(name, default).split(",") if item.strip()]


# Load a local .env file if one exists (development convenience only).
_env_file = BASE_DIR / ".env"
if _env_file.exists():
    for line in _env_file.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))

DEBUG = env_bool("DEBUG", False)

SECRET_KEY = env("SECRET_KEY")
if not SECRET_KEY:
    if not DEBUG:
        raise ImproperlyConfigured("Set the SECRET_KEY environment variable.")
    SECRET_KEY = "dev-only-insecure-key-do-not-use-in-production"

ALLOWED_HOSTS = env_list("ALLOWED_HOSTS", "localhost,127.0.0.1" if DEBUG else "")
# Render sets this automatically for its own *.onrender.com hostname.
if env("RENDER_EXTERNAL_HOSTNAME"):
    ALLOWED_HOSTS.append(env("RENDER_EXTERNAL_HOSTNAME"))

CSRF_TRUSTED_ORIGINS = env_list("CSRF_TRUSTED_ORIGINS")
if env("RENDER_EXTERNAL_HOSTNAME"):
    CSRF_TRUSTED_ORIGINS.append(f"https://{env('RENDER_EXTERNAL_HOSTNAME')}")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "whitenoise.runserver_nostatic",
    "django.contrib.staticfiles",
    "bookings",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "fixverse.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "fixverse.wsgi.application"

# Postgres in production via DATABASE_URL; a local SQLite file otherwise.
DATABASES = {
    "default": dj_database_url.config(
        default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}",
        conn_max_age=600,
        conn_health_checks=True,
    )
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = env("TIME_ZONE", "America/New_York")
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_DIRS = [BASE_DIR / "static"]
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": (
            "django.contrib.staticfiles.storage.StaticFilesStorage"
            if DEBUG
            else "whitenoise.storage.CompressedManifestStaticFilesStorage"
        )
    },
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Used by the booking rate limit. Fine for a single server.
CACHES = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}

if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = env_bool("SECURE_SSL_REDIRECT", True)
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = int(env("SECURE_HSTS_SECONDS", "3600"))
    SECURE_CONTENT_TYPE_NOSNIFF = True

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": env("LOG_LEVEL", "INFO")},
}

# ---------------------------------------------------------------------------
# FixVerse booking settings
# ---------------------------------------------------------------------------
SITE_URL = env("SITE_URL", "http://localhost:8000").rstrip("/")

# Resend (https://resend.com). Without an API key, emails are only logged.
RESEND_API_KEY = env("RESEND_API_KEY", "")
# Must use a domain you have verified in Resend, e.g. "FixVerse <bookings@fixverse.com>".
BOOKING_FROM_EMAIL = env("BOOKING_FROM_EMAIL", "FixVerse <onboarding@resend.dev>")
# Who gets notified about new bookings. Comma-separated for several people.
BOOKING_OWNER_EMAILS = env_list("BOOKING_OWNER_EMAILS")
BUSINESS_PHONE = env("BUSINESS_PHONE", "(555) 123-4567")

# Arrival windows per weekday (Monday=0 ... Sunday=6) as (start_hour, end_hour).
BOOKING_WINDOWS = {
    0: [(8, 10), (10, 12), (12, 14), (14, 16), (16, 18)],
    1: [(8, 10), (10, 12), (12, 14), (14, 16), (16, 18)],
    2: [(8, 10), (10, 12), (12, 14), (14, 16), (16, 18)],
    3: [(8, 10), (10, 12), (12, 14), (14, 16), (16, 18)],
    4: [(8, 10), (10, 12), (12, 14), (14, 16), (16, 18)],
    5: [(9, 11), (11, 13)],
    6: [],
}
# How many visits can share one arrival window (roughly: number of technicians).
BOOKINGS_PER_WINDOW = int(env("BOOKINGS_PER_WINDOW", "2"))
BOOKING_DAYS_AHEAD = int(env("BOOKING_DAYS_AHEAD", "45"))
BOOKING_MIN_NOTICE_HOURS = int(env("BOOKING_MIN_NOTICE_HOURS", "1"))
# Max booking requests per visitor IP per hour.
BOOKING_RATE_LIMIT = int(env("BOOKING_RATE_LIMIT", "10"))
