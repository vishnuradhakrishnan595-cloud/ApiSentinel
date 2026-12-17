
from datetime import datetime, timezone
from threading import Lock
from uuid import uuid4

# In-memory storage (data resets when the backend restarts)
endpoints = {}
monitoring_history = []

settings = {
    "default_interval": 60,
    "request_timeout": 15,
    "auto_monitoring": True,
    "max_history": 500
}

storage_lock = Lock()


def generate_id():
    return str(uuid4())


def get_current_time():
    return datetime.now(timezone.utc).isoformat()


def get_all_endpoints():
    with storage_lock:
        return list(endpoints.values())


def get_endpoint(endpoint_id):
    with storage_lock:
        return endpoints.get(endpoint_id)


def create_endpoint(data):
    endpoint_id = generate_id()

    endpoint = {
        "id": endpoint_id,
        "name": data["name"].strip(),
        "url": data["url"].strip(),
        "method": data.get("method", "GET").upper(),
        "headers": data.get("headers") or {},
        "body": data.get("body") or "",
        "interval": data.get("interval") or settings["default_interval"],
        "enabled": True,
        "status": "UNKNOWN",
        "response_time": None,
        "last_checked": None,
        "created_at": get_current_time()
    }

    with storage_lock:
        endpoints[endpoint_id] = endpoint

    return endpoint


def update_endpoint(endpoint_id, data):
    with storage_lock:
        endpoint = endpoints.get(endpoint_id)

        if not endpoint:
            return None

        allowed_fields = {
            "name", "url", "method", "headers",
            "body", "interval", "enabled"
        }

        for field in allowed_fields:
            if field in data:
                endpoint[field] = data[field]

        return endpoint


def delete_endpoint(endpoint_id):
    with storage_lock:
        return endpoints.pop(endpoint_id, None) is not None


def add_monitoring_result(endpoint_id, status, response_time, status_code=None, error=None):
    record = {
        "id": generate_id(),
        "endpoint_id": endpoint_id,
        "status": status,
        "response_time": response_time,
        "status_code": status_code,
        "error": error,
        "checked_at": get_current_time()
    }

    with storage_lock:
        monitoring_history.insert(0, record)

        endpoint = endpoints.get(endpoint_id)

        if endpoint:
            endpoint["status"] = status
            endpoint["response_time"] = response_time
            endpoint["last_checked"] = record["checked_at"]

        max_history = settings["max_history"]
        del monitoring_history[max_history:]

    return record


def get_monitoring_history(endpoint_id=None):
    with storage_lock:
        if endpoint_id:
            return [
                item for item in monitoring_history
                if item["endpoint_id"] == endpoint_id
            ]

        return list(monitoring_history)


def get_settings():
    with storage_lock:
        return settings.copy()


def update_settings(data):
    allowed_fields = {
        "default_interval",
        "request_timeout",
        "auto_monitoring",
        "max_history"
    }

    with storage_lock:
        for field in allowed_fields:
            if field in data:
                settings[field] = data[field]

        return settings.copy()


def clear_monitoring_history():
    with storage_lock:
        monitoring_history.clear()
        return True
