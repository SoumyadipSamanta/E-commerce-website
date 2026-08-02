# Soumyadip Mart - Animated E-Commerce with Google Firebase & Direct Browsing

A modern, responsive, animated E-Commerce SPA integrated with **Google Firebase (Auth & Firestore Database)** and direct product catalog browsing.

## 🌟 What's New & Upgraded

1. **Direct Public Product Browsing**:
   - The main web page immediately displays all products, category filters, hero banner, search bar, and subcategories when opened.
   - Users can browse the entire store freely without any login wall.

2. **Dedicated Product Page View**:
   - Clicking any product opens a dedicated full-screen Product Page featuring high-res product photos, price in **Indian Rupees (₹ INR)**, stock availability, spec tables, pincode delivery checker, and purchase options.

3. **Google Firebase Integration**:
   - Configured with `firebase-config.js` using Firebase Web SDK.
   - **Firebase Authentication**: Supports real Firebase user sign-in and registration with automatic local fallback mode.
   - **Firestore Cloud Database**: Automatically syncs cart items, wishlists, and placed orders to Firebase Firestore!

4. **Updated Contact Info**:
   - Developer: **Soumyadip (Owner & Lead Dev)**
   - Phone: **+91 78650 82103**
   - Email: **sousamanta01@gmail.com**

---

## 🛠️ File Structure

```
e commerce/
├── index.html           # Main HTML structure (Catalog View, Product Page, Firebase SDKs)
├── styles.css           # Styling system, Dark/Light modes, animations & layouts
├── firebase-config.js   # Google Firebase SDK initialization & project config
├── products.js          # Expanded catalog database across 6 main categories
├── app.js               # Core app logic (Firebase Auth & Firestore sync, Navigation, Chatbot)
└── README.md            # Project documentation
```

## ⚡ How to Connect your Google Firebase Project

1. Open `firebase-config.js`.
2. Replace `YOUR_FIREBASE_API_KEY_HERE` and project details with your credentials from the [Firebase Console](https://console.firebase.google.com/).
3. Save the file! The header badge will automatically change to **🔥 Firebase Cloud Active**.
