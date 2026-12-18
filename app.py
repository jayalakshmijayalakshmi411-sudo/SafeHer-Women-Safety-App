
from flask import Flask, jsonify, request
from backend.sos_service import send_sos

app = Flask(__name__)

@app.route("/send-sos", methods=["POST"])
def sos():
    try:
        send_sos()

        return jsonify({
            "status": "success",
            "message": "SOS request processed successfully!"
        })

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
