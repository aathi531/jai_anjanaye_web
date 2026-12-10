
// ==========================================
// JAI ANJANEYA - CUSTOMER PAVER DESIGNS
// ==========================================

import { db } from "./firebase-config.js";

import {
    collection,
    query,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ==========================================
// 1. HELPER FUNCTIONS
// ==========================================

function escapeHTML(value = "") {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Accept image URL stored as string or object
function getImageURL(image) {

    if (typeof image === "string") {
        return image;
    }

    if (image && typeof image === "object") {

        return (
            image.url ||
            image.secure_url ||
            image.imageUrl ||
            image.src ||
            image.downloadURL ||
            ""
        );
    }

    return "";
}

// Validate image URL
function safeImageURL(value) {

    if (typeof value !== "string") return "";

    try {
        const url = new URL(value);

        return ["http:", "https:"].includes(url.protocol)
            ? url.href
            : "";

    } catch {
        return "";
    }
}

// Get all design images
function getDesignImages(design) {

    let images = Array.isArray(design.images)
        ? design.images
        : [];

    if (images.length === 0) {
        images = [
            design.imageUrl ||
            design.image ||
            design.thumbnailUrl
        ].filter(Boolean);
    }

    return images
        .map(getImageURL)
        .map(safeImageURL)
        .filter(Boolean);
}

// ==========================================
// 2. DISPLAY PAVER DESIGNS
// ==========================================

function displayPaverDesigns(paverGrid, designs) {

    if (!designs.length) {

        paverGrid.innerHTML = `
            <div class="paver-empty">
                <h3>No Paver Designs Available</h3>
                <p>Our paver designs will be updated soon.</p>
            </div>
        `;

        return;
    }

    paverGrid.innerHTML = designs.map(design => {

        const name = escapeHTML(
            design.designName || "Paver Design"
        );

        const pattern = escapeHTML(
            design.pattern || "Not specified"
        );

        const sizes = Array.isArray(design.sizes)
            ? design.sizes.map(escapeHTML).join(", ")
            : "Not specified";

        const thickness = Array.isArray(design.thickness)
            ? design.thickness.map(escapeHTML).join(", ")
            : "Not specified";

        const colours = Array.isArray(design.colours)
            ? design.colours.map(escapeHTML).join(", ")
            : "Not specified";

        const description = escapeHTML(
            design.description || ""
        );

        const images = getDesignImages(design);

        const imageHTML = images.length

            ? images.map((image, index) => `
                <img
                    class="${index === 0 ? "paver-main-image" : "paver-extra-image"}"
                    src="${escapeHTML(image)}"
                    alt="${name}"
                    loading="lazy"
                    onerror="this.style.display='none'">
            `).join("")

            : `
                <div class="paver-no-image">
                    Image not available
                </div>
            `;

        return `
            <article class="paver-customer-card">

                <div class="paver-customer-images">
                    ${imageHTML}
                </div>

                <div class="paver-customer-info">

                    <h3>${name}</h3>

                    <p>
                        <strong>Pattern:</strong> ${pattern}
                    </p>

                    <p>
                        <strong>Sizes:</strong> ${sizes}
                    </p>

                    <p>
                        <strong>Thickness:</strong> ${thickness}
                    </p>

                    <p>
                        <strong>Colours:</strong> ${colours}
                    </p>

                    ${description ? `
                        <p class="paver-description">
                            ${description}
                        </p>
                    ` : ""}

                </div>

            </article>
        `;

    }).join("");

    console.log("Paver designs displayed:", designs.length);
}

// ==========================================
// 3. LOAD PUBLISHED FIREBASE DESIGNS
// ==========================================

function loadCustomerPaverDesigns() {

    const paverGrid = document.getElementById("paverDesignGrid");

    if (!paverGrid) {
        console.error("Paver design grid not found.");
        return;
    }

    const paverQuery = query(
        collection(db, "paverDesigns"),
        where("published", "==", true)
    );

    onSnapshot(paverQuery, snapshot => {

        const designs = [];

        snapshot.forEach(docSnapshot => {

            const design = docSnapshot.data();

            designs.push({
                ...design,
                id: docSnapshot.id
            });

        });

        console.table(designs.map(design => ({
            name: design.designName,
            images: getDesignImages(design).length,
            published: design.published
        })));

        displayPaverDesigns(paverGrid, designs);

    }, error => {

        console.error("Paver designs loading error:", error);

        paverGrid.innerHTML = `
            <div class="paver-error">
                Unable to load paver designs.
                Please try again later.
            </div>
        `;

    });

}

// ==========================================
// 4. START
// ==========================================

loadCustomerPaverDesigns();
