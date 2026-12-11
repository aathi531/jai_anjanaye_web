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

// CLOUDINARY CONFIGURATION
const CLOUDINARY_CLOUD_NAME = "grdlayo0";
const CLOUDINARY_UPLOAD_PRESET = "jai_anjaneya_upload";
const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";

// HTML ELEMENTS
const momentsForm = document.getElementById("momentsForm");
const momentTitle = document.getElementById("momentTitle");
const momentDescription = document.getElementById("momentDescription");
const momentFile = document.getElementById("momentFile");
const momentUploadBtn = document.getElementById("momentUploadBtn");
const momentsList = document.getElementById("momentsList");
const momentsPreview = document.getElementById("momentsPreview");

let currentUser = null;

// HTML SECURITY
function escapeHTML(value = "") {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// OWNER AUTHENTICATION
onAuthStateChanged(auth, (user) => {
    if (!user) {
        alert("Please login as owner.");
        window.location.href = "jai.html";
        return;
    }

    if (user.uid !== OWNER_UID) {
        alert("Access denied. Owner only.");
        window.location.href = "admin-dashboard.html";
        return;
    }

    currentUser = user;
    loadMoments();
});

// CLOUDINARY UPLOAD
async function uploadMomentToCloudinary(file) {
    const isVideo = file.type.startsWith("video/");
    const resourceType = isVideo ? "video" : "image";

    const uploadURL =
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "jai_anjaneya/moments");

    const response = await fetch(uploadURL, {
        method: "POST",
        body: formData
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error?.message || "Upload failed");
    }

    return {
        mediaUrl: result.secure_url,
        mediaType: isVideo ? "video" : "image"
    };
}

// PREVIEW SELECTED FILES
momentFile.addEventListener("change", () => {
    momentsPreview.innerHTML = "";

    const files = Array.from(momentFile.files || []);

    files.forEach((file) => {
        const item = document.createElement("div");
        item.className = "preview-media-item";

        const url = URL.createObjectURL(file);

        const media = file.type.startsWith("video/")
            ? document.createElement("video")
            : document.createElement("img");

        media.src = url;

        if (media.tagName === "VIDEO") {
            media.muted = true;
            media.playsInline = true;
        }

        media.alt = file.name;

        const name = document.createElement("span");
        name.textContent = file.name;

        item.append(media, name);
        momentsPreview.appendChild(item);
    });
});

// UPLOAD MULTIPLE MOMENTS
momentsForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentUser) {
        alert("Owner login required.");
        return;
    }

    const title = momentTitle.value.trim();
    const description = momentDescription.value.trim();
    const files = Array.from(momentFile.files || []);

    if (!files.length) {
        alert("Please select at least one photo or video.");
        return;
    }

    momentUploadBtn.disabled = true;

    let successCount = 0;
    const errors = [];

    try {
        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            momentUploadBtn.textContent =
                `Uploading ${i + 1} of ${files.length}...`;

            try {
                const uploadedMedia =
                    await uploadMomentToCloudinary(file);

                await addDoc(collection(db, "moments"), {
                    title: title || file.name,
                    description,
                    originalFileName: file.name,
                    mediaUrl: uploadedMedia.mediaUrl,
                    mediaType: uploadedMedia.mediaType,
                    published: true,
                    createdBy: currentUser.uid,
                    createdAt: serverTimestamp()
                });

                successCount++;

            } catch (fileError) {
                console.error(`Failed to upload ${file.name}:`, fileError);
                errors.push(`${file.name}: ${fileError.message}`);
            }
        }

        if (successCount > 0) {
            alert(
                `${successCount} of ${files.length} file(s) uploaded and saved successfully.` +
                (errors.length
                    ? `\n\nFailed files:\n${errors.join("\n")}`
                    : "")
            );

            momentsForm.reset();
            momentsPreview.innerHTML = "";

        } else {
            alert("No files were uploaded.\n" + errors.join("\n"));
        }

    } finally {
        momentUploadBtn.disabled = false;
        momentUploadBtn.textContent = "📤 Upload Moment";
    }
});

// IMAGE FULL VIEW
function openMomentViewer(imageUrl, imageTitle) {
    const existingViewer =
        document.querySelector(".moments-lightbox");

    if (existingViewer) {
        existingViewer.remove();
    }

    const lightbox = document.createElement("div");
    lightbox.className = "moments-lightbox";

    lightbox.innerHTML = `
        <button class="moments-lightbox-close" aria-label="Close">
            &times;
        </button>
        <img src="${escapeHTML(imageUrl)}"
             alt="${escapeHTML(imageTitle)}">
    `;

    document.body.appendChild(lightbox);

    lightbox.querySelector(".moments-lightbox-close")
        .addEventListener("click", () => lightbox.remove());

    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
            lightbox.remove();
        }
    });

    const escapeHandler = (event) => {
        if (event.key === "Escape") {
            lightbox.remove();
            document.removeEventListener("keydown", escapeHandler);
        }
    };

    document.addEventListener("keydown", escapeHandler);
}

// LOAD MOMENTS
function loadMoments() {
    onSnapshot(
        collection(db, "moments"),
        (snapshot) => {
            if (snapshot.empty) {
                momentsList.innerHTML = `<p>No moments uploaded yet.</p>`;
                return;
            }

            momentsList.innerHTML = "";

            const items = [];

            snapshot.forEach((docSnapshot) => {
                items.push({
                    id: docSnapshot.id,
                    ...docSnapshot.data()
                });
            });

            items.sort((a, b) => {
                return (b.createdAt?.seconds || 0) -
                       (a.createdAt?.seconds || 0);
            });

            items.forEach((item) => {
                const card = document.createElement("article");
                card.className = "moment-card";

                const mediaHTML = item.mediaType === "video"
                    ? `
                        <video
                            src="${escapeHTML(item.mediaUrl)}"
                            controls
                            preload="metadata"
                            playsinline
                        ></video>
                    `
                    : `
                        <img
                            src="${escapeHTML(item.mediaUrl)}"
                            alt="${escapeHTML(item.title || "Moment")}"
                            class="moment-thumbnail"
                            loading="lazy"
                            width="600"
                            height="400"
                        >
                    `;

                card.innerHTML = `
                    <div class="moment-media">
                        ${mediaHTML}
                    </div>

                    <div class="moment-info">
                        <h3>${escapeHTML(item.title || "Untitled Moment")}</h3>
                        <p>${escapeHTML(item.description || "")}</p>
                        <button class="delete-moment-btn">
                            Delete Moment
                        </button>
                    </div>
                `;

                const thumbnail =
                    card.querySelector(".moment-thumbnail");

                if (thumbnail) {
                    thumbnail.addEventListener("click", () => {
                        openMomentViewer(
                            item.mediaUrl,
                            item.title || "Moment"
                        );
                    });
                }

                const deleteButton =
                    card.querySelector(".delete-moment-btn");

                deleteButton.addEventListener("click", async () => {
                    const confirmDelete = confirm(
                        "Are you sure you want to delete this moment?"
                    );

                    if (!confirmDelete) return;

                    try {
                        await deleteDoc(doc(db, "moments", item.id));
                        alert("Moment deleted successfully!");
                    } catch (error) {
                        console.error("Delete moment error:", error);
                        alert("Unable to delete moment.");
                    }
                });

                momentsList.appendChild(card);
            });
        },
        (error) => {
            console.error("Moments loading error:", error);
            momentsList.innerHTML = `<p>Unable to load moments.</p>`;
        }
    );
}