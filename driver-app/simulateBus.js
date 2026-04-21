const { initializeApp } = require("firebase/app");
const { getFirestore, doc, setDoc, serverTimestamp } = require("firebase/firestore");

const firebaseConfig = {
    apiKey: "AIzaSyAQiPUhIl8rLNPNHsZqw588Z6eM065ZwQ0",
    authDomain: "transport-tracker-6d5ef.firebaseapp.com",
    projectId: "transport-tracker-6d5ef",
    storageBucket: "transport-tracker-6d5ef.firebasestorage.app",
    messagingSenderId: "513880448420",
    appId: "1:513880448420:web:94861798ae24ad55063531",
    measurementId: "G-70S5JD64PV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const busId = "BUS_23";
let lat = 11.4542;
let lng = 77.4410;

console.log(`Starting simulation for ${busId}...`);

setInterval(async () => {
    // Move slightly (smaller increments for slower speed)
    lat += (Math.random() - 0.5) * 0.0001;
    lng += (Math.random() - 0.5) * 0.0001;

    try {
        await setDoc(doc(db, "liveLocation", busId), {
            busId: busId,
            busNumber: busId,
            driverId: "SIM_DRIVER", // Added for consistency
            lat: lat,
            lng: lng,
            speed: 30 + Math.random() * 5,
            status: "running",
            lastUpdated: serverTimestamp()
        });
        console.log(`Updated ${busId}: Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)}`);
    } catch (e) {
        console.error("Error updating location:", e);
    }
}, 3000);
