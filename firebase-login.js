// Firebase Owner Login

import { auth } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


const loginForm = document.getElementById("adminLoginForm");
const loginError = document.getElementById("loginError");

const forgotPasswordBtn = document.getElementById("forgotPassword");
const forgotEmailBtn = document.getElementById("forgotEmail");


// OWNER LOGIN
loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("ownerId").value.trim();
    const password = document.getElementById("ownerPassword").value;

    loginError.textContent = "Checking login...";

    try {

await signInWithEmailAndPassword(auth, email, password);

loginError.style.color = "green";
loginError.textContent = "Login successful! Opening dashboard...";

window.location.assign("./admin-dashboard.html");
        // Dashboard will be connected in our next step.

    } catch (error) {

        loginError.style.color = "red";
        loginError.textContent = "Invalid Email ID or Password.";

    }

});


// FORGOT PASSWORD
forgotPasswordBtn.addEventListener("click", async function () {

    const email = document.getElementById("ownerId").value.trim();

    if (!email) {
        loginError.textContent = "Enter your Owner Email ID first.";
        return;
    }

    try {

        await sendPasswordResetEmail(auth, email);

        loginError.style.color = "green";
        loginError.textContent =
            "If the account exists, a password reset email has been sent.";

    } catch (error) {

        loginError.style.color = "red";
        loginError.textContent =
            "Unable to send reset email. Check the email or try again.";

    }

});


// FORGOT EMAIL ID
forgotEmailBtn.addEventListener("click", function () {

    loginError.style.color = "#26364a";

    loginError.textContent =
        "Check the Google account used to create your Owner account. If you cannot find it, contact Firebase project owner.";

});