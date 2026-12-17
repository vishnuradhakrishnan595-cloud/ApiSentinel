
import time
import threading
import requests

from config import validate_url, validate_method
from storage import (
    get_all_endpoints,
    get_endpoint,
    get_settings,
    add_monitoring_result
)

stop_event = threading.Event()
monitor_thread = None


def check_endpoint(endpoint_id):
    endpoint = get_endpoint(endpoint_id)

    if not endpoint:
        raise ValueError("Endpoint not found.")

    start_time = time.perf_counter()

    status = "DOWN"
    response_time = None
    status_code = None
    error = None

    try:
        url = validate_url(endpoint["url"])
        method = validate_method(endpoint["method"])

        response = requests.request(
            method=method,
            url=url,
            headers=endpoint.get("headers") or {},
            data=endpoint.get("body") or None,
            timeout=get_settings()["request_timeout"],
            allow_redirects=False,
            stream=True
        )

        status_code = response.status_code

        response.close()

        response_time = round(
            (time.perf_counter() - start_time) * 1000,
            2
        )

        status = "UP" if 200 <= status_code < 400 else "DOWN"

        if status == "DOWN":
            error = f"HTTP status code: {status_code}"

    except Exception as exc:
        response_time = round(
            (time.perf_counter() - start_time) * 1000,
            2
        )
        error = str(exc)[:250]

    return add_monitoring_result(
        endpoint_id=endpoint_id,
        status=status,
        response_time=response_time,
        status_code=status_code,
        error=error
    )


def monitoring_loop():
    while not stop_event.is_set():
        current_time = time.time()
        config = get_settings()

        if config["auto_monitoring"]:
            for endpoint in get_all_endpoints():
                if stop_event.is_set():
                    break

                if not endpoint["enabled"]:
                    continue

                last_checked = endpoint["last_checked"]

                if last_checked:
                    from datetime import datetime

                    last_time = datetime.fromisoformat(
                        last_checked
                    ).timestamp()

                    if current_time - last_time < endpoint["interval"]:
                        continue

                try:
                    check_endpoint(endpoint["id"])
                except Exception:
                    pass

        stop_event.wait(2)


def start_monitoring():
    global monitor_thread

    if monitor_thread and monitor_thread.is_alive():
        return

    stop_event.clear()

    monitor_thread = threading.Thread(
        target=monitoring_loop,
        daemon=True,
        name="APIWatchMonitor"
    )

    monitor_thread.start()


def stop_monitoring():
    stop_event.set()
