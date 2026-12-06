from fastapi import APIRouter, Depends, Query

from app.schemas.medical import HelplineItem
from app.services.emergency_service import get_helplines
from app.services.location_service import find_nearby_emergency_services
from app.utils.rate_limiter import rate_limit_public

router = APIRouter(prefix="/api/services", tags=["Nearby Emergency Services"])


@router.get(
    "/hospitals",
    dependencies=[Depends(rate_limit_public)],
)
async def get_nearby_hospitals(
    lat: float = Query(..., ge=-90.0, le=90.0, description="Scanner latitude"),
    lon: float = Query(..., ge=-180.0, le=180.0, description="Scanner longitude"),
    radius: int = Query(5000, ge=500, le=25000, description="Search radius in meters"),
):
    return await find_nearby_emergency_services(
        lat=lat,
        lon=lon,
        service_type="hospital",
        radius_meters=radius,
    )


@router.get(
    "/police",
    dependencies=[Depends(rate_limit_public)],
)
async def get_nearby_police_stations(
    lat: float = Query(..., ge=-90.0, le=90.0, description="Scanner latitude"),
    lon: float = Query(..., ge=-180.0, le=180.0, description="Scanner longitude"),
    radius: int = Query(5000, ge=500, le=25000, description="Search radius in meters"),
):
    return await find_nearby_emergency_services(
        lat=lat,
        lon=lon,
        service_type="police",
        radius_meters=radius,
    )


@router.get("/helplines", response_model=list[HelplineItem])
def get_verified_helplines():
    return get_helplines()
