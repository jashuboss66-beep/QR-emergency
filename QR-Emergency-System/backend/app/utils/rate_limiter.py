from collections import defaultdict, deque
from threading import Lock
import time

from fastapi import HTTPException, Request, status

from app.config import get_settings


class SlidingWindowRateLimiter:
    """Simple thread-safe in-memory sliding-window rate limiter per client IP and bucket."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def check(self, key: str, limit: int, window_seconds: int = 60) -> None:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            dq = self._hits[key]
            while dq and dq[0] <= cutoff:
                dq.popleft()
            if len(dq) >= limit:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many requests. Please wait a moment and try again.",
                )
            dq.append(now)

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


rate_limiter = SlidingWindowRateLimiter()


def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limit_public(request: Request) -> None:
    settings = get_settings()
    if not settings.RATE_LIMIT_ENABLED:
        return
    ip = get_client_ip(request)
    rate_limiter.check(
        key=f"public:{request.url.path}:{ip}",
        limit=settings.RATE_LIMIT_PUBLIC_PER_MINUTE,
        window_seconds=60,
    )


def rate_limit_auth(request: Request) -> None:
    settings = get_settings()
    if not settings.RATE_LIMIT_ENABLED:
        return
    ip = get_client_ip(request)
    rate_limiter.check(
        key=f"auth:{request.url.path}:{ip}",
        limit=settings.RATE_LIMIT_AUTH_PER_MINUTE,
        window_seconds=60,
    )
