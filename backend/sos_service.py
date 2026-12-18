

from backend.contact_service import get_contacts
from backend.location_service import get_location
from backend.message_service import create_emergency_message


def send_sos():

    print("SOS SERVICE ACTIVATED!")

    contacts = get_contacts()

    if not contacts:
        print("No emergency contacts found!")
        return

    latitude, longitude = get_location()

    message = create_emergency_message(
        latitude,
        longitude
    )

    print("\nEMERGENCY MESSAGE:")
    print(message)

    print("\nSAVED EMERGENCY CONTACTS:")

    for contact in contacts:
        print(contact["name"], contact["phone"])

    print("\nSOS TEST COMPLETED!")