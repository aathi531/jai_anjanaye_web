
/* ==========================================
   JAI ANJANEYA - CUSTOMER GALLERY
   IMAGE LIGHTBOX + VIDEO GALLERY
========================================== */

import { db } from "./firebase-config.js";

import {
    collection,
    query,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const customerMediaGrid = document.getElementById("customerMediaGrid");

let galleryItems = [];
let previousBodyOverflow = "";

/* ==========================================
   1. HTML ESCAPE
========================================== */

function escapeHTML(value = "") {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

/* ==========================================
   2. GET MEDIA URL
========================================== */

function getMediaURL(value) {

    if (typeof value === "string") {
        return value;
    }

    if (value && typeof value === "object") {
        return (
            value.secure_url ||
            value.url ||
            value.mediaUrl ||
            ""
        );
    }

    return "";
}

/* ==========================================
   3. VALIDATE MEDIA URL
========================================== */

function safeMediaURL(value) {

    const mediaURL = getMediaURL(value);

    try {

        const url = new URL(mediaURL);

        return ["http:", "https:"].includes(url.protocol)
            ? url.href
            : "";

    } catch {

        return "";

    }
}

/* ==========================================
   4. OPEN FULL IMAGE VIEWER
========================================== */

function openImageViewer(imageUrl, imageTitle) {

    const validURL = safeMediaURL(imageUrl);

    if (!validURL) {
        console.error("Invalid gallery image URL:", imageUrl);
        return;
    }

    // Remove previous viewer
    closeImageViewer();

    const lightbox = document.createElement("div");
    lightbox.className = "gallery-lightbox";
    lightbox.id = "customerGalleryLightbox";

    const closeButton = document.createElement("button");
    closeButton.className = "gallery-lightbox-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close image");
    closeButton.textContent = "×";

    const image = document.createElement("img");
    image.className = "gallery-lightbox-image";
    image.src = validURL;
    image.alt = imageTitle || "Gallery image";

    lightbox.appendChild(closeButton);
    lightbox.appendChild(image);

    document.body.appendChild(lightbox);

    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    closeButton.addEventListener("click", closeImageViewer);

    // Clicking outside image closes viewer
    lightbox.addEventListener("click", event => {

        if (event.target === lightbox) {
            closeImageViewer();
        }

    });

    console.log("Gallery image opened:", imageTitle);
}

/* ==========================================
   5. CLOSE FULL IMAGE VIEWER
========================================== */

function closeImageViewer() {

    const lightbox = document.getElementById(
        "customerGalleryLightbox"
    );

    if (lightbox) {
        lightbox.remove();
    }

    document.body.style.overflow = previousBodyOverflow;

}

/* ==========================================
   6. ESC KEY
========================================== */

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeImageViewer();
    }

});

/* ==========================================
   7. GALLERY IMAGE CLICK EVENT
   EVENT DELEGATION
========================================== */

if (customerMediaGrid) {

    customerMediaGrid.addEventListener("click", event => {

        const target = event.target;

        if (!(target instanceof Element)) return;

        const thumbnail = target.closest(
            ".gallery-thumbnail"
        );

        if (!thumbnail) return;

        if (!customerMediaGrid.contains(thumbnail)) return;

        const imageURL =
            thumbnail.dataset.fullUrl ||
            thumbnail.currentSrc ||
            thumbnail.src;

        const imageTitle =
            thumbnail.alt || "Jai Anjaneya Gallery";

        openImageViewer(imageURL, imageTitle);

    });

}

/* ==========================================
   8. DISPLAY GALLERY
========================================== */

function displayCustomerGallery(items) {

    if (!customerMediaGrid) return;

    if (items.length === 0) {

        customerMediaGrid.innerHTML = `
            <div class="customer-gallery-empty">
                <h3>Gallery Coming Soon</h3>
                <p>Photos and videos will be added soon.</p>
            </div>
        `;

        return;
    }

    customerMediaGrid.innerHTML = "";

    items.forEach(item => {

        const mediaURL = safeMediaURL(item.mediaUrl);

        if (!mediaURL) {
            console.warn("Invalid gallery media URL:", item.id);
            return;
        }

        const card = document.createElement("article");
        card.className = "customer-media-card";

        let mediaHTML = "";

        if (
            String(item.mediaType || "").toLowerCase() === "video"
        ) {

            mediaHTML = `
                <video
                    src="${escapeHTML(mediaURL)}"
                    controls
                    preload="metadata"
                    playsinline>
                </video>
            `;

        } else {

            mediaHTML = `
                <img
                    src="${escapeHTML(mediaURL)}"
                    data-full-url="${escapeHTML(mediaURL)}"
                    alt="${escapeHTML(item.title || "Gallery image")}"
                    loading="lazy"
                    class="gallery-thumbnail"
                    tabindex="0"
                    role="button"
                    aria-label="Open image ${escapeHTML(item.title || "")}">
            `;

        }

        card.innerHTML = `

            <div class="customer-media-content">

                ${mediaHTML}

            </div>

            <div class="customer-media-info">

                <h3>
                    ${escapeHTML(item.title || "Jai Anjaneya")}
                </h3>

                <p>
                    ${escapeHTML(item.description || "")}
                </p>

            </div>

        `;

        customerMediaGrid.appendChild(card);

    });

}

/* ==========================================
   9. LOAD PUBLISHED GALLERY
========================================== */

function loadCustomerGallery() {

    if (!customerMediaGrid) {
        console.error("Customer gallery grid not found.");
        return;
    }

    customerMediaGrid.innerHTML = `
        <p>Loading gallery...</p>
    `;

    const galleryQuery = query(
        collection(db, "gallery"),
        where("published", "==", true)
    );

    onSnapshot(galleryQuery, snapshot => {

        galleryItems = [];

        snapshot.forEach(docSnapshot => {

            galleryItems.push({
                id: docSnapshot.id,
                ...docSnapshot.data()
            });

        });

        // Latest uploaded media first
        galleryItems.sort((a, b) => {

            const timeA = a.createdAt?.seconds || 0;
            const timeB = b.createdAt?.seconds || 0;

            return timeB - timeA;

        });

        console.log(
            "Customer gallery loaded:",
            galleryItems.length
        );

        displayCustomerGallery(galleryItems);

    }, error => {

        console.error(
            "Customer gallery loading error:",
            error
        );

        customerMediaGrid.innerHTML = `
            <div class="customer-gallery-error">
                <h3>Unable to load gallery</h3>
                <p>Please try again later.</p>
            </div>
        `;

    });

}

/* ==========================================
   10. START CUSTOMER GALLERY
========================================== */

loadCustomerGallery();
