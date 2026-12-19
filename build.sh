#!/usr/bin/env bash
# Build step for Render (and similar hosts).
set -o errexit
pip install -r requirements.txt
python manage.py collectstatic --noinput
python manage.py migrate --noinput
# Optional: create the admin login from DJANGO_SUPERUSER_USERNAME / _EMAIL / _PASSWORD
# (handy on hosts without a shell, like Render's free plan). Skipped if it already exists.
if [ -n "${DJANGO_SUPERUSER_USERNAME:-}" ]; then
  python manage.py createsuperuser --noinput || true
fi
