// =============================================
// JAI ANJANEYA - COMPOUND WALL DESIGN MANAGEMENT
// Cloudinary Image Upload + Firebase Firestore
// =============================================

import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// =============================================
// 1. CONFIGURATION
// =============================================

const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";

const CLOUD_NAME = "grdlayo0";

const UPLOAD_PRESET = "jai_anjaneya_upload";

const CLOUDINARY_UPLOAD_URL =
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

const COLLECTION_NAME = "compoundDesigns";


// =============================================
// 2. HTML ELEMENTS
// =============================================

const form = document.getElementById("compoundDesignForm");

const heightSelect = document.getElementById("designHeight");

const designNameInput = document.getElementById("designName");

const designSizesInput = document.getElementById("designSizes");

const designDescriptionInput =
    document.getElementById("designDescription");

const imageInput = document.getElementById("designImages");

const imagePreview = document.getElementById("imagePreview");

const publishCheckbox = document.getElementById("publishDesign");

const designList = document.getElementById("compoundDesignList");

const heightButtons = document.querySelectorAll(".height-btn");


// =============================================
// 3. VARIABLES
// =============================================

let selectedFiles = [];

let existingImages = [];

let editingDesignId = null;

let allDesigns = [];

let currentHeightFilter = "all";

let currentUser = null;


// =============================================
// 4. AUTHENTICATION
// =============================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        alert("Please login to access Owner Dashboard.");

        window.location.href = "admin-login.html";

        return;
    }

    if (user.uid !== OWNER_UID) {

        alert("Unauthorized access!");

        window.location.href = "admin-dashboard.html";

        return;
    }

    currentUser = user;

    console.log("Owner authenticated.");

    await loadDesigns();

});


// =============================================
// 5. IMAGE FILE SELECTION
// =============================================

imageInput.addEventListener("change", function () {

    const files = Array.from(this.files || []);

    for (const file of files) {

        if (!file.type.startsWith("image/")) {

            alert(`${file.name} is not an image.`);

            continue;
        }

        if (file.size > 5 * 1024 * 1024) {

            alert(`${file.name} exceeds 5 MB.`);

            continue;
        }

        selectedFiles.push(file);

    }

    this.value = "";

    renderImagePreview();

});


// =============================================
// 6. IMAGE PREVIEW
// =============================================

function renderImagePreview() {

    imagePreview.innerHTML = "";

    // Existing Cloudinary images
    existingImages.forEach((image, index) => {

        const item = document.createElement("div");

        item.className = "preview-item";

        item.innerHTML = `
            <img src="${image.url}" alt="Compound design image">
            <button type="button" class="remove-image-btn">
                Remove
            </button>
        `;

        item.querySelector("button").addEventListener("click", () => {

            existingImages.splice(index, 1);

            renderImagePreview();

        });

        imagePreview.appendChild(item);

    });


    // Newly selected images
    selectedFiles.forEach((file, index) => {

        const item = document.createElement("div");

        item.className = "preview-item";

        const img = document.createElement("img");

        img.src = URL.createObjectURL(file);

        img.alt = file.name;

        const removeButton = document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "remove-image-btn";

        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {

            selectedFiles.splice(index, 1);

            renderImagePreview();

        });

        item.appendChild(img);

        item.appendChild(removeButton);

        imagePreview.appendChild(item);

    });

}


// =============================================
// 7. CLOUDINARY IMAGE UPLOAD
// =============================================

async function uploadImageToCloudinary(file) {

    const formData = new FormData();

    formData.append("file", file);

    formData.append("upload_preset", UPLOAD_PRESET);

    formData.append("folder", "jai_anjaneya/compound_designs");

    const response = await fetch(CLOUDINARY_UPLOAD_URL, {

        method: "POST",

        body: formData

    });

    const result = await response.json();

    if (!response.ok) {

        console.error("Cloudinary upload error:", result);

        throw new Error(
            result.error?.message || "Image upload failed."
        );

    }

    return {

        url: result.secure_url,

        publicId: result.public_id,

        format: result.format,

        width: result.width,

        height: result.height

    };

}


// =============================================
// 8. UPLOAD ALL SELECTED IMAGES
// =============================================

async function uploadSelectedImages() {

    const uploadedImages = [];

    for (const file of selectedFiles) {

        console.log("Uploading:", file.name);

        const uploadedImage =
            await uploadImageToCloudinary(file);

        uploadedImages.push(uploadedImage);

    }

    return uploadedImages;

}


// =============================================
// 9. SAVE DESIGN
// =============================================

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (!currentUser || currentUser.uid !== OWNER_UID) {

        alert("Owner login required.");

        return;
    }

    const height = heightSelect.value;

    const name = designNameInput.value.trim();

    const sizesText = designSizesInput.value.trim();

    const description = designDescriptionInput.value.trim();

    const published = publishCheckbox.checked;


    if (!name) {

        alert("Please enter design name.");

        return;
    }

    if (!sizesText) {

        alert("Please enter available sizes.");

        return;
    }


    // Example sizes: 7x5, 8x5, 10x5
    const sizes = sizesText
        .split(",")
        .map(size => size.trim())
        .filter(size => size !== "");


    const saveButton = form.querySelector(".save-btn");

    saveButton.disabled = true;

    saveButton.textContent = "Saving...";


    try {

        // Upload newly selected images
        const newImages = await uploadSelectedImages();

        // Combine old and new images
        const finalImages = [
            ...existingImages,
            ...newImages
        ];


        if (finalImages.length === 0) {

            alert("Please upload at least one design image.");

            return;
        }


        const designData = {

            height: Number(height),

            designName: name,

            sizes: sizes,

            description: description,

            images: finalImages,

            published: published,

            updatedAt: serverTimestamp(),

            updatedBy: currentUser.uid

        };


        if (editingDesignId) {

            // UPDATE EXISTING DESIGN

            await updateDoc(
                doc(db, COLLECTION_NAME, editingDesignId),
                designData
            );

            alert("Compound design updated successfully!");

        } else {

            // ADD NEW DESIGN

            designData.createdAt = serverTimestamp();

            designData.createdBy = currentUser.uid;

            await addDoc(
                collection(db, COLLECTION_NAME),
                designData
            );

            alert("Compound design saved successfully!");

        }


        resetForm();

        await loadDesigns();


    } catch (error) {

        console.error("Save error:", error);

        alert("Error saving design: " + error.message);

    } finally {

        saveButton.disabled = false;

        saveButton.textContent = editingDesignId
            ? "Update Compound Design"
            : "Save Compound Design";

    }

});


// =============================================
// 10. LOAD DESIGNS FROM FIRESTORE
// =============================================

async function loadDesigns() {

    try {

        designList.innerHTML = `
            <div class="empty-state">
                <p>Loading compound designs...</p>
            </div>
        `;

        const snapshot = await getDocs(
            collection(db, COLLECTION_NAME)
        );

        allDesigns = [];

        snapshot.forEach((document) => {

            allDesigns.push({

                id: document.id,

                ...document.data()

            });

        });

        renderDesigns();

    } catch (error) {

        console.error("Load error:", error);

        designList.innerHTML = `
            <div class="empty-state">
                <h3>Error loading designs</h3>
                <p>${error.message}</p>
            </div>
        `;

    }

}


// =============================================
// 11. HEIGHT FILTER BUTTONS
// =============================================

heightButtons.forEach(button => {

    button.addEventListener("click", function () {

        heightButtons.forEach(btn => {

            btn.classList.remove("active");

        });

        this.classList.add("active");

        currentHeightFilter = this.dataset.height;

        renderDesigns();

    });

});


// =============================================
// 12. RENDER DESIGN CARDS
// =============================================

function renderDesigns() {

    let filteredDesigns = allDesigns;


    if (currentHeightFilter !== "all") {

        filteredDesigns = allDesigns.filter(design =>

            String(design.height) === currentHeightFilter

        );

    }


    if (filteredDesigns.length === 0) {

        designList.innerHTML = `
            <div class="empty-state">
                <h3>No designs found</h3>
                <p>Add a design for this height category.</p>
            </div>
        `;

        return;
    }


    designList.innerHTML = "";


    filteredDesigns.forEach(design => {

        const card = document.createElement("div");

        card.className = "design-card";


        const firstImage = design.images?.[0]?.url || "";


        card.innerHTML = `

            <div class="design-card-image">

                ${
                    firstImage
                    ? `<img src="${firstImage}" alt="Compound design">`
                    : `<div class="no-image">No image</div>`
                }

            </div>

            <div class="design-card-content">

                <span class="height-tag">
                    ${design.height} Feet
                </span>

                <h3>${escapeHTML(design.designName || "")}</h3>

                <p>
                    <strong>Sizes:</strong>
                    ${escapeHTML((design.sizes || []).join(", "))}
                </p>

                <p>
                    <strong>Images:</strong>
                    ${design.images?.length || 0}
                </p>

                <p class="publish-status">
                    ${design.published
                        ? "🟢 Published"
                        : "⚪ Unpublished"}
                </p>

                <div class="design-card-actions">

                    <button
                        class="edit-design-btn"
                        data-id="${design.id}">
                        Edit
                    </button>

                    <button
                        class="toggle-publish-btn"
                        data-id="${design.id}">
                        ${design.published
                            ? "Unpublish"
                            : "Publish"}
                    </button>

                    <button
                        class="delete-design-btn"
                        data-id="${design.id}">
                        Delete
                    </button>

                </div>

            </div>

        `;


        // Edit button
        card.querySelector(".edit-design-btn")
            .addEventListener("click", () => {

                editDesign(design.id);

            });


        // Publish / Unpublish
        card.querySelector(".toggle-publish-btn")
            .addEventListener("click", () => {

                togglePublish(design.id);

            });


        // Delete
        card.querySelector(".delete-design-btn")
            .addEventListener("click", () => {

                deleteDesign(design.id);

            });


        designList.appendChild(card);

    });

}


// =============================================
// 13. EDIT DESIGN
// =============================================

function editDesign(id) {

    const design = allDesigns.find(item => item.id === id);

    if (!design) return;


    editingDesignId = id;


    heightSelect.value = design.height;

    designNameInput.value = design.designName || "";

    designSizesInput.value = (design.sizes || []).join(", ");

    designDescriptionInput.value = design.description || "";

    publishCheckbox.checked = !!design.published;


    existingImages = [...(design.images || [])];

    selectedFiles = [];


    renderImagePreview();


    const saveButton = form.querySelector(".save-btn");

    saveButton.textContent = "Update Compound Design";


    form.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}


// =============================================
// 14. PUBLISH / UNPUBLISH
// =============================================

async function togglePublish(id) {

    const design = allDesigns.find(item => item.id === id);

    if (!design) return;


    try {

        await updateDoc(
            doc(db, COLLECTION_NAME, id),

            {

                published: !design.published,

                updatedAt: serverTimestamp(),

                updatedBy: currentUser.uid

            }

        );


        alert(
            design.published
                ? "Design unpublished."
                : "Design published."
        );


        await loadDesigns();


    } catch (error) {

        console.error(error);

        alert("Unable to change publish status.");

    }

}


// =============================================
// 15. DELETE DESIGN
// =============================================

async function deleteDesign(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this compound design?"
    );

    if (!confirmDelete) return;


    try {

        await deleteDoc(
            doc(db, COLLECTION_NAME, id)
        );


        alert("Design deleted successfully!");

        await loadDesigns();


    } catch (error) {

        console.error(error);

        alert("Unable to delete design.");

    }

}


// =============================================
// 16. RESET FORM
// =============================================

function resetForm() {

    form.reset();

    selectedFiles = [];

    existingImages = [];

    editingDesignId = null;

    imagePreview.innerHTML = "";


    const saveButton = form.querySelector(".save-btn");

    saveButton.textContent = "Save Compound Design";


    heightSelect.value = currentHeightFilter === "all"
        ? "6"
        : currentHeightFilter;

}


// =============================================
// 17. HTML ESCAPE
// =============================================

function escapeHTML(value) {

    return String(value)

        .replaceAll("&", "&amp;")

        .replaceAll("<", "&lt;")

        .replaceAll(">", "&gt;")

        .replaceAll('"', "&quot;")

        .replaceAll("'", "&#039;");

}


// =============================================
// 18. INITIAL SETUP
// =============================================

console.log(
    "Compound Design Management loaded."
);