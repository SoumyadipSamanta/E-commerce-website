// ==========================================
// GOOGLE FIREBASE CONFIGURATION & INITIALIZATION
// ==========================================

// Replace the placeholder values below with your actual Firebase Project Configuration
// You can get these keys from your Firebase Console: https://console.firebase.google.com/
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY_HERE",
  authDomain: "soumyadip-mart.firebaseapp.com",
  projectId: "soumyadip-mart",
  storageBucket: "soumyadip-mart.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:a1b2c3d4e5f67890"
};

// Initialize Firebase App
let firebaseApp = null;
let firebaseAuth = null;
let firebaseDb = null;
let isFirebaseConnected = false;

try {
  if (typeof firebase !== 'undefined' && firebaseConfig.apiKey !== "YOUR_FIREBASE_API_KEY_HERE") {
    firebaseApp = firebase.initializeApp(firebaseConfig);
    firebaseAuth = firebase.auth();
    firebaseDb = firebase.firestore();
    isFirebaseConnected = true;
    console.log("🔥 Google Firebase successfully connected!");
  } else {
    console.log("ℹ️ Running in Local Storage Mode (Enter Firebase API Key in firebase-config.js to enable Cloud Sync).");
  }
} catch (error) {
  console.warn("Firebase initialization notice:", error.message);
}
