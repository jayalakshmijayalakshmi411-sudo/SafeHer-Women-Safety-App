from backend.location_service import get_location
from backend.contact_service import get_contacts, add_contact
import json
import os
from flask import Flask, jsonify,request
from backend.sos_service import send_sos

app = Flask(
    __name__,
    static_folder="../frontend",
    static_url_path="/static"
)

@app.route("/")
def home():
    return app.send_static_file("index.html")


@app.route("/send-sos", methods=["POST"])
def sos():
    try:
        send_sos()

        return jsonify({
            "status": "success",
            "message": "SOS request processed successfully!"
        })

    except Exception as error:
        print("SOS Error:", error)

        return jsonify({
            "status": "error",
            "message": "Unable to process SOS request."
        }), 500


# Get all emergency contacts
@app.route("/contacts", methods=["GET"])
def contacts():
    return jsonify(get_contacts())


# Add emergency contact
@app.route("/contacts", methods=["POST"])
def save_contact():
    data = request.get_json()

    name = data.get("name", "").strip()
    phone = data.get("phone", "").strip()

    if not name or not phone:
        return jsonify({"message": "Name and phone are required"}), 400

    add_contact(name, phone)

    return jsonify({"message": "Contact saved successfully!"})


# Delete a selected contact
@app.route("/contacts/<int:index>", methods=["DELETE"])
def remove_contact(index):
    all_contacts = get_contacts()

    if index < 0 or index >= len(all_contacts):
        return jsonify({"message": "Contact not found"}), 404

    all_contacts.pop(index)

    file_path = os.path.join(
        os.path.dirname(__file__), "..", "data", "contacts.json"
    )

    with open(file_path, "w") as file:
        json.dump(all_contacts, file, indent=4)

    return jsonify({"message": "Contact deleted successfully!"})

# Get user's approximate location
@app.route("/location", methods=["GET"])
def location():
    latitude, longitude = get_location()

    if latitude is None or longitude is None:
        return jsonify({
            "status": "error",
            "message": "Unable to retrieve location."
        }), 500

    return jsonify({
        "status": "success",
        "latitude": latitude,
        "longitude": longitude,
        "map_link": f"https://www.google.com/maps?q={latitude},{longitude}"
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)