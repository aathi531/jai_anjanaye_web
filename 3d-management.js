// ================================================
// JAI ANJANEYA - 3D PRODUCT STUDIO
// 3d-management.js
// ================================================

import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ================================================
// CONFIGURATION
// ================================================

const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";

const CLOUDINARY_CLOUD_NAME = "grdlayo0";
const CLOUDINARY_UPLOAD_PRESET = "jai_anjaneya_upload";

const COLLECTION_NAME = "threeDModels";

// ================================================
// GLOBAL VARIABLES
// ================================================

let models = [];
let editingModelId = null;
let currentStep = 1;
let currentUser = null;

// ================================================
// DOM ELEMENTS
// ================================================

const modelForm = document.getElementById("modelForm");
const modelFormSection = document.getElementById("modelFormSection");

const modelName = document.getElementById("modelName");
const modelCategory = document.getElementById("modelCategory");
const modelSize = document.getElementById("modelSize");
const modelColor = document.getElementById("modelColor");
const modelDescription = document.getElementById("modelDescription");
// Prevent browser validation from blocking hidden wizard steps
modelName.required = false;
modelCategory.required = false;

const modelFile = document.getElementById("modelFile");
const modelPhoto = document.getElementById("modelPhoto");
const modelPDF = document.getElementById("modelPDF");

const saveModelBtn = document.getElementById("saveModelBtn");
const modelSearch = document.getElementById("modelSearch");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const modelsGrid = document.getElementById("modelsGrid");

const totalModels = document.getElementById("totalModels");
const publishedModels = document.getElementById("publishedModels");
const draftModels = document.getElementById("draftModels");

const modelReviewSummary =
    document.getElementById("modelReviewSummary");

// ================================================
// AUTHENTICATION
// ================================================

onAuthStateChanged(auth, (user) => {

    if (!user) {
        alert("Please login to access 3D Product Studio.");
        window.location.href = "admin-dashboard.html";
        return;
    }

    if (user.uid !== OWNER_UID) {
        alert("Access denied. Owner only.");
        window.location.href = "admin-dashboard.html";
        return;
    }

    currentUser = user;

    loadModels();

});

// ================================================
// LOAD PRODUCTS
// ================================================

function loadModels() {

    const modelsRef = collection(db, COLLECTION_NAME);

    onSnapshot(modelsRef, (snapshot) => {

        models = [];

        snapshot.forEach((docSnap) => {

            models.push({
                id: docSnap.id,
                ...docSnap.data()
            });

        });

        updateStats();
        renderModels();

    }, (error) => {

        console.error("3D models loading error:", error);

        modelsGrid.innerHTML = `
            <div class="empty-state">
                Unable to load 3D products.
                <br>Please check Firebase permissions.
            </div>
        `;

    });

}

// ================================================
// STATISTICS
// ================================================

function updateStats() {

    const published = models.filter(model => model.published === true);
    const drafts = models.filter(model => model.published !== true);

    totalModels.textContent = models.length;
    publishedModels.textContent = published.length;
    draftModels.textContent = drafts.length;

}

// ================================================
// HTML ESCAPE
// ================================================

function escapeHTML(value = "") {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}

// ================================================
// RENDER PRODUCT CARDS
// ================================================

function renderModels() {

    const searchText = modelSearch.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;

    const filteredModels = models.filter(model => {

        const searchableText = [
            model.name,
            model.category,
            model.size,
            model.color
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchText);

        const matchesCategory =
            !selectedCategory || model.category === selectedCategory;

        const matchesStatus =
            !selectedStatus ||
            (selectedStatus === "published" && model.published === true) ||
            (selectedStatus === "draft" && model.published !== true);

        return matchesSearch && matchesCategory && matchesStatus;

    });

    if (filteredModels.length === 0) {

        modelsGrid.innerHTML = `
            <div class="empty-state">
                <h3>No 3D Products Found</h3>
                <p>Upload a product to get started.</p>
            </div>
        `;

        return;

    }

    modelsGrid.innerHTML = filteredModels.map(model => {

        const isPublished = model.published === true;

        const imageHTML = model.photoUrl
            ? `<img src="${escapeHTML(model.photoUrl)}"
                    alt="${escapeHTML(model.name)}"
                    style="width:100%;height:100%;object-fit:contain;">`
            : `<div>📦</div>`;

        return `
            <div class="model-card">

                <div class="model-preview">
                    ${imageHTML}
                </div>

                <div class="model-info">

                    <span class="model-status"
                          style="
                            background:${isPublished ? "#dcfce7" : "#fef3c7"};
                            color:${isPublished ? "#166534" : "#92400e"};
                          ">
                        ${isPublished ? "Published" : "Draft"}
                    </span>

                    <h3>${escapeHTML(model.name || "Unnamed Product")}</h3>

                    <p><strong>Category:</strong>
                        ${escapeHTML(model.category || "-")}
                    </p>

                    <p><strong>Size:</strong>
                        ${escapeHTML(model.size || "-")}
                    </p>

                    <p><strong>Colour:</strong>
                        ${escapeHTML(model.color || "-")}
                    </p>

                    <p>
                        ${escapeHTML(model.description || "")}
                    </p>

                    ${
                        model.modelUrl
                        ? `<p>
                            <a href="${escapeHTML(model.modelUrl)}"
                               target="_blank"
                               rel="noopener noreferrer">
                                View / Download 3D Model
                            </a>
                           </p>`
                        : `<p><strong>3D Model:</strong> Not uploaded</p>`
                    }

                    ${
                        model.pdfUrl
                        ? `<p>
                            <a href="${escapeHTML(model.pdfUrl)}"
                               target="_blank"
                               rel="noopener noreferrer">
                                View Product PDF
                            </a>
                           </p>`
                        : ""
                    }

                    <div class="model-actions">

                        <button type="button"
                                class="edit-btn"
                                data-action="edit"
                                data-id="${model.id}">
                            Edit
                        </button>

                        <button type="button"
                                class="publish-btn"
                                data-action="toggle"
                                data-id="${model.id}">
                            ${isPublished ? "Unpublish" : "Publish"}
                        </button>

                        <button type="button"
                                class="delete-btn"
                                data-action="delete"
                                data-id="${model.id}">
                            Delete
                        </button>

                    </div>

                </div>

            </div>
        `;

    }).join("");

}

// ================================================
// WIZARD
// ================================================

function showStep(stepNumber) {

    currentStep = stepNumber;

    document.querySelectorAll(".wizard-panel").forEach(panel => {

        panel.classList.toggle(
            "active",
            Number(panel.dataset.panel) === stepNumber
        );

    });

    document.querySelectorAll(".wizard-step").forEach(step => {

        const stepNum = Number(step.dataset.step);

        step.classList.toggle("active", stepNum === stepNumber);
        step.classList.toggle("completed", stepNum < stepNumber);

    });

    if (stepNumber === 4) {
        updateReview();
    }

    modelFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// ================================================
// STEP VALIDATION
// ================================================

function validateStep(stepNumber) {

    if (stepNumber === 1) {

        const selectedMethod = document.querySelector(
            'input[name="creationMethod"]:checked'
        );

        if (!selectedMethod) {
            alert("Please select how you want to create your 3D model.");
            return false;
        }

    }

    if (stepNumber === 2) {

        if (!modelName.value.trim()) {
            alert("Please enter the product name.");
            modelName.focus();
            return false;
        }

        if (!modelCategory.value) {
            alert("Please select the product category.");
            modelCategory.focus();
            return false;
        }

    }

    return true;

}

// ================================================
// NEXT BUTTONS
// ================================================

document.querySelectorAll(".wizard-next").forEach(button => {

    button.addEventListener("click", () => {

        const nextStep = Number(button.dataset.next);

        if (!validateStep(currentStep)) {
            return;
        }

        showStep(nextStep);

    });

});

// ================================================
// BACK BUTTONS
// ================================================

document.querySelectorAll(".wizard-back").forEach(button => {

    button.addEventListener("click", () => {

        const backStep = Number(button.dataset.back);

        showStep(backStep);

    });

});

// ================================================
// REVIEW DETAILS
// ================================================

function updateReview() {

    const selectedMethod = document.querySelector(
        'input[name="creationMethod"]:checked'
    );

    const methodText = selectedMethod?.value === "photo"
        ? "Create from Product Photo"
        : "Upload Existing 3D Model";

    const selectedModelFile = modelFile.files[0];
    const selectedPhotoFile = modelPhoto.files[0];
    const selectedPDFFile = modelPDF.files[0];

    modelReviewSummary.innerHTML = `
        <p><strong>Creation Method:</strong>
            ${escapeHTML(methodText)}
        </p>

        <p><strong>Product Name:</strong>
            ${escapeHTML(modelName.value)}
        </p>

        <p><strong>Category:</strong>
            ${escapeHTML(modelCategory.value)}
        </p>

        <p><strong>Size:</strong>
            ${escapeHTML(modelSize.value || "Not specified")}
        </p>

        <p><strong>Colour:</strong>
            ${escapeHTML(modelColor.value || "Not specified")}
        </p>

        <p><strong>Description:</strong>
            ${escapeHTML(modelDescription.value || "Not specified")}
        </p>

        <p><strong>3D Model:</strong>
            ${escapeHTML(selectedModelFile?.name || "No new GLB selected")}
        </p>

        <p><strong>Product Image:</strong>
            ${escapeHTML(selectedPhotoFile?.name || "No new image selected")}
        </p>

        <p><strong>PDF:</strong>
            ${escapeHTML(selectedPDFFile?.name || "No PDF selected")}
        </p>
    `;

}

// ================================================
// CLOUDINARY UPLOAD
// ================================================

async function uploadToCloudinary(file, resourceType) {

    if (!file) {
        return "";
    }

    const uploadURL =
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const response = await fetch(uploadURL, {
        method: "POST",
        body: formData
    });

    const result = await response.json();

    if (!response.ok) {

        console.error("Cloudinary upload error:", result);

        throw new Error(
            result.error?.message || "File upload failed."
        );

    }

    return result.secure_url;

}

// ================================================
// FORM SUBMISSION
// ================================================

modelForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!validateStep(2)) {
        showStep(2);
        return;
    }

    if (!currentUser || currentUser.uid !== OWNER_UID) {
        alert("Owner authorization required.");
        return;
    }

    const selectedModelFile = modelFile.files[0];
    const selectedPhotoFile = modelPhoto.files[0];
    const selectedPDFFile = modelPDF.files[0];

    const existingModel = editingModelId
        ? models.find(model => model.id === editingModelId)
        : null;

    saveModelBtn.disabled = true;
    saveModelBtn.textContent = "Uploading & Saving...";

    try {

        // Preserve previous file URLs when editing
        let modelUrl = existingModel?.modelUrl || "";
        let photoUrl = existingModel?.photoUrl || "";
        let pdfUrl = existingModel?.pdfUrl || "";

        // Upload new GLB
        if (selectedModelFile) {

            modelUrl = await uploadToCloudinary(
                selectedModelFile,
                "image"
            );

        }

        // Upload new product image
        if (selectedPhotoFile) {

            photoUrl = await uploadToCloudinary(
                selectedPhotoFile,
                "image"
            );

        }

        // Upload new PDF
        if (selectedPDFFile) {

            pdfUrl = await uploadToCloudinary(
                selectedPDFFile,
                "raw"
            );

        }

        const selectedMethod = document.querySelector(
            'input[name="creationMethod"]:checked'
        );

        const productData = {

            name: modelName.value.trim(),

            category: modelCategory.value,

            size: modelSize.value.trim(),

            color: modelColor.value.trim(),

            description: modelDescription.value.trim(),

            creationMethod: selectedMethod?.value || "upload",

            modelUrl: modelUrl,

            photoUrl: photoUrl,

            pdfUrl: pdfUrl,

            // New products save as draft
            published: existingModel?.published || false,

            updatedAt: serverTimestamp()

        };

        if (editingModelId) {

            await updateDoc(
                doc(db, COLLECTION_NAME, editingModelId),
                productData
            );

            alert("3D Product updated successfully!");

        } else {

            productData.createdAt = serverTimestamp();

            await addDoc(
                collection(db, COLLECTION_NAME),
                productData
            );

            alert("3D Product saved successfully as Draft!");

        }

        resetForm();

    } catch (error) {

        console.error("Save error:", error);

        alert(
            "Unable to save product.\n\n" +
            error.message +
            "\n\nPlease check your internet connection and upload settings."
        );

    } finally {

        saveModelBtn.disabled = false;
        saveModelBtn.textContent = "💾 Save 3D Product";

    }

});

// ================================================
// RESET FORM
// ================================================

function resetForm() {

    modelForm.reset();

    editingModelId = null;

    document.getElementById("formHeading").textContent =
        "Create a 3D Product";

    showStep(1);

    saveModelBtn.textContent = "💾 Save 3D Product";

}

// ================================================
// CLEAR FORM BUTTON
// ================================================

const clearFormBtn = document.getElementById("clearFormBtn");

if (clearFormBtn) {

    clearFormBtn.addEventListener("click", resetForm);

}

// ================================================
// OPEN UPLOAD FORM
// ================================================

document.getElementById("openUploadBtn").addEventListener("click", () => {

    resetForm();

    // Existing GLB upload method
    const uploadRadio = document.querySelector(
        'input[name="creationMethod"][value="upload"]'
    );

    if (uploadRadio) {
        uploadRadio.checked = true;
    }

    showStep(1);

    modelFormSection.scrollIntoView({
        behavior: "smooth"
    });

});

// ================================================
// EDIT PRODUCT
// ================================================

function editModel(modelId) {

    const model = models.find(item => item.id === modelId);

    if (!model) {
        return;
    }

    editingModelId = modelId;

    modelName.value = model.name || "";
    modelCategory.value = model.category || "";
    modelSize.value = model.size || "";
    modelColor.value = model.color || "";
    modelDescription.value = model.description || "";

    const methodRadio = document.querySelector(
        `input[name="creationMethod"][value="${model.creationMethod || "upload"}"]`
    );

    if (methodRadio) {
        methodRadio.checked = true;
    }

    modelFile.value = "";
    modelPhoto.value = "";
    modelPDF.value = "";

    document.getElementById("formHeading").textContent =
        "Edit 3D Product";

    saveModelBtn.textContent = "Update 3D Product";

    showStep(2);

    modelFormSection.scrollIntoView({
        behavior: "smooth"
    });

}

// ================================================
// PUBLISH / UNPUBLISH
// ================================================

async function togglePublish(modelId) {

    const model = models.find(item => item.id === modelId);

    if (!model) {
        return;
    }

    // Publishing requires an actual 3D file
    if (!model.published && !model.modelUrl) {

        alert(
            "Upload the GLB 3D model before publishing this product."
        );

        editModel(modelId);
        showStep(3);

        return;

    }

    const newStatus = !model.published;

    const confirmation = confirm(
        newStatus
            ? "Publish this product to the customer website?"
            : "Unpublish this product?"
    );

    if (!confirmation) {
        return;
    }

    try {

        await updateDoc(
            doc(db, COLLECTION_NAME, modelId),
            {
                published: newStatus,
                updatedAt: serverTimestamp()
            }
        );

        alert(
            newStatus
                ? "Product published successfully!"
                : "Product unpublished successfully."
        );

    } catch (error) {

        console.error("Publish error:", error);
        alert("Unable to change publication status.");

    }

}

// ================================================
// DELETE PRODUCT
// ================================================

async function deleteModel(modelId) {

    const confirmation = confirm(
        "Are you sure you want to delete this 3D product?"
    );

    if (!confirmation) {
        return;
    }

    try {

        await deleteDoc(
            doc(db, COLLECTION_NAME, modelId)
        );

        alert("Product deleted successfully.");

    } catch (error) {

        console.error("Delete error:", error);
        alert("Unable to delete product.");

    }

}

// ================================================
// CARD BUTTON EVENTS
// ================================================

modelsGrid.addEventListener("click", (event) => {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const action = button.dataset.action;
    const modelId = button.dataset.id;

    if (action === "edit") {
        editModel(modelId);
    }

    if (action === "toggle") {
        togglePublish(modelId);
    }

    if (action === "delete") {
        deleteModel(modelId);
    }

});

// ================================================
// SEARCH / FILTER
// ================================================

modelSearch.addEventListener("input", renderModels);
categoryFilter.addEventListener("change", renderModels);
statusFilter.addEventListener("change", renderModels);

// ================================================
// WALL CUSTOMIZER
// ================================================

const customizerModal = document.getElementById("customizerModal");

document.getElementById("openCustomizerBtn").addEventListener("click", () => {

    customizerModal.classList.add("active");

});

document.getElementById("closeCustomizer").addEventListener("click", () => {

    customizerModal.classList.remove("active");

});

customizerModal.addEventListener("click", (event) => {

    if (event.target === customizerModal) {
        customizerModal.classList.remove("active");
    }

});

// ================================================
// WALL CALCULATOR
// ================================================

document.getElementById("calculateWallBtn").addEventListener("click", () => {

    const height = Number(document.getElementById("wallHeight").value);
    const length = Number(document.getElementById("wallLength").value);
    const spacing = Number(document.getElementById("pillarSpacing").value);

    const result = document.getElementById("wallCalculationResult");

    if (!length || length <= 0) {

        alert("Please enter a valid wall length.");
        return;

    }

    const sections = Math.ceil(length / spacing);
    const pillars = sections + 1;

    result.style.display = "block";

    result.innerHTML = `
        <h3>Approximate Requirement</h3>

        <p><strong>Wall Height:</strong> ${height} Feet</p>

        <p><strong>Total Length:</strong> ${length} Feet</p>

        <p><strong>Pillar Spacing:</strong> ${spacing} Feet</p>

        <p><strong>Wall Sections:</strong> ${sections}</p>

        <p><strong>Approximate Pillars:</strong> ${pillars}</p>

        <p>
            <small>
                This is an approximate calculation.
                Actual requirements may change based on site layout,
                gate openings, corner pillars and engineering design.
            </small>
        </p>
    `;

});

// ================================================
// INITIAL WIZARD STATE
// ================================================

showStep(1);