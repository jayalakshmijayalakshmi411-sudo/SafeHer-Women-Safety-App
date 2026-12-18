
import json
import os

FILE_PATH = os.path.join(
    os.path.dirname(__file__),
    "..",
    "data",
    "contacts.json"
)


def get_contacts():
    if not os.path.exists(FILE_PATH):
        return []

    try:
        with open(FILE_PATH, "r") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []


def add_contact(name, phone):
    contacts = get_contacts()

    contacts.append({
        "name": name,
        "phone": phone
    })

    os.makedirs(os.path.dirname(FILE_PATH), exist_ok=True)

    with open(FILE_PATH, "w") as file:
        json.dump(contacts, file, indent=4)


def delete_contact():
    contacts = get_contacts()

    if contacts:
        contacts.pop()

        with open(FILE_PATH, "w") as file:
            json.dump(contacts, file, indent=4)
