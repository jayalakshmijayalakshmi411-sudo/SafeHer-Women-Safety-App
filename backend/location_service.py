
import requests


def get_location():
    try:
        response = requests.get(
            "https://ipwho.is/",
            timeout=15
        )

        response.raise_for_status()
        data = response.json()

        if data.get("success") is False:
            print("Location error:", data.get("message"))
            return None, None

        latitude = data.get("latitude")
        longitude = data.get("longitude")

        print("Latitude:", latitude)
        print("Longitude:", longitude)

        return latitude, longitude

    except requests.RequestException as error:
        print("Location error:", error)
        return None, None
