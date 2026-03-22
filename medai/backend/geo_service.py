import httpx
import os
from typing import List, Dict, Optional
from dotenv import load_dotenv

load_dotenv()

class GeoService:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_PLACES_API_KEY")
        self.base_url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"

    async def find_nearby_facilities(
        self, 
        lat: float, 
        lng: float, 
        facility_type: str = "hospital",
        radius: int = 5000
    ) -> List[Dict]:
        """
        Find nearby medical facilities (hospitals, pharmacies, clinics) based on lat/lng.
        """
        if not self.api_key:
            # Fallback for mock data if API key is missing
            return self._get_mock_facilities(facility_type)

        params = {
            "location": f"{lat},{lng}",
            "radius": radius,
            "type": facility_type,
            "key": self.api_key
        }

        async with httpx.AsyncClient() as client:
            response = await client.get(self.base_url, params=params)
            if response.status_code == 200:
                data = response.json()
                results = data.get("results", [])
                
                facilities = []
                for res in results[:5]: # Return top 5
                    facilities.append({
                        "name": res.get("name"),
                        "address": res.get("vicinity"),
                        "rating": res.get("rating", 0),
                        "location": res.get("geometry", {}).get("location"),
                        "place_id": res.get("place_id"),
                        "open_now": res.get("opening_hours", {}).get("open_now", False)
                    })
                return facilities
            
            return self._get_mock_facilities(facility_type)

    def _get_mock_facilities(self, facility_type: str) -> List[Dict]:
        """Mock data for development/demonstration."""
        if facility_type == "pharmacy":
            return [
                {"name": "Apollo Pharmacy", "address": "Block A, Connaught Place, New Delhi", "rating": 4.2, "location": {"lat": 28.6328, "lng": 77.2197}, "open_now": True},
                {"name": "MedPlus Pharmacy", "address": "Market Rd, Saket, New Delhi", "rating": 4.0, "location": {"lat": 28.5244, "lng": 77.2103}, "open_now": True}
            ]
        return [
            {"name": "AIIMS Hospital", "address": "Ansari Nagar, New Delhi", "rating": 4.8, "location": {"lat": 28.5672, "lng": 77.2100}, "open_now": True},
            {"name": "Max Super Speciality", "address": "Press Enclave Rd, Saket, New Delhi", "rating": 4.5, "location": {"lat": 28.5275, "lng": 77.2118}, "open_now": True},
            {"name": "Fortis Memorial", "address": "Sector 44, Gurugram", "rating": 4.3, "location": {"lat": 28.4595, "lng": 77.0726}, "open_now": False}
        ]

geo_service = GeoService()
