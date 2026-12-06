import math
from typing import Any
from urllib.parse import quote_plus

import httpx

from app.config import get_settings


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Compute great-circle distance in kilometers between two coordinates."""
    r = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)
    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(r * c, 2)


def build_directions_url(lat: float, lon: float, name: str | None = None) -> str:
    if name:
        return f"https://www.google.com/maps/dir/?api=1&destination={lat},{lon}&query={quote_plus(name)}"
    return f"https://www.google.com/maps/dir/?api=1&destination={lat},{lon}"


def build_map_search_fallback_url(lat: float, lon: float, service_type: str) -> str:
    query = "hospital" if service_type == "hospital" else "police station"
    return f"https://www.google.com/maps/search/{quote_plus(query)}/@{lat},{lon},14z"


def _format_osm_address(tags: dict[str, Any]) -> str:
    if tags.get("addr:full"):
        return str(tags["addr:full"])
    parts = [
        tags.get("addr:housenumber"),
        tags.get("addr:street"),
        tags.get("addr:suburb") or tags.get("addr:neighbourhood"),
        tags.get("addr:city") or tags.get("addr:town") or tags.get("addr:village"),
        tags.get("addr:state"),
        tags.get("addr:postcode"),
    ]
    joined = ", ".join(str(p).strip() for p in parts if p)
    return joined if joined else "Address not listed in OpenStreetMap"


async def _query_google_places(
    lat: float,
    lon: float,
    service_type: str,
    radius_meters: int,
    api_key: str,
) -> list[dict[str, Any]]:
    place_type = "hospital" if service_type == "hospital" else "police"
    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    params = {
        "location": f"{lat},{lon}",
        "radius": radius_meters,
        "type": place_type,
        "key": api_key,
    }
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(url, params=params)
        resp.raise_for_status()
        data = resp.json()

    results: list[dict[str, Any]] = []
    for item in data.get("results", [])[:15]:
        loc = item.get("geometry", {}).get("location", {})
        p_lat = loc.get("lat")
        p_lon = loc.get("lng")
        if p_lat is None or p_lon is None:
            continue
        name = item.get("name")
        if not name:
            continue

        # Optionally fetch verified phone from Place Details for top results
        phone = None
        place_id = item.get("place_id")
        if place_id and len(results) < 5:
            try:
                async with httpx.AsyncClient(timeout=5.0) as detail_client:
                    d_resp = await detail_client.get(
                        "https://maps.googleapis.com/maps/api/place/details/json",
                        params={
                            "place_id": place_id,
                            "fields": "formatted_phone_number,international_phone_number",
                            "key": api_key,
                        },
                    )
                    if d_resp.status_code == 200:
                        d_res = d_resp.json().get("result", {})
                        phone = d_res.get("international_phone_number") or d_res.get(
                            "formatted_phone_number"
                        )
            except Exception:
                phone = None

        results.append(
            {
                "name": name,
                "address": item.get("vicinity") or "Address unavailable",
                "distance_km": haversine_km(lat, lon, float(p_lat), float(p_lon)),
                "phone": phone,
                "phone_verified": bool(phone),
                "latitude": float(p_lat),
                "longitude": float(p_lon),
                "directions_url": build_directions_url(float(p_lat), float(p_lon), name),
                "source": "google_places",
            }
        )

    results.sort(key=lambda x: x["distance_km"])
    return results


async def _query_overpass(
    lat: float,
    lon: float,
    service_type: str,
    radius_meters: int,
) -> list[dict[str, Any]]:
    amenity = "hospital" if service_type == "hospital" else "police"
    query = (
        f"[out:json][timeout:12];"
        f"(node[\"amenity\"=\"{amenity}\"](around:{radius_meters},{lat},{lon});"
        f"way[\"amenity\"=\"{amenity}\"](around:{radius_meters},{lat},{lon});"
        f"relation[\"amenity\"=\"{amenity}\"](around:{radius_meters},{lat},{lon}););"
        f"out center 20;"
    )
    endpoints = [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
    ]
    data: dict[str, Any] | None = None
    async with httpx.AsyncClient(timeout=12.0) as client:
        for endpoint in endpoints:
            try:
                resp = await client.post(endpoint, data={"data": query})
                if resp.status_code == 200:
                    data = resp.json()
                    break
            except Exception:
                continue

    if data is None:
        raise RuntimeError("OpenStreetMap Overpass API is temporarily unreachable.")

    results: list[dict[str, Any]] = []
    seen_names: set[str] = set()
    for elem in data.get("elements", []):
        tags = elem.get("tags", {})
        name = tags.get("name") or tags.get("official_name")
        if not name:
            continue
        p_lat = elem.get("lat") or elem.get("center", {}).get("lat")
        p_lon = elem.get("lon") or elem.get("center", {}).get("lon")
        if p_lat is None or p_lon is None:
            continue

        norm_key = f"{name.lower()}:{round(float(p_lat), 4)}:{round(float(p_lon), 4)}"
        if norm_key in seen_names:
            continue
        seen_names.add(norm_key)

        raw_phone = tags.get("phone") or tags.get("contact:phone") or tags.get("emergency:phone")
        phone = str(raw_phone).split(";")[0].strip() if raw_phone else None

        results.append(
            {
                "name": str(name),
                "address": _format_osm_address(tags),
                "distance_km": haversine_km(lat, lon, float(p_lat), float(p_lon)),
                "phone": phone,
                "phone_verified": bool(phone),
                "latitude": float(p_lat),
                "longitude": float(p_lon),
                "directions_url": build_directions_url(float(p_lat), float(p_lon), str(name)),
                "source": "openstreetmap",
            }
        )

    results.sort(key=lambda x: x["distance_km"])
    return results[:15]


async def find_nearby_emergency_services(
    lat: float,
    lon: float,
    service_type: str,
    radius_meters: int = 5000,
) -> dict[str, Any]:
    """Fetch verified nearby hospitals or police stations without inventing data."""
    settings = get_settings()
    fallback_url = build_map_search_fallback_url(lat, lon, service_type)

    if settings.GOOGLE_MAPS_API_KEY:
        try:
            places = await _query_google_places(
                lat, lon, service_type, radius_meters, settings.GOOGLE_MAPS_API_KEY
            )
            return {
                "service_type": service_type,
                "provider": "google_places",
                "count": len(places),
                "services": places,
                "fallback_maps_url": fallback_url,
                "notice": None
                if places
                else f"No {service_type} results found within {radius_meters // 1000} km.",
            }
        except Exception as exc:
            # Fall back to OpenStreetMap if Google Maps call fails
            google_err = str(exc)
    else:
        google_err = None

    try:
        places = await _query_overpass(lat, lon, service_type, radius_meters)
        return {
            "service_type": service_type,
            "provider": "openstreetmap",
            "count": len(places),
            "services": places,
            "fallback_maps_url": fallback_url,
            "notice": None
            if places
            else f"No {service_type} listings found in OpenStreetMap within {radius_meters // 1000} km.",
        }
    except Exception:
        msg = (
            "Live map lookup service is currently unavailable. "
            "Use the direct map search button below or call 112."
        )
        if google_err:
            msg = f"Map provider error ({google_err}). {msg}"
        return {
            "service_type": service_type,
            "provider": "unavailable",
            "count": 0,
            "services": [],
            "fallback_maps_url": fallback_url,
            "notice": msg,
        }
