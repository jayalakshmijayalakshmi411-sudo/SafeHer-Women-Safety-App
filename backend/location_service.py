

import requests


def get_location():
    try:
        response = requests.get(
            "https://ipwho.is/",
            timeout=20,
            headers={"User-Agent": "WomenSafetyApp/1.0"}
        )

        data = response.json()

        if data.get("success") is False:
            print("Location error:", data.get("message"))
            return None, None

        latitude = data.get("latitude")
        longitude = data.get("longitude")

        if latitude is None or longitude is None:
            return None, None

        print("Latitude:", latitude)
        print("Longitude:", longitude)

        return latitude, longitude

    except Exception as error:
        print("Location error:", error)
        return None, None
