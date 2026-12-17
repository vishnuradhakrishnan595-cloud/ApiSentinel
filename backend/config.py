
import ipaddress
import socket
from urllib.parse import urlparse

ALLOWED_METHODS = {"GET", "POST", "PUT", "DELETE", "PATCH", "HEAD"}

DEFAULT_SETTINGS = {
    "default_interval": 60,
    "request_timeout": 15,
    "auto_monitoring": True,
    "max_history": 500
}


def validate_url(url):
    if not isinstance(url, str) or not url.strip():
        raise ValueError("URL is required.")

    url = url.strip()
    parsed = urlparse(url)

    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only HTTP and HTTPS URLs are allowed.")

    if not parsed.hostname:
        raise ValueError("Invalid URL hostname.")

    if parsed.username or parsed.password:
        raise ValueError("URLs containing credentials are not allowed.")

    hostname = parsed.hostname.lower().rstrip(".")

    if hostname in ("localhost", "localhost.localdomain"):
        raise ValueError("Localhost URLs are not allowed.")

    try:
        port = parsed.port
    except ValueError:
        raise ValueError("Invalid URL port.")

    if port is not None and not (1 <= port <= 65535):
        raise ValueError("Invalid URL port.")

    try:
        addresses = socket.getaddrinfo(
            hostname,
            port or (443 if parsed.scheme == "https" else 80),
            type=socket.SOCK_STREAM
        )
    except socket.gaierror:
        raise ValueError("Unable to resolve the URL hostname.")

    if not addresses:
        raise ValueError("Hostname did not resolve to an IP address.")

    for address in addresses:
        ip = ipaddress.ip_address(address[4][0])

        if not ip.is_global:
            raise ValueError("Private or non-public IP addresses are not allowed.")

    return url


def validate_method(method):
    method = (method or "GET").upper()

    if method not in ALLOWED_METHODS:
        raise ValueError("Unsupported HTTP method.")

    return method


def validate_interval(interval):
    interval = int(interval)

    if not 10 <= interval <= 86400:
        raise ValueError("Interval must be between 10 and 86400 seconds.")

    return interval
