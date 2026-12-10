// ======================================
// ADMIN DASHBOARD AUTHENTICATION
// JAI ANJANEYA
// ======================================

import { auth } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// OWNER UID
const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";

// Logout button
const logoutButton = document.querySelector(".logout-link");

// ======================================
// VERIFY OWNER LOGIN
// ======================================

onAuthStateChanged(auth, async function (user) {

    console.log("Dashboard auth check:", user);

    // User not logged in
    if (!user) {

        console.log("No authenticated user. Redirecting to Home.");

        window.location.replace("./jai.html");

        return;
    }

    // Verify owner UID
    if (user.uid !== OWNER_UID) {

        console.error("Unauthorized user detected.");

        await signOut(auth);

        alert("Unauthorized access. Owner login required.");

        window.location.replace("./jai.html");

        return;
    }

    // Owner verified
    console.log("Owner login verified:", user.email);

    console.log("Owner Dashboard access granted.");

});


// ======================================
// LOGOUT
// ======================================

if (logoutButton) {

    logoutButton.addEventListener("click", async function (event) {

        event.preventDefault();

        try {

            await signOut(auth);

            console.log("Owner logged out.");

            window.location.replace("./jai.html");

        } catch (error) {

            console.error("Logout error:", error);

            alert("Logout failed. Please try again.");

        }

    });

}


// ======================================
// END DASHBOARD AUTH
// ======================================