from datetime import datetime
from pydantic import BaseModel


class QRCodeResponse(BaseModel):
    id: int
    token: str
    qr_url: str
    status: str
    scan_count: int
    last_scanned_at: datetime | None = None
    created_at: datetime
    deactivated_at: datetime | None = None
    deactivated_reason: str | None = None
    download_endpoint: str
    image_base64: str | None = None
