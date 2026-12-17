
from datetime import datetime, timezone
from threading import RLock
from uuid import uuid4

from config import DEFAULT_SETTINGS

endpoints = {}
monitoring_history = []
settings = DEFAULT_SETTINGS.copy()

storage_lock = RLock()


def generate_id():
    return str(uuid4())


def get_current_time():
    return datetime.now(timezone.utc).isoformat()


def get_all_endpoints():
    with storage_lock:
        return [item.copy() for item in endpoints.values()]


def get_endpoint(endpoint_id):
    with storage_lock:
        endpoint = endpoints.get(endpoint_id)
        return endpoint.copy() if endpoint else None


def create_endpoint(data):
    endpoint = {
        "id": generate_id(),
        "name": data["name"].strip(),
        "url": data["url"].strip(),
        "method": data.get("method", "GET").upper(),
        "headers": data.get("headers") or {},
        "body": data.get("body") or "",
        "interval": data.get("interval") or settings["default_interval"],
        "enabled": True,
        "status": "UNKNOWN",
        "response_time": None,
        "status_code": None,
        "last_checked": None,
        "created_at": get_current_time()
    }

    with storage_lock:
        endpoints[endpoint["id"]] = endpoint

    return endpoint.copy()


def update_endpoint(endpoint_id, data):
    allowed_fields = {
        "name", "url", "method", "headers",
        "body", "interval", "enabled"
    }

    with storage_lock:
        endpoint = endpoints.get(endpoint_id)

        if not endpoint:
            return None

        for field in allowed_fields:
            if field in data:
                value = data[field]

                if field == "name" and value is not None:
                    value = value.strip()

                endpoint[field] = value

        return endpoint.copy()


def delete_endpoint(endpoint_id):
    with storage_lock:
        return endpoints.pop(endpoint_id, None) is not None


def add_monitoring_result(
    endpoint_id,
    status,
    response_time,
    status_code=None,
    error=None
):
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
            endpoint["status_code"] = status_code
            endpoint["last_checked"] = record["checked_at"]

        del monitoring_history[settings["max_history"]:]

    return record.copy()


def get_monitoring_history(endpoint_id=None):
    with storage_lock:
        records = monitoring_history

        if endpoint_id:
            records = [
                item for item in records
                if item["endpoint_id"] == endpoint_id
            ]

        return [item.copy() for item in records]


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
            if field in data and data[field] is not None:
                settings[field] = data[field]

        del monitoring_history[settings["max_history"]:]

        return settings.copy()


def clear_monitoring_history():
    with storage_lock:
        monitoring_history.clear()
        return True


def get_dashboard_stats():
    with storage_lock:
        items = list(endpoints.values())

        total = len(items)
        up = sum(item["status"] == "UP" for item in items)
        down = sum(item["status"] == "DOWN" for item in items)
        unknown = total - up - down

        response_times = [
            item["response_time"]
            for item in items
            if item["response_time"] is not None
        ]

        average = (
            round(sum(response_times) / len(response_times), 2)
            if response_times else 0
        )

        return {
            "total": total,
            "up": up,
            "down": down,
            "unknown": unknown,
            "average_response_time": average
        }
