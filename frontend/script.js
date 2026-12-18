

let sosTimer;
let countdownValue = 5;

function sendSOS() {
    const status = document.getElementById("status");
    const countdown = document.getElementById("countdown");
    const cancelButton = document.getElementById("cancel-sos");

    clearInterval(sosTimer);

    countdownValue = 5;
    status.innerText = "";
    cancelButton.style.display = "block";

    countdown.innerText = "Emergency alert in 5 seconds...";

    sosTimer = setInterval(async function() {
        countdownValue--;

        if (countdownValue > 0) {
            countdown.innerText =
                "Emergency alert in " + countdownValue + " seconds...";
        } else {
            clearInterval(sosTimer);
            countdown.innerText = "";
            cancelButton.style.display = "none";
            await prepareSOS();
        }
    }, 1000);
}

function cancelSOS() {
    clearInterval(sosTimer);

    document.getElementById("countdown").innerText =
        "Emergency alert cancelled.";

    document.getElementById("cancel-sos").style.display = "none";
}


async function prepareSOS() {
    const status = document.getElementById("status");

    status.innerText = "Preparing emergency alert...";

    try {
        const contactsResponse = await fetch("/contacts");
        const contacts = await contactsResponse.json();

        if (contacts.length === 0) {
            status.innerText = "Please add emergency contacts first.";
            return;
        }

        let locationText = "Location unavailable.";

        try {
            const locationData = await getPhoneLocation();
            locationText = locationData.map_link;
        } catch (error) {
            console.log("GPS location unavailable:", error);
        }

        const message =
            "EMERGENCY! I need help. Please contact me immediately. My location: "
            + locationText;

        status.innerHTML = "";

        const heading = document.createElement("h3");
        heading.innerText = "Emergency Alert Preview";

        const messageBox = document.createElement("p");
        messageBox.innerText = message;

        status.appendChild(heading);
        status.appendChild(messageBox);

        const contactHeading = document.createElement("h3");
        contactHeading.innerText = "Choose Emergency Contact";

        status.appendChild(contactHeading);

        contacts.forEach(function(contact) {
            const link = document.createElement("a");

            link.href =
                "sms:" + contact.phone +
                "?body=" + encodeURIComponent(message);

            link.innerText = "Send SMS to " + contact.name;
            link.style.display = "block";
            link.style.margin = "15px";
            link.style.fontWeight = "bold";

            status.appendChild(link);
        });

    } catch (error) {
        status.innerText = "Unable to prepare SOS alert.";
        console.error(error);
    }
}


// Get actual device GPS location
function getPhoneLocation() {
    return new Promise(function(resolve, reject) {

        if (!navigator.geolocation) {
            reject(new Error("GPS is not supported by this browser."));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            function(position) {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                resolve({
                    latitude: latitude,
                    longitude: longitude,
                    map_link:
                        "https://www.google.com/maps?q=" +
                        latitude + "," + longitude
                });
            },
            function(error) {
                reject(error);
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    });
}


// Switch between screens
function showScreen(screenName) {
    const screens = [
        "home-screen",
        "contacts-screen",
        "location-screen",
        "tips-screen",
        "settings-screen"
    ];

    screens.forEach(function(screen) {
        document.getElementById(screen).style.display = "none";
    });

    document.getElementById(screenName).style.display = "block";
}


// Load saved emergency contacts
async function loadContacts() {
    const contactList = document.getElementById("contact-list");
    const status = document.getElementById("contact-status");

    try {
        const response = await fetch("/contacts");
        const contacts = await response.json();

        contactList.innerHTML = "";

        if (contacts.length === 0) {
            contactList.innerText = "No emergency contacts added yet.";
            return;
        }

        contacts.forEach(function(contact, index) {
            const item = document.createElement("div");

            const details = document.createElement("p");
            details.textContent = contact.name + " - " + contact.phone;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = function() {
                deleteContact(index);
            };

            item.appendChild(details);
            item.appendChild(deleteButton);
            contactList.appendChild(item);
        });

    } catch (error) {
        status.innerText = "Unable to load contacts.";
        console.error(error);
    }
}


// Add a new emergency contact
document.getElementById("contact-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const phone = document.getElementById("contact-phone").value.trim();
    const status = document.getElementById("contact-status");
    if (!/^[0-9]{10}$/.test(phone)) {
    status.innerText = "Invalid number! Please enter exactly 10 digits.";
    status.style.color = "red";
    return;
}

status.style.color = "green";

    try {
        const response = await fetch("/contacts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                phone: phone
            })
        });
        const existingResponse = await fetch("/contacts");
const existingContacts = await existingResponse.json();

const duplicate = existingContacts.some(function(contact) {
    return contact.phone === phone;
});

if (duplicate) {
    status.innerText = "This phone number is already saved!";
    status.style.color = "red";
    return;
}

        const result = await response.json();

        status.innerText = result.message;

        if (response.ok) {
            document.getElementById("contact-form").reset();
            loadContacts();
        }

    } catch (error) {
        status.innerText = "Unable to save contact.";
        console.error(error);
    }
});


// Delete an emergency contact
async function deleteContact(index) {
    try {
        const response = await fetch("/contacts/" + index, {
            method: "DELETE"
        });

        const result = await response.json();

        document.getElementById("contact-status").innerText =
            result.message;

        if (response.ok) {
            loadContacts();
        }

    } catch (error) {
        document.getElementById("contact-status").innerText =
            "Unable to delete contact.";

        console.error(error);
    }
}


async function getMyLocation() {
    const result = document.getElementById("location-result");

    result.innerText = "Getting your phone GPS location...";

    try {
        const data = await getPhoneLocation();

        result.innerHTML = `
            <p><b>Latitude:</b> ${data.latitude}</p>
            <p><b>Longitude:</b> ${data.longitude}</p>
            <p>
                <a href="${data.map_link}" target="_blank">
                    View on Google Maps
                </a>
            </p>
        `;

    } catch (error) {
        result.innerText =
            "Unable to get location. Please enable GPS and allow location permission.";

        console.error("GPS error:", error);
    }
}



async function shareLocation() {
    const result = document.getElementById("location-result");

    result.innerText = "Preparing GPS location to share...";

    try {
        const data = await getPhoneLocation();

        const message =
            "I am sharing my current location with you: " +
            data.map_link;

        const whatsappURL =
            "https://wa.me/?text=" + encodeURIComponent(message);

        window.open(whatsappURL, "_blank");

        result.innerText =
            "WhatsApp opened. Choose a contact to share your location.";

    } catch (error) {
        result.innerText =
            "Unable to share location. Please enable GPS permission.";

        console.error("GPS error:", error);
    }
}

function playEmergencyVoice() {

    const message = new SpeechSynthesisUtterance(
        "Emergency! Please help me. I need assistance."
    );

    message.rate = 1;
    message.pitch = 1;
    message.volume = 1;

    window.speechSynthesis.speak(message);
}

