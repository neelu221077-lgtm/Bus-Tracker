import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// import { getAnalytics } from "firebase/analytics";

// TODO: Replace the following with your app's Firebase project configuration
// See: https://firebase.google.com/docs/web/setup#available-libraries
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
// const analytics = getAnalytics(app);

export { db };
