# FixVerse website

Website for FixVerse Appliance Repair, built with Django. It has three pages (home/services, about, booking) and a booking system that saves requests to the database and emails both the customer and the owner through [Resend](https://resend.com).

## What's inside

| Path | What it is |
| --- | --- |
| `templates/` | Page templates (`base.html` holds the shared header and footer) |
| `static/` | CSS, JavaScript, logo and favicon |
| `bookings/` | Booking model, API, admin and email templates |
| `fixverse/settings.py` | Settings, including booking hours and capacity |

### Booking flow

1. The booking page loads open arrival windows from `GET /api/availability/`.
2. The visitor submits the form to `POST /api/bookings/` (JSON, CSRF protected).
3. The server checks the fields, the arrival window and capacity, then saves the booking.
4. Two emails go out through Resend: a confirmation to the customer and a notification to the owner. If email fails, the booking is still saved and the error is shown in the admin, where you can re-send it.

Spam protection: a hidden honeypot field and a per-IP limit (10 requests an hour by default).

## Run it locally

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then edit as needed
python manage.py migrate
python manage.py createsuperuser   # your admin login
python manage.py runserver
```

Open http://localhost:8000. The admin is at http://localhost:8000/admin/.

Without `RESEND_API_KEY`, emails are printed to the console instead of sent. Without `DATABASE_URL`, a local SQLite file is used.

Run the tests with:

```bash
DEBUG=1 python manage.py test
```

## Deploy

### Render (recommended for a small company)

`render.yaml` creates a web service and a Postgres database together. It uses Render's free plans, which are fine for a demo: the site sleeps after 15 idle minutes (the first visit then takes about a minute) and the free database expires after 30 days. Change both `plan` values for production.

1. In Render, go to **New > Blueprint** and pick this repository.
2. Fill in the variables it asks for (see the table below).
3. For the admin login, set `DJANGO_SUPERUSER_USERNAME`, `DJANGO_SUPERUSER_EMAIL` and `DJANGO_SUPERUSER_PASSWORD`; the build creates that user. (The free plan has no shell.)
4. Add your domain under **Settings > Custom Domains**, then add it to `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS` and `SITE_URL`.

### Anywhere else

- **Docker:** `docker build -t fixverse .` and run it with the environment variables below. Migrations run on start.
- **Heroku, Railway and similar:** the `Procfile` runs migrations on release and starts gunicorn.

### Environment variables

| Variable | Example | Notes |
| --- | --- | --- |
| `SECRET_KEY` | long random string | Required in production |
| `DEBUG` | `0` | `1` only for local development |
| `ALLOWED_HOSTS` | `fixverse.com,www.fixverse.com` | Comma-separated |
| `CSRF_TRUSTED_ORIGINS` | `https://fixverse.com,https://www.fixverse.com` | Include `https://` |
| `DATABASE_URL` | `postgres://...` | Postgres connection string |
| `SITE_URL` | `https://fixverse.com` | Used for the admin link in owner emails |
| `RESEND_API_KEY` | `re_...` | From the Resend dashboard |
| `BOOKING_FROM_EMAIL` | `FixVerse <bookings@fixverse.com>` | Must use a domain verified in Resend |
| `BOOKING_OWNER_EMAILS` | `owner@fixverse.com` | Who gets new-booking emails, comma-separated |
| `BUSINESS_PHONE` | `(555) 123-4567` | Shown in emails |
| `TIME_ZONE` | `America/New_York` | Business time zone |
| `BOOKINGS_PER_WINDOW` | `2` | Visits allowed per arrival window, roughly your number of technicians |
| `BOOKING_DAYS_AHEAD` | `45` | How far ahead customers can book |

### Setting up Resend

1. Create an account at resend.com and add your domain under **Domains**. Add the DNS records it shows you and wait for it to verify.
2. Create an API key under **API Keys** and set it as `RESEND_API_KEY`.
3. Set `BOOKING_FROM_EMAIL` to an address on that domain.

Until the domain is verified, Resend only delivers to your own Resend account email.

## Things to replace before launch

- Phone `(555) 123-4567` and email `hello@fixverse.example` in `templates/base.html`, the page templates and `static/js/booking.js`
- Business hours in the footer, on the about page, and `BOOKING_WINDOWS` in `fixverse/settings.py` (keep `HOURS` in `static/js/booking.js` in step; it is only used when the page is opened without the backend)
- Sample story text and service area on the about page

## Editing services

Appliance names, descriptions, symptoms and illustrations are in `static/js/appliances.js`.
