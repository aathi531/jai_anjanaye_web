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

// CONFIGURATION
const CLOUDINARY_CLOUD_NAME = "grdlayo0";
const CLOUDINARY_UPLOAD_PRESET = "jai_anjaneya_upload";
const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";

// HTML ELEMENTS
const galleryForm = document.getElementById("galleryForm");
const mediaTitle = document.getElementById("mediaTitle");
const mediaDescription = document.getElementById("mediaDescription");
const mediaFile = document.getElementById("mediaFile");
const uploadBtn = document.getElementById("uploadBtn");
const galleryList = document.getElementById("galleryList");
const galleryPreview = document.getElementById("galleryPreview");

let currentUser = null;

// HTML ESCAPE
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

// CLOUDINARY UPLOAD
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
        throw new Error(
            result.error?.message || "Cloudinary upload failed"
        );
    }

    return {
        mediaUrl: result.secure_url,
        mediaType: isVideo ? "video" : "image"
    };
}

// PREVIEW SELECTED FILES
mediaFile.addEventListener("change", () => {
    galleryPreview.innerHTML = "";

    const files = Array.from(mediaFile.files || []);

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
        galleryPreview.appendChild(item);
    });
});

// UPLOAD MULTIPLE FILES + SAVE FIRESTORE
galleryForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentUser) {
        alert("Owner login required.");
        return;
    }

    const title = mediaTitle.value.trim();
    const description = mediaDescription.value.trim();
    const files = Array.from(mediaFile.files || []);

    if (!files.length) {
        alert("Please select at least one image or video.");
        return;
    }

    uploadBtn.disabled = true;

    let successCount = 0;
    const errors = [];

    try {
        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            uploadBtn.textContent =
                `Uploading ${i + 1} of ${files.length}...`;

            try {
                const uploadedMedia =
                    await uploadToCloudinary(file);

                await addDoc(collection(db, "gallery"), {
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
                console.error(
                    `Failed to upload ${file.name}:`,
                    fileError
                );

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

            galleryForm.reset();
            galleryPreview.innerHTML = "";

        } else {
            alert("No files were uploaded.\n" + errors.join("\n"));
        }

    } finally {
        uploadBtn.disabled = false;
        uploadBtn.textContent = "Upload to Gallery";
    }
});

// LOAD OWNER GALLERY
function loadGallery() {
    onSnapshot(
        collection(db, "gallery"),
        (snapshot) => {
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
                    ? `
                        <video
                            src="${escapeHTML(item.mediaUrl)}"
                            controls
                            preload="metadata"
                        ></video>
                    `
                    : `
                        <img
                            src="${escapeHTML(item.mediaUrl)}"
                            alt="${escapeHTML(item.title || "Gallery image")}"
                            loading="lazy"
                            width="600"
                            height="400"
                        >
                    `;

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

                const deleteBtn =
                    card.querySelector(".delete-gallery-btn");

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
        },
        (error) => {
            console.error("Gallery loading error:", error);

            galleryList.innerHTML = `
                <p>Unable to load gallery.</p>
            `;
        }
    );
}