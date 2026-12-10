
/* =====================================================
   JAI ANJANEYA
   CUSTOMER FEEDBACK & MEDIA MANAGEMENT
===================================================== */

import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


/* =====================================================
   1. CONFIGURATION
===================================================== */

const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";

const CLOUDINARY_CLOUD_NAME = "grdlayo0";
const CLOUDINARY_UPLOAD_PRESET = "jai_anjaneya_upload";

// Both feedback and media use ONE collection
const CUSTOMER_COLLECTION = "customerTestimonials";


/* =====================================================
   2. GLOBAL VARIABLES
===================================================== */

let currentUser = null;

let feedbackItems = [];
let mediaItems = [];

let editingRecord = null;

let contentListenerStarted = false;


/* =====================================================
   3. HTML ELEMENTS
===================================================== */

const form = document.getElementById("customerContentForm");

const contentType = document.getElementById("contentType");
const mediaCategory = document.getElementById("mediaCategory");

const customerName = document.getElementById("customerName");
const contentTitle = document.getElementById("contentTitle");

const customerRating = document.getElementById("customerRating");
const contentDescription = document.getElementById("contentDescription");

const customerPhoto = document.getElementById("customerPhoto");
const mediaFile = document.getElementById("mediaFile");

const customerPhotoPreview =
    document.getElementById("customerPhotoPreview");

const mediaPreview =
    document.getElementById("mediaPreview");

const contentPublished =
    document.getElementById("contentPublished");

const saveContentBtn =
    document.getElementById("saveContentBtn");

const cancelEditBtn =
    document.getElementById("cancelEditBtn");

const formHeading =
    document.getElementById("formHeading");

const statusMessage =
    document.getElementById("statusMessage");

const contentSearch =
    document.getElementById("contentSearch");

const contentTypeFilter =
    document.getElementById("contentTypeFilter");

const contentStatusFilter =
    document.getElementById("contentStatusFilter");

const customerContentGrid =
    document.getElementById("customerContentGrid");

const loadingMessage =
    document.getElementById("loadingMessage");

const ratingField =
    document.getElementById("ratingField");

const customerPhotoField =
    document.getElementById("customerPhotoField");

const mediaFileField =
    mediaFile?.closest(".form-field");


/* =====================================================
   4. HTML ESCAPE
===================================================== */

function escapeHTML(value = "") {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}


/* =====================================================
   5. SAFE URL
===================================================== */

function safeURL(value) {

    if (typeof value !== "string") return "";

    try {

        const url = new URL(value);

        return url.protocol === "https:"
            ? url.href
            : "";

    } catch {

        return "";

    }

}


/* =====================================================
   6. STATUS MESSAGE
===================================================== */

function showStatus(message, isError = false) {

    if (!statusMessage) return;

    statusMessage.textContent = message;

    statusMessage.style.color = isError
        ? "#b42318"
        : "#15803d";

}


/* =====================================================
   7. CONTENT TYPE VISIBILITY
===================================================== */

function updateContentFields() {

    const isFeedback = contentType.value === "feedback";

    if (ratingField) {
        ratingField.style.display = isFeedback ? "block" : "none";
    }

    if (customerPhotoField) {
        customerPhotoField.style.display =
            isFeedback ? "block" : "none";
    }

    if (mediaFileField) {
        mediaFileField.style.display =
            isFeedback ? "none" : "block";
    }

}

contentType.addEventListener("change", updateContentFields);

updateContentFields();


/* =====================================================
   8. LOCAL FILE PREVIEW
===================================================== */

function previewSelectedFile(file, container) {

    if (!container) return;

    container.innerHTML = "";

    if (!file) return;

    const fileURL = URL.createObjectURL(file);

    let previewElement;

    if (file.type.startsWith("video/")) {

        previewElement = document.createElement("video");
        previewElement.controls = true;
        previewElement.muted = true;
        previewElement.playsInline = true;

    } else if (file.type.startsWith("image/")) {

        previewElement = document.createElement("img");
        previewElement.alt = "Selected image preview";

    } else {

        return;

    }

    previewElement.src = fileURL;

    container.appendChild(previewElement);

}


customerPhoto.addEventListener("change", () => {

    previewSelectedFile(
        customerPhoto.files[0],
        customerPhotoPreview
    );

});


mediaFile.addEventListener("change", () => {

    previewSelectedFile(
        mediaFile.files[0],
        mediaPreview
    );

});


/* =====================================================
   9. CLOUDINARY UPLOAD
===================================================== */

async function uploadToCloudinary(file) {

    if (!file) return "";

    let resourceType;

    if (file.type.startsWith("image/")) {

        resourceType = "image";

    } else if (file.type.startsWith("video/")) {

        resourceType = "video";

    } else {

        throw new Error(
            "Please select a valid image or video file."
        );

    }

    const uploadURL =
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;

    const formData = new FormData();

    formData.append("file", file);

    formData.append(
        "upload_preset",
        CLOUDINARY_UPLOAD_PRESET
    );

    const response = await fetch(uploadURL, {
        method: "POST",
        body: formData
    });

    const result = await response.json();

    if (!response.ok) {

        console.error("Cloudinary upload error:", result);

        throw new Error(
            result.error?.message || "Media upload failed."
        );

    }

    if (!result.secure_url) {

        throw new Error("Cloudinary did not return a media URL.");

    }

    return result.secure_url;

}


/* =====================================================
   10. GET ALL RECORDS
===================================================== */

function getAllRecords() {

    const feedback = feedbackItems.map(item => ({
        ...item,
        recordType: "feedback"
    }));

    const media = mediaItems.map(item => ({
        ...item,
        recordType: "media"
    }));

    return [...feedback, ...media];

}


/* =====================================================
   11. UPDATE STATISTICS
===================================================== */

function updateStatistics() {

    const totalRecords = getAllRecords();

    const totalFeedback = feedbackItems.length;

    const totalPhotos =

        mediaItems.filter(item => item.mediaType !== "video").length +

        feedbackItems.filter(item => !!item.customerPhotoUrl).length;

    const totalVideos = mediaItems.filter(
        item => item.mediaType === "video"
    ).length;

    document.getElementById("totalContent").textContent =
        totalRecords.length;

    document.getElementById("feedbackCount").textContent =
        totalFeedback;

    document.getElementById("photoCount").textContent =
        totalPhotos;

    document.getElementById("videoCount").textContent =
        totalVideos;

}


/* =====================================================
   12. CREATE CONTENT CARD
===================================================== */

function createContentCard(item) {

    const isFeedback = item.recordType === "feedback";

    const title = escapeHTML(item.title || "Untitled Content");

    const name = escapeHTML(item.customerName || "Not specified");

    const description = escapeHTML(item.description || "");

    const category = escapeHTML(item.category || "General");

    const isPublished = item.published === true;

    let mediaHTML = "";

    if (isFeedback) {

        const photoURL = safeURL(item.customerPhotoUrl);

        mediaHTML = photoURL

            ? `
                <img
                    src="${escapeHTML(photoURL)}"
                    alt="${name}"
                    loading="lazy">
              `

            : `
                <div class="content-empty">
                    Customer Feedback
                </div>
              `;

    } else {

        const mediaURL = safeURL(item.mediaUrl);

        if (!mediaURL) {

            mediaHTML = `
                <div class="content-empty">
                    Media not available
                </div>
            `;

        } else if (item.mediaType === "video") {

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
                    alt="${title}"
                    loading="lazy">
            `;

        }

    }

    const rating = isFeedback
        ? `<p><strong>Rating:</strong> ${"★".repeat(Math.max(0, Math.min(5, Number(item.rating) || 0)))}</p>`
        : "";

    const typeLabel = isFeedback
        ? "Customer Feedback"
        : "Customer Media";

    return `

        <article class="customer-content-card">

            <div class="content-card-media">
                ${mediaHTML}
            </div>

            <div class="content-card-info">

                <span class="content-type-badge">
                    ${typeLabel}
                </span>

                <span class="content-status-badge ${
                    isPublished ? "status-published" : "status-draft"
                }">

                    ${isPublished ? "Published" : "Draft"}

                </span>

                <h3>${title}</h3>

                <p>
                    <strong>Name:</strong> ${name}
                </p>

                <p>
                    <strong>Category:</strong> ${category}
                </p>

                ${rating}

                <p>${description}</p>

                <div class="content-card-actions">

                    <button
                        type="button"
                        class="edit-content-btn"
                        data-action="edit"
                        data-id="${escapeHTML(item.id)}"
                        data-type="${item.recordType}">

                        Edit

                    </button>

                    <button
                        type="button"
                        class="toggle-content-btn"
                        data-action="toggle"
                        data-id="${escapeHTML(item.id)}"
                        data-type="${item.recordType}">

                        ${isPublished ? "Unpublish" : "Publish"}

                    </button>

                    <button
                        type="button"
                        class="delete-content-btn"
                        data-action="delete"
                        data-id="${escapeHTML(item.id)}"
                        data-type="${item.recordType}">

                        Delete

                    </button>

                </div>

            </div>

        </article>

    `;

}


/* =====================================================
   13. RENDER ALL CONTENT
===================================================== */

function renderContent() {

    if (!customerContentGrid) return;

    const searchText = contentSearch.value
        .toLowerCase()
        .trim();

    const selectedType = contentTypeFilter.value;

    const selectedStatus = contentStatusFilter.value;

    let records = getAllRecords();

    records = records.filter(item => {

        const searchableText = [

            item.title,
            item.customerName,
            item.description,
            item.category

        ].join(" ").toLowerCase();

        const matchesSearch =
            searchableText.includes(searchText);

        const matchesType =
            selectedType === "all" ||
            item.recordType === selectedType;

        const matchesStatus =
            selectedStatus === "all" ||

            (selectedStatus === "published" &&
                item.published === true) ||

            (selectedStatus === "draft" &&
                item.published !== true);

        return (
            matchesSearch &&
            matchesType &&
            matchesStatus
        );

    });

    if (records.length === 0) {

        customerContentGrid.innerHTML = `

            <div class="content-empty">

                <h3>No Customer Content Found</h3>

                <p>
                    Add customer feedback, photos or videos to get started.
                </p>

            </div>

        `;

        return;

    }

    // Newest first
    records.sort((a, b) => {

        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;

        return timeB - timeA;

    });

    customerContentGrid.innerHTML =
        records.map(createContentCard).join("");

}


/* =====================================================
   14. FIND RECORD
===================================================== */

function findRecord(type, id) {

    const list = type === "feedback"
        ? feedbackItems
        : mediaItems;

    return list.find(item => item.id === id);

}


/* =====================================================
   15. EDIT CONTENT
===================================================== */

function editContent(type, id) {

    const item = findRecord(type, id);

    if (!item) return;

    editingRecord = {
        type,
        id
    };

    contentType.value = type;

    contentType.disabled = true;

    updateContentFields();

    mediaCategory.value = item.category || "customer";

    customerName.value = item.customerName || "";

    contentTitle.value = item.title || "";

    customerRating.value = String(item.rating || 5);

    contentDescription.value = item.description || "";

    contentPublished.checked = item.published === true;

    customerPhoto.value = "";

    mediaFile.value = "";

    customerPhotoPreview.innerHTML = "";

    mediaPreview.innerHTML = "";

    const photoURL = safeURL(item.customerPhotoUrl);

    if (photoURL && type === "feedback") {

        const previewImage = document.createElement("img");

        previewImage.src = photoURL;

        previewImage.alt = "Current customer photo";

        customerPhotoPreview.appendChild(previewImage);

    }

    const mediaURL = safeURL(item.mediaUrl);

    if (mediaURL && type === "media") {

        if (item.mediaType === "video") {

            const previewVideo = document.createElement("video");

            previewVideo.src = mediaURL;

            previewVideo.controls = true;

            mediaPreview.appendChild(previewVideo);

        } else {

            const previewImage = document.createElement("img");

            previewImage.src = mediaURL;

            previewImage.alt = "Current media";

            mediaPreview.appendChild(previewImage);

        }

    }

    formHeading.textContent = "Edit Customer Content";

    saveContentBtn.textContent = "Update Content";

    cancelEditBtn.style.display = "inline-block";

    showStatus("Editing selected content.");

    window.scrollTo({
        top: form.getBoundingClientRect().top + window.scrollY - 100,
        behavior: "smooth"
    });

}


/* =====================================================
   16. RESET FORM
===================================================== */

function resetContentForm() {

    form.reset();

    editingRecord = null;

    contentType.disabled = false;

    formHeading.textContent = "Add Customer Content";

    saveContentBtn.textContent = "Save Content";

    cancelEditBtn.style.display = "none";

    customerPhotoPreview.innerHTML = "";

    mediaPreview.innerHTML = "";

    updateContentFields();

    showStatus("");

}


cancelEditBtn.addEventListener("click", resetContentForm);


/* =====================================================
   17. SAVE / UPDATE CONTENT
===================================================== */

form.addEventListener("submit", async event => {

    event.preventDefault();

    if (!currentUser || currentUser.uid !== OWNER_UID) {

        alert("Owner authorization required.");

        return;

    }

    const selectedType = contentType.value;

    const title = contentTitle.value.trim();

    const name = customerName.value.trim();

    const description = contentDescription.value.trim();

    const selectedPhoto = customerPhoto.files[0];

    const selectedMedia = mediaFile.files[0];

    const existing = editingRecord
        ? findRecord(editingRecord.type, editingRecord.id)
        : null;

    if (!title) {

        alert("Please enter a title.");

        contentTitle.focus();

        return;

    }

    if (selectedType === "feedback") {

        if (!name) {

            alert("Please enter the customer name.");

            customerName.focus();

            return;

        }

        if (!description) {

            alert("Please enter the customer feedback.");

            contentDescription.focus();

            return;

        }

        if (selectedPhoto &&
            !selectedPhoto.type.startsWith("image/")) {

            alert("Customer photo must be an image.");

            return;

        }

    }

    if (selectedType === "media") {

        if (!selectedMedia && !existing?.mediaUrl) {

            alert("Please select a photo or video.");

            mediaFile.focus();

            return;

        }

        if (
            selectedMedia &&
            !(
                selectedMedia.type.startsWith("image/") ||
                selectedMedia.type.startsWith("video/")
            )
        ) {

            alert("Please select a valid image or video.");

            return;

        }

    }

    saveContentBtn.disabled = true;

    saveContentBtn.textContent = "Uploading & Saving...";

    showStatus("Uploading your content. Please wait...");

    try {

        let customerPhotoUrl =
            existing?.customerPhotoUrl || "";

        let mediaUrl =
            existing?.mediaUrl || "";

        let mediaType =
            existing?.mediaType || "";


        // Customer photo upload
        if (selectedType === "feedback" && selectedPhoto) {

            customerPhotoUrl = await uploadToCloudinary(
                selectedPhoto
            );

        }


        // Customer / project photo or video upload
        if (selectedType === "media" && selectedMedia) {

            mediaUrl = await uploadToCloudinary(
                selectedMedia
            );

            mediaType = selectedMedia.type.startsWith("video/")
                ? "video"
                : "image";

        }


        const commonData = {

            title,

            customerName: name,

            category: mediaCategory.value,

            description,

            published: contentPublished.checked,

            updatedAt: serverTimestamp(),

            createdBy: currentUser.uid

        };


        // SAVE CUSTOMER FEEDBACK
        if (selectedType === "feedback") {

            const feedbackData = {

                ...commonData,

                contentType: "feedback",

                rating: Number(customerRating.value),

                customerPhotoUrl

            };

            if (editingRecord) {

                await updateDoc(
                    doc(
                        db,
                        CUSTOMER_COLLECTION,
                        editingRecord.id
                    ),
                    feedbackData
                );

                showStatus("Customer feedback updated successfully!");

            } else {

                await addDoc(
                    collection(db, CUSTOMER_COLLECTION),
                    {
                        ...feedbackData,
                        createdAt: serverTimestamp()
                    }
                );

                showStatus("Customer feedback saved successfully!");

            }

        }


        // SAVE CUSTOMER / PROJECT MEDIA
        if (selectedType === "media") {

            const mediaData = {

                ...commonData,

                contentType: "media",

                mediaUrl,

                mediaType

            };

            if (editingRecord) {

                await updateDoc(
                    doc(
                        db,
                        CUSTOMER_COLLECTION,
                        editingRecord.id
                    ),
                    mediaData
                );

                showStatus("Customer media updated successfully!");

            } else {

                await addDoc(
                    collection(db, CUSTOMER_COLLECTION),
                    {
                        ...mediaData,
                        createdAt: serverTimestamp()
                    }
                );

                showStatus("Customer media saved successfully!");

            }

        }

        resetContentForm();

        showStatus("Content saved successfully!");

    } catch (error) {

        console.error("Customer content save error:", error);

        showStatus(
            error.message || "Unable to save customer content.",
            true
        );

    } finally {

        saveContentBtn.disabled = false;

        saveContentBtn.textContent = editingRecord
            ? "Update Content"
            : "Save Content";

    }

});


/* =====================================================
   18. PUBLISH / UNPUBLISH
===================================================== */

async function toggleContent(type, id) {

    const item = findRecord(type, id);

    if (!item) return;

    const newStatus = item.published !== true;

    const confirmation = confirm(

        newStatus
            ? "Publish this content on the Customer Website?"
            : "Unpublish this content?"

    );

    if (!confirmation) return;

    try {

        await updateDoc(
            doc(db, CUSTOMER_COLLECTION, id),
            {
                published: newStatus,
                updatedAt: serverTimestamp()
            }
        );

        showStatus(
            newStatus
                ? "Content published successfully!"
                : "Content unpublished successfully!"
        );

    } catch (error) {

        console.error("Publish status error:", error);

        showStatus(
            error.message || "Unable to update publish status.",
            true
        );

    }

}


/* =====================================================
   19. DELETE CONTENT
===================================================== */

async function deleteContent(type, id) {

    const confirmation = confirm(
        "Are you sure you want to delete this content?"
    );

    if (!confirmation) return;

    try {

        await deleteDoc(
            doc(db, CUSTOMER_COLLECTION, id)
        );

        showStatus("Content record deleted successfully!");

    } catch (error) {

        console.error("Delete content error:", error);

        showStatus(
            error.message || "Unable to delete content.",
            true
        );

    }

}


/* =====================================================
   20. CARD BUTTON EVENTS
===================================================== */

customerContentGrid.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;

    const type = button.dataset.type;

    if (!id || !type) return;

    if (action === "edit") {

        editContent(type, id);

    } else if (action === "toggle") {

        toggleContent(type, id);

    } else if (action === "delete") {

        deleteContent(type, id);

    }

});


/* =====================================================
   21. SEARCH & FILTER
===================================================== */

contentSearch.addEventListener("input", renderContent);

contentTypeFilter.addEventListener("change", renderContent);

contentStatusFilter.addEventListener("change", renderContent);


/* =====================================================
   22. RENDER AFTER FIREBASE LOADS
===================================================== */

function refreshDashboard() {

    updateStatistics();

    if (loadingMessage) {
        loadingMessage.style.display = "none";
    }

    renderContent();

}


/* =====================================================
   23. LOAD ALL CUSTOMER CONTENT
   ONE FIRESTORE LISTENER ONLY
===================================================== */

function loadCustomerContent() {

    if (contentListenerStarted) return;

    contentListenerStarted = true;

    onSnapshot(
        collection(db, CUSTOMER_COLLECTION),

        snapshot => {

            const allItems = snapshot.docs.map(docSnapshot => ({

                id: docSnapshot.id,

                ...docSnapshot.data()

            }));

            // Separate feedback records
            feedbackItems = allItems.filter(
                item => item.contentType === "feedback"
            );

            // Separate photo and video records
            mediaItems = allItems.filter(
                item => item.contentType === "media"
            );

            console.log(
                "Customer feedback loaded:",
                feedbackItems.length
            );

            console.log(
                "Customer media loaded:",
                mediaItems.length
            );

            refreshDashboard();

        },

        error => {

            console.error("Customer content loading error:", error);

            if (loadingMessage) {
                loadingMessage.textContent =
                    "Unable to load customer content.";
            }

            showStatus(
                error.message || "Unable to load customer content.",
                true
            );

        }
    );

}


/* =====================================================
   24. LOGOUT
===================================================== */

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", async () => {

        try {

            await signOut(auth);

            window.location.href = "jai.html";

        } catch (error) {

            console.error("Logout error:", error);

            alert("Unable to logout. Please try again.");

        }

    });

}


/* =====================================================
   25. OWNER AUTHENTICATION
===================================================== */

onAuthStateChanged(auth, user => {

    if (!user) {

        alert("Please login as owner to access Customer Management.");

        window.location.href = "admin-dashboard.html";

        return;

    }

    if (user.uid !== OWNER_UID) {

        alert("Access denied. Owner only.");

        window.location.href = "admin-dashboard.html";

        return;

    }

    currentUser = user;

    console.log("Customer Management Owner Access verified.");

    loadCustomerContent();

});


/* =====================================================
   END CUSTOMER MANAGEMENT
===================================================== */
