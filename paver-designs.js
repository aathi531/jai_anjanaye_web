
/* ==========================================
   PAVER BLOCK DESIGNS ADMIN
   JAI ANJANEYA
========================================== */

import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ==========================================
// CONFIGURATION
// ==========================================

const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";

const CLOUDINARY_NAME = "grdlayo0";
const CLOUDINARY_PRESET = "jai_anjaneya_upload";
const CLOUDINARY_FOLDER = "jai_anjaneya/paver_designs";

const COLLECTION_NAME = "paverDesigns";

// ==========================================
// ELEMENTS
// ==========================================

const form = document.getElementById("paverDesignForm");

const designNameInput = document.getElementById("designName");
const patternInput = document.getElementById("designPattern");
const sizesInput = document.getElementById("designSizes");
const thicknessInput = document.getElementById("designThickness");
const coloursInput = document.getElementById("designColours");
const descriptionInput = document.getElementById("designDescription");

const imageInput = document.getElementById("designImages");
const imagePreview = document.getElementById("imagePreview");

const publishCheckbox = document.getElementById("publishDesign");
const designList = document.getElementById("paverDesignList");

const submitButton = form.querySelector('button[type="submit"]');

// ==========================================
// EDITING STATE
// ==========================================

let editingDesignId = null;
let existingImages = [];

// ==========================================
// HELPER
// ==========================================

function getListValues(value) {
    return value
        .split(",")
        .map(item => item.trim())
        .filter(item => item !== "");
}

// ==========================================
// IMAGE PREVIEW
// ==========================================

imageInput.addEventListener("change", function () {

    imagePreview.innerHTML = "";

    const files = Array.from(imageInput.files || []);

    files.forEach(file => {

        const previewItem = document.createElement("div");
        previewItem.className = "preview-item";

        const image = document.createElement("img");
        image.src = URL.createObjectURL(file);
        image.alt = file.name;

        const fileName = document.createElement("span");
        fileName.textContent = file.name;

        previewItem.appendChild(image);
        previewItem.appendChild(fileName);

        imagePreview.appendChild(previewItem);

    });

});

// ==========================================
// CLOUDINARY UPLOAD
// ==========================================

async function uploadPaverImage(file) {

    const uploadURL =
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_NAME}/image/upload`;

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_PRESET);
    formData.append("folder", CLOUDINARY_FOLDER);

    const response = await fetch(uploadURL, {
        method: "POST",
        body: formData
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error?.message || "Image upload failed");
    }

    return {
        url: result.secure_url,
        publicId: result.public_id
    };

}

// ==========================================
// RESET FORM / CANCEL EDIT
// ==========================================

function resetDesignForm() {

    form.reset();

    editingDesignId = null;
    existingImages = [];

    imagePreview.innerHTML = "";

    submitButton.textContent = "Save Paver Design";

}

// ==========================================
// FORM RESET EVENT
// ==========================================

form.addEventListener("reset", function () {

    setTimeout(() => {

        imagePreview.innerHTML = "";

        editingDesignId = null;
        existingImages = [];

        submitButton.textContent = "Save Paver Design";

    }, 0);

});

// ==========================================
// SAVE / UPDATE DESIGN
// ==========================================

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    submitButton.disabled = true;

    const isEditing = editingDesignId !== null;

    submitButton.textContent = isEditing
        ? "Updating Design..."
        : "Uploading & Saving...";

    try {

        // Selected new images
        const files = Array.from(imageInput.files || []);

        // Start with existing images during edit
        const uploadedImages = [...existingImages];

        // Upload newly selected images
        for (const file of files) {

            console.log("Uploading:", file.name);

            const uploadedImage = await uploadPaverImage(file);

            uploadedImages.push(uploadedImage);

        }

        // Data
        const paverData = {

            designName: designNameInput.value.trim(),

            pattern: patternInput.value.trim(),

            sizes: getListValues(sizesInput.value),

            thickness: getListValues(thicknessInput.value),

            colours: getListValues(coloursInput.value),

            description: descriptionInput.value.trim(),

            images: uploadedImages,

            published: publishCheckbox.checked,

            createdBy: OWNER_UID,

            updatedAt: serverTimestamp()

        };

        // Update or create
        if (isEditing) {

            await updateDoc(
                doc(db, COLLECTION_NAME, editingDesignId),
                paverData
            );

            alert("Paver design updated successfully!");

        } else {

            paverData.createdAt = serverTimestamp();

            await addDoc(
                collection(db, COLLECTION_NAME),
                paverData
            );

            alert("Paver design saved successfully!");

        }

        resetDesignForm();

        await loadExistingPaverDesigns();

    } catch (error) {

        console.error("Paver save error:", error);

        alert("Unable to save design:\n" + error.message);

    } finally {

        submitButton.disabled = false;

        if (editingDesignId === null) {
            submitButton.textContent = "Save Paver Design";
        }

    }

});

// ==========================================
// LOAD DESIGNS
// ==========================================

async function loadExistingPaverDesigns() {

    try {

        designList.innerHTML = "Loading designs...";

        const paverQuery = query(
            collection(db, COLLECTION_NAME),
            where("createdBy", "==", OWNER_UID)
        );

        const snapshot = await getDocs(paverQuery);

        if (snapshot.empty) {

            designList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🧱</div>
                    <h3>No Paver Designs Yet</h3>
                    <p>Saved designs will appear here.</p>
                </div>
            `;

            return;

        }

        designList.innerHTML = "";

        snapshot.forEach(documentSnapshot => {

            const design = documentSnapshot.data();
            const designId = documentSnapshot.id;

            const card = document.createElement("div");

            card.className = "paver-design-card";

            // Title
            const title = document.createElement("h3");
            title.textContent = design.designName || "Unnamed Design";

            // Details
            const pattern = document.createElement("p");
            pattern.textContent = "Pattern: " + (design.pattern || "-");

            const sizes = document.createElement("p");
            sizes.textContent =
                "Sizes: " + (design.sizes || []).join(", ");

            const thickness = document.createElement("p");
            thickness.textContent =
                "Thickness: " + (design.thickness || []).join(", ");

            const colours = document.createElement("p");
            colours.textContent =
                "Colours: " + (design.colours || []).join(", ");

            const description = document.createElement("p");
            description.textContent =
                "Description: " + (design.description || "-");

            const status = document.createElement("p");
            status.textContent =
                "Status: " + (design.published ? "Published" : "Draft");

            // Images
            const imageContainer = document.createElement("div");

            imageContainer.style.display = "flex";
            imageContainer.style.flexWrap = "wrap";
            imageContainer.style.gap = "10px";
            imageContainer.style.margin = "12px 0";

            (design.images || []).forEach(imageData => {

                const image = document.createElement("img");

                image.src = imageData.url;
                image.alt = design.designName || "Paver design";

                image.style.width = "100px";
                image.style.height = "100px";
                image.style.objectFit = "cover";
                image.style.borderRadius = "8px";

                imageContainer.appendChild(image);

            });

            // Buttons
            const buttonContainer = document.createElement("div");

            buttonContainer.style.display = "flex";
            buttonContainer.style.flexWrap = "wrap";
            buttonContainer.style.gap = "10px";
            buttonContainer.style.marginTop = "15px";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.className = "btn-primary";

            editButton.addEventListener("click", () => {
                editPaverDesign(designId, design);
            });

            const publishButton = document.createElement("button");
            publishButton.type = "button";

            publishButton.textContent = design.published
                ? "Unpublish"
                : "Publish";

            publishButton.className = "btn-secondary";

            publishButton.addEventListener("click", () => {
                togglePaverPublish(designId, design.published);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className = "btn-danger";

            deleteButton.addEventListener("click", () => {
                deletePaverDesign(designId, design.designName);
            });

            buttonContainer.appendChild(editButton);
            buttonContainer.appendChild(publishButton);
            buttonContainer.appendChild(deleteButton);

            // Card
            card.appendChild(title);
            card.appendChild(pattern);
            card.appendChild(sizes);
            card.appendChild(thickness);
            card.appendChild(colours);
            card.appendChild(description);
            card.appendChild(status);
            card.appendChild(imageContainer);
            card.appendChild(buttonContainer);

            designList.appendChild(card);

        });

    } catch (error) {

        console.error("Load designs error:", error);

        designList.innerHTML = `
            <div class="empty-state">
                <h3>Unable to load designs</h3>
                <p>${error.message}</p>
            </div>
        `;

    }

}

// ==========================================
// EDIT DESIGN
// ==========================================

function editPaverDesign(id, design) {

    editingDesignId = id;

    existingImages = [...(design.images || [])];

    designNameInput.value = design.designName || "";

    patternInput.value = design.pattern || "";

    sizesInput.value = (design.sizes || []).join(", ");

    thicknessInput.value = (design.thickness || []).join(", ");

    coloursInput.value = (design.colours || []).join(", ");

    descriptionInput.value = design.description || "";

    publishCheckbox.checked = design.published === true;

    // Show existing images
    imagePreview.innerHTML = "";

    existingImages.forEach(imageData => {

        const previewItem = document.createElement("div");
        previewItem.className = "preview-item";

        const image = document.createElement("img");
        image.src = imageData.url;
        image.alt = "Existing Paver image";

        const label = document.createElement("span");
        label.textContent = "Existing Image";

        previewItem.appendChild(image);
        previewItem.appendChild(label);

        imagePreview.appendChild(previewItem);

    });

    submitButton.textContent = "Update Paver Design";

    // Scroll to form
    form.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// ==========================================
// PUBLISH / UNPUBLISH
// ==========================================

async function togglePaverPublish(id, currentStatus) {

    const newStatus = !currentStatus;

    const message = newStatus
        ? "Publish this design to the customer website?"
        : "Unpublish this design from the customer website?";

    if (!confirm(message)) return;

    try {

        await updateDoc(
            doc(db, COLLECTION_NAME, id),
            {
                published: newStatus,
                updatedAt: serverTimestamp()
            }
        );

        alert(
            newStatus
                ? "Design published successfully!"
                : "Design unpublished successfully!"
        );

        await loadExistingPaverDesigns();

    } catch (error) {

        console.error("Publish error:", error);

        alert("Unable to change publishing status.");

    }

}

// ==========================================
// DELETE DESIGN
// ==========================================

async function deletePaverDesign(id, designName) {

    const confirmDelete = confirm(
        `Delete "${designName}" permanently?`
    );

    if (!confirmDelete) return;

    try {

        await deleteDoc(
            doc(db, COLLECTION_NAME, id)
        );

        alert("Paver design deleted successfully!");

        if (editingDesignId === id) {
            resetDesignForm();
        }

        await loadExistingPaverDesigns();

    } catch (error) {

        console.error("Delete error:", error);

        alert("Unable to delete design.");

    }

}

// ==========================================
// OWNER AUTHENTICATION
// ==========================================

onAuthStateChanged(auth, async function (user) {

    if (!user) {

        alert("Please login as owner.");

        window.location.replace("./jai.html");

        return;

    }

    if (user.uid !== OWNER_UID) {

        alert("Unauthorized access.");

        await signOut(auth);

        window.location.replace("./jai.html");

        return;

    }

    console.log("Paver Designs Admin: Owner verified.");

    await loadExistingPaverDesigns();

});

// ==========================================
// END
// ==========================================
