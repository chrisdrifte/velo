bind = "0.0.0.0:9000"
workers = 3

ALLOWED_HOSTS = ["sentry.shopvelo.io", "localhost", "127.0.0.1"]

CSRF_TRUSTED_ORIGINS = [
    "http://sentry.shopvelo.io:9000",
    "http://localhost:9000",
    "http://127.0.0.1:9000",
]

SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

USE_X_FORWARDED_HOST = True