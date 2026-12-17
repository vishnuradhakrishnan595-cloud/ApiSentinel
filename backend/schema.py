
import strawberry
from strawberry.scalars import JSON
from typing import Optional, List

from config import validate_url, validate_method, validate_interval
from storage import (
    get_all_endpoints,
    get_endpoint,
    create_endpoint,
    update_endpoint,
    delete_endpoint,
    get_monitoring_history,
    get_dashboard_stats,
    get_settings,
    update_settings,
    clear_monitoring_history
)
from monitor import check_endpoint


@strawberry.type
class EndpointType:
    id: str
    name: str
    url: str
    method: str
    interval: int
    enabled: bool
    status: str
    response_time: Optional[float]
    status_code: Optional[int]
    last_checked: Optional[str]
    created_at: str


@strawberry.type
class HistoryType:
    id: str
    endpoint_id: str
    status: str
    response_time: Optional[float]
    status_code: Optional[int]
    error: Optional[str]
    checked_at: str


@strawberry.type
class DashboardStatsType:
    total: int
    up: int
    down: int
    unknown: int
    average_response_time: float


@strawberry.type
class SettingsType:
    default_interval: int
    request_timeout: int
    auto_monitoring: bool
    max_history: int


@strawberry.type
class UptimeStatsType:
    endpoint_id: str
    total_checks: int
    successful_checks: int
    failed_checks: int
    uptime_percentage: float


def endpoint_to_type(endpoint):
    if not endpoint:
        return None

    return EndpointType(
        id=endpoint["id"],
        name=endpoint["name"],
        url=endpoint["url"],
        method=endpoint["method"],
        interval=endpoint["interval"],
        enabled=endpoint["enabled"],
        status=endpoint["status"],
        response_time=endpoint["response_time"],
        status_code=endpoint["status_code"],
        last_checked=endpoint["last_checked"],
        created_at=endpoint["created_at"]
    )


def history_to_type(record):
    return HistoryType(
        id=record["id"],
        endpoint_id=record["endpoint_id"],
        status=record["status"],
        response_time=record["response_time"],
        status_code=record["status_code"],
        error=record["error"],
        checked_at=record["checked_at"]
    )


@strawberry.type
class Query:

    @strawberry.field
    def endpoints(self) -> List[EndpointType]:
        return [
            endpoint_to_type(item)
            for item in get_all_endpoints()
        ]

    @strawberry.field
    def endpoint(self, id: str) -> Optional[EndpointType]:
        return endpoint_to_type(get_endpoint(id))

    @strawberry.field
    def dashboard_stats(self) -> DashboardStatsType:
        return DashboardStatsType(**get_dashboard_stats())

    @strawberry.field
    def monitoring_history(
        self,
        endpoint_id: Optional[str] = None,
        limit: int = 100,
        offset: int = 0
    ) -> List[HistoryType]:

        if not 1 <= limit <= 500:
            raise ValueError("Limit must be between 1 and 500.")

        if offset < 0:
            raise ValueError("Offset cannot be negative.")

        records = get_monitoring_history(endpoint_id)

        return [
            history_to_type(item)
            for item in records[offset:offset + limit]
        ]

    @strawberry.field
    def response_time_history(
        self,
        endpoint_id: str,
        limit: int = 50
    ) -> List[HistoryType]:

        if not 1 <= limit <= 500:
            raise ValueError("Limit must be between 1 and 500.")

        records = get_monitoring_history(endpoint_id)

        return [
            history_to_type(item)
            for item in records[:limit]
        ]

    @strawberry.field
    def uptime_stats(self, endpoint_id: str) -> UptimeStatsType:
        records = get_monitoring_history(endpoint_id)

        total = len(records)
        successful = sum(item["status"] == "UP" for item in records)
        failed = sum(item["status"] == "DOWN" for item in records)

        percentage = (
            round((successful / total) * 100, 2)
            if total else 0.0
        )

        return UptimeStatsType(
            endpoint_id=endpoint_id,
            total_checks=total,
            successful_checks=successful,
            failed_checks=failed,
            uptime_percentage=percentage
        )

    @strawberry.field
    def settings(self) -> SettingsType:
        return SettingsType(**get_settings())


@strawberry.type
class Mutation:

    @strawberry.mutation
    def create_endpoint(
        self,
        name: str,
        url: str,
        method: str = "GET",
        headers: Optional[JSON] = None,
        body: Optional[str] = None,
        interval: Optional[int] = None
    ) -> EndpointType:

        if not name or not name.strip():
            raise ValueError("Endpoint name is required.")

        if len(name) > 100:
            raise ValueError("Endpoint name is too long.")

        validate_url(url)
        method = validate_method(method)

        if interval is not None:
            interval = validate_interval(interval)

        data = {
            "name": name,
            "url": url,
            "method": method,
            "headers": headers or {},
            "body": body or "",
            "interval": interval
        }

        return endpoint_to_type(create_endpoint(data))

    @strawberry.mutation
    def update_endpoint(
        self,
        endpoint_id: str,
        name: Optional[str] = None,
        url: Optional[str] = None,
        method: Optional[str] = None,
        headers: Optional[JSON] = None,
        body: Optional[str] = None,
        interval: Optional[int] = None,
        enabled: Optional[bool] = None
    ) -> Optional[EndpointType]:

        data = {}

        if name is not None:
            if not name.strip() or len(name) > 100:
                raise ValueError("Enter a valid endpoint name.")
            data["name"] = name

        if url is not None:
            validate_url(url)
            data["url"] = url

        if method is not None:
            data["method"] = validate_method(method)

        if headers is not None:
            data["headers"] = headers

        if body is not None:
            data["body"] = body

        if interval is not None:
            data["interval"] = validate_interval(interval)

        if enabled is not None:
            data["enabled"] = enabled

        return endpoint_to_type(update_endpoint(endpoint_id, data))

    @strawberry.mutation
    def delete_endpoint(self, endpoint_id: str) -> bool:
        return delete_endpoint(endpoint_id)

    @strawberry.mutation
    def check_endpoint(self, endpoint_id: str) -> HistoryType:
        result = check_endpoint(endpoint_id)
        return history_to_type(result)

    @strawberry.mutation
    def toggle_endpoint_monitoring(
        self,
        endpoint_id: str,
        enabled: bool
    ) -> Optional[EndpointType]:

        return endpoint_to_type(
            update_endpoint(endpoint_id, {"enabled": enabled})
        )

    @strawberry.mutation
    def clear_monitoring_history(self) -> bool:
        return clear_monitoring_history()

    @strawberry.mutation
    def update_settings(
        self,
        default_interval: Optional[int] = None,
        request_timeout: Optional[int] = None,
        auto_monitoring: Optional[bool] = None,
        max_history: Optional[int] = None
    ) -> SettingsType:

        data = {}

        if default_interval is not None:
            data["default_interval"] = validate_interval(default_interval)

        if request_timeout is not None:
            if not 1 <= request_timeout <= 120:
                raise ValueError("Timeout must be between 1 and 120 seconds.")
            data["request_timeout"] = request_timeout

        if auto_monitoring is not None:
            data["auto_monitoring"] = auto_monitoring

        if max_history is not None:
            if not 1 <= max_history <= 10000:
                raise ValueError("Maximum history must be between 1 and 10000.")
            data["max_history"] = max_history

        return SettingsType(**update_settings(data))


schema = strawberry.Schema(
    query=Query,
    mutation=Mutation
)
