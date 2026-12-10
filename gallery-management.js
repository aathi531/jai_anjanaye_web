
import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    addDoc,
    onSnapshot,
    deleteDoc,
    doc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ========================================
// CONFIGURATION
// ========================================

const CLOUDINARY_CLOUD_NAME = "grdlayo0";
const CLOUDINARY_UPLOAD_PRESET = "jai_anjaneya_upload";

const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";;("CECE", ""); 
// ========================================
// NOTE: Replace OWNER_UID with your actual
// Firebase owner UID if the value is incorrect.
// ========================================

const galleryForm = document.getElementById("galleryForm");
const mediaTitle = document.getElementById("mediaTitle");
const mediaDescription = document.getElementById("mediaDescription");
const mediaFile = document.getElementById("mediaFile");
const uploadBtn = document.getElementById("uploadBtn");
const galleryList = document.getElementById("galleryList");

let currentUser = null;

// ========================================
// HTML ESCAPE
// ========================================

function escapeHTML(value = "") {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ========================================
// OWNER AUTHENTICATION
// ========================================

onAuthStateChanged(auth, (user) => {

    if (!user) {
        alert("Please login as owner first.");
        window.location.href = "jai.html";
        return;
    }

    if (user.uid !== OWNER_UID) {
        alert("Access denied. Owner only.");
        window.location.href = "admin-dashboard.html";
        return;
    }

    currentUser = user;

    loadGallery();

});

// ========================================
// CLOUDINARY UPLOAD
// ========================================

async function uploadToCloudinary(file) {

    const isVideo = file.type.startsWith("video/");

    const resourceType = isVideo ? "video" : "image";

    const uploadURL =
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "jai_anjaneya/gallery");

    const response = await fetch(uploadURL, {
        method: "POST",
        body: formData
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error?.message || "Cloudinary upload failed");
    }

    return {
        mediaUrl: result.secure_url,
        mediaType: isVideo ? "video" : "image"
    };
}

// ========================================
// UPLOAD MEDIA + SAVE FIRESTORE
// ========================================

galleryForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!currentUser) {
        alert("Owner login required.");
        return;
    }

    const title = mediaTitle.value.trim();
    const description = mediaDescription.value.trim();
    const file = mediaFile.files[0];

    if (!file) {
        alert("Please select an image or video.");
        return;
    }

    uploadBtn.disabled = true;
    uploadBtn.textContent = "Uploading... Please wait";

    try {

        // 1. Upload file to Cloudinary
        const uploadedMedia = await uploadToCloudinary(file);

        // 2. Save media information to Firestore
        await addDoc(collection(db, "gallery"), {

            title: title,
            description: description,

            mediaUrl: uploadedMedia.mediaUrl,
            mediaType: uploadedMedia.mediaType,

            published: true,
            createdBy: currentUser.uid,
            createdAt: serverTimestamp()

        });

        alert("Media uploaded successfully!");

        galleryForm.reset();

    } catch (error) {

        console.error("Gallery upload error:", error);

        alert("Upload failed: " + error.message);

    }

    uploadBtn.disabled = false;
    uploadBtn.textContent = "Upload to Gallery";

});

// ========================================
// LOAD OWNER GALLERY
// ========================================

function loadGallery() {

    onSnapshot(collection(db, "gallery"), (snapshot) => {

        if (snapshot.empty) {

            galleryList.innerHTML = `
                <p>No photos or videos uploaded yet.</p>
            `;

            return;
        }

        galleryList.innerHTML = "";

        const items = [];

        snapshot.forEach((docSnapshot) => {

            items.push({
                id: docSnapshot.id,
                ...docSnapshot.data()
            });

        });

        items.sort((a, b) => {
            const timeA = a.createdAt?.seconds || 0;
            const timeB = b.createdAt?.seconds || 0;
            return timeB - timeA;
        });

        items.forEach((item) => {

            const mediaHTML = item.mediaType === "video"
                ? `<video src="${escapeHTML(item.mediaUrl)}" controls></video>`
                : `<img src="${escapeHTML(item.mediaUrl)}" alt="${escapeHTML(item.title)}">`;

            const card = document.createElement("div");

            card.className = "gallery-item";

            card.innerHTML = `
                ${mediaHTML}

                <div class="gallery-item-info">

                    <h3>${escapeHTML(item.title || "Untitled")}</h3>

                    <p>${escapeHTML(item.description || "")}</p>

                    <button class="delete-gallery-btn">
                        Delete
                    </button>

                </div>
            `;

            const deleteBtn = card.querySelector(".delete-gallery-btn");

            deleteBtn.addEventListener("click", async () => {

                const confirmDelete = confirm(
                    "Are you sure you want to remove this media from the gallery?"
                );

                if (!confirmDelete) return;

                try {

                    await deleteDoc(doc(db, "gallery", item.id));

                    alert("Removed from gallery.");

                } catch (error) {

                    console.error(error);
                    alert("Unable to delete gallery item.");

                }

            });

            galleryList.appendChild(card);

        });

    }, (error) => {

        console.error("Gallery loading error:", error);

        galleryList.innerHTML = `
            <p>Unable to load gallery.</p>
        `;

    });

}
