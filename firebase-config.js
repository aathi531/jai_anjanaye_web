
// ======================================
// FIREBASE CONFIGURATION
// JAI ANJANEYA WEBSITE
// ======================================

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
    getStorage
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

// ======================================
// FIREBASE CONFIG
// ======================================

const firebaseConfig = {
    apiKey: "AIzaSyDNGgsJY30np3k76ugG9DsIe5FgooF-mY8",
    authDomain: "jai-anjaneya-website.firebaseapp.com",
    projectId: "jai-anjaneya-website",
    storageBucket: "jai-anjaneya-website.firebasestorage.app",
    messagingSenderId: "956180533514",
    appId: "1:956180533514:web:5e952294c698847d79aaf3",
    measurementId: "G-B2BQWMPBQ6"
};

// ======================================
// INITIALIZE FIREBASE
// ======================================

const app = initializeApp(firebaseConfig);

// ======================================
// FIREBASE SERVICES
// ======================================

export const auth = getAuth(app);

export const db = getFirestore(app);

export const storage = getStorage(app);

// ======================================
// END FIREBASE CONFIGURATION
// ======================================
