from pathlib import Path

from django.http import FileResponse
from django.urls import path

PUBLIC_DIR = Path(__file__).resolve().parent / "public"


def site_file(request, filename, content_type):
    return FileResponse((PUBLIC_DIR / filename).open("rb"), content_type=content_type)


def route(url, filename, content_type):
    return path(url, site_file, {"filename": filename, "content_type": content_type})


urlpatterns = [
    route("church-logo.webp", "church-logo.webp", "image/webp"),
    route("", "index.html", "text/html; charset=utf-8"),
    route("reports/2026-12-06/", "report.html", "text/html; charset=utf-8"),
    route("site.css", "site.css", "text/css; charset=utf-8"),
    route("slides.js", "slides.js", "text/javascript; charset=utf-8"),
]
