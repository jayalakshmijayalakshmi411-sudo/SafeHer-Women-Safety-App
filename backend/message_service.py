

def create_emergency_message(latitude, longitude):
    if latitude is not None and longitude is not None:
        location_link = (
            f"https://www.google.com/maps?q={latitude},{longitude}"
        )

        message = (
            "EMERGENCY! I need help. "
            f"My current approximate location: {location_link}"
        )
    else:
        message = (
            "EMERGENCY! I need help. "
            "My location is currently unavailable."
        )

    return message
