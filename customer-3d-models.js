
/* =================================================
   JAI ANJANEYA
   CUSTOMER 3D PRODUCT SYSTEM
================================================= */

import { db } from "./firebase-config.js";

import {
    collection,
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


/* =================================================
   1. CONFIGURATION
================================================= */

// Same WhatsApp number used in jai.js
const BUSINESS_WHATSAPP = "918270490189";

const modelsGrid = document.getElementById("customer3DModelsGrid");
const searchInput = document.getElementById("customer3DSearch");
const categorySelect = document.getElementById("customer3DCategory");

let customerModels = [];


/* =================================================
   2. HELPER FUNCTIONS
================================================= */

function escapeHTML(value = "") {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}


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


function getSearchText(model) {

    return [
        model.name,
        model.category,
        model.size,
        model.color,
        model.description
    ].join(" ").toLowerCase();

}


/* =================================================
   3. CHECK MODEL VIEWER
================================================= */

async function ensureModelViewer() {

    if (customElements.get("model-viewer")) {
        return true;
    }

    await Promise.race([

        customElements.whenDefined("model-viewer"),

        new Promise((resolve, reject) => {

            setTimeout(() => {

                reject(new Error(
                    "3D Viewer library failed to load."
                ));

            }, 10000);

        })

    ]);

    return true;

}


/* =================================================
   4. CREATE 3D PRODUCT POPUP
================================================= */

function create3DModal() {

    if (document.getElementById("ja3DModal")) return;

    document.body.insertAdjacentHTML("beforeend", `

        <div class="ja3d-modal"
             id="ja3DModal"
             aria-hidden="true">

            <div class="ja3d-modal-dialog"
                 role="dialog"
                 aria-modal="true">

                <button
                    type="button"
                    class="ja3d-close"
                    id="ja3DClose"
                    aria-label="Close">

                    &times;

                </button>

                <div class="ja3d-modal-layout">

                    <div class="ja3d-large-view">

                        <model-viewer
                            id="ja3DLargeViewer"
                            camera-controls
                            auto-rotate
                            rotation-per-second="15deg"
                            shadow-intensity="1"
                            interaction-prompt="auto"
                            loading="eager"
                            alt="Interactive 3D Product">

                        </model-viewer>

                        <p
                            id="ja3DViewerMessage"
                            class="ja3d-viewer-message"
                            role="status">

                        </p>

                    </div>

                    <div
                        class="ja3d-detail-panel"
                        id="ja3DDetails">

                    </div>

                </div>

            </div>

        </div>

    `);


    document.getElementById("ja3DClose")
        .addEventListener("click", close3DModal);


    document.getElementById("ja3DModal")
        .addEventListener("click", event => {

            if (event.target.id === "ja3DModal") {

                close3DModal();

            }

        });


    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            close3DModal();

        }

    });

}


/* =================================================
   5. OPEN 3D PRODUCT
================================================= */

async function open3DModel(modelId) {

    const model = customerModels.find(
        item => item.id === modelId
    );

    if (!model) {

        console.error("Product not found:", modelId);

        return;

    }


    const modelURL = safeURL(model.modelUrl);

    if (!modelURL) {

        alert("3D Model URL is invalid.");

        return;

    }


    const modal = document.getElementById("ja3DModal");

    const viewer = document.getElementById("ja3DLargeViewer");

    const message = document.getElementById("ja3DViewerMessage");

    const details = document.getElementById("ja3DDetails");


    modal.classList.add("active");

    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    message.textContent = "Loading 3D Model...";


    try {

        await ensureModelViewer();

        // Remove previous model
        viewer.removeAttribute("src");

        viewer.alt = model.name || "Concrete Product";


        // Success event
        viewer.addEventListener("load", () => {

            console.log(
                "3D Model loaded:",
                model.name
            );

            message.textContent = "";

        }, { once: true });


        // Error event
        viewer.addEventListener("error", event => {

            console.error(
                "3D Model loading failed:",
                event.detail
            );

            message.textContent =
                "Unable to load this 3D model. Please check the model file.";

        }, { once: true });


        // Load actual GLB
        viewer.src = modelURL;


        // WhatsApp enquiry message
        const enquiryMessage =

            `Hello Jai Anjaneya Hollow Block,\n\n` +

            `I am interested in this 3D product.\n\n` +

            `Product: ${model.name || "Product"}\n` +

            `Category: ${model.category || "Not specified"}\n` +

            `Size: ${model.size || "Not specified"}\n` +

            `Colour: ${model.color || "Not specified"}\n\n` +

            `Please share more details and price.`;


        const whatsappURL =

            `https://wa.me/${BUSINESS_WHATSAPP}?text=` +

            encodeURIComponent(enquiryMessage);


        // Product details
        details.innerHTML = `

            <span class="ja3d-category">

                ${escapeHTML(model.category || "Construction Product")}

            </span>

            <h2>

                ${escapeHTML(model.name || "Product")}

            </h2>

            <p class="ja3d-description">

                ${escapeHTML(
                    model.description ||
                    "Contact us for more product details."
                )}

            </p>


            <div class="ja3d-specifications">

                ${model.size ? `
                    <div>

                        <strong>Size</strong>

                        <span>
                            ${escapeHTML(model.size)}
                        </span>

                    </div>
                ` : ""}


                ${model.color ? `
                    <div>

                        <strong>Colour</strong>

                        <span>
                            ${escapeHTML(model.color)}
                        </span>

                    </div>
                ` : ""}


                ${model.category ? `
                    <div>

                        <strong>Category</strong>

                        <span>
                            ${escapeHTML(model.category)}
                        </span>

                    </div>
                ` : ""}

            </div>


            <p class="ja3d-hint">

                Drag to rotate the model.
                Use your mouse wheel or pinch to zoom.

            </p>


            <a
                href="${escapeHTML(whatsappURL)}"
                target="_blank"
                rel="noopener noreferrer"
                class="ja3d-contact-button">

                Enquire on WhatsApp

            </a>

        `;


    } catch (error) {

        console.error("3D Viewer error:", error);

        message.textContent = error.message;

    }

}


/* =================================================
   6. CLOSE 3D POPUP
================================================= */

function close3DModal() {

    const modal = document.getElementById("ja3DModal");

    const viewer = document.getElementById("ja3DLargeViewer");

    if (!modal || !viewer) return;

    modal.classList.remove("active");

    modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    viewer.removeAttribute("src");

}


/* =================================================
   7. DISPLAY CUSTOMER 3D PRODUCT CARDS
================================================= */

function display3DModels() {

    if (!modelsGrid) return;


    // Search
    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";


    // Category filter
    const selectedCategory = categorySelect
        ? categorySelect.value
        : "All";


    // Filter published products
    const validModels = customerModels.filter(model => {

        const hasValidModel = !!safeURL(model.modelUrl);

        const matchesSearch =
            getSearchText(model).includes(searchText);


        const matchesCategory =

            selectedCategory === "All" ||

            String(model.category || "").trim().toLowerCase() ===
            selectedCategory.trim().toLowerCase();


        return (
            hasValidModel &&
            matchesSearch &&
            matchesCategory
        );

    });


    // No published models
    if (validModels.length === 0) {

        if (customerModels.length === 0) {

            modelsGrid.innerHTML = `
                <div class="ja3d-empty">

                    <h3>3D Products Coming Soon</h3>

                    <p>
                        Our interactive product models
                        will appear here.
                    </p>

                </div>
            `;

        } else {

            modelsGrid.innerHTML = `
                <div class="ja3d-empty">

                    <h3>No Matching Products</h3>

                    <p>
                        Try another product name or category.
                    </p>

                </div>
            `;

        }

        return;

    }


    // Generate cards
    modelsGrid.innerHTML = validModels.map(model => {

        const id = escapeHTML(model.id);

        const name = escapeHTML(
            model.name || "Concrete Product"
        );

        const category = escapeHTML(
            model.category || "Product"
        );

        const size = escapeHTML(
            model.size || ""
        );

        const photoURL = safeURL(model.photoUrl);

        const preview = photoURL

            ? `
                <img
                    src="${escapeHTML(photoURL)}"
                    alt="${name}"
                    loading="lazy">
              `

            : `
                <div class="ja3d-no-photo">
                    3D Product
                </div>
              `;


        return `

            <article class="ja3d-card">


                <button

                    type="button"

                    class="ja3d-preview-button"

                    data-open-3d="${id}"

                    aria-label="View ${name}">

                    ${preview}

                    <span class="ja3d-preview-label">

                        Click to explore 3D

                    </span>

                </button>


                <div class="ja3d-card-info">

                    <span class="ja3d-category">

                        ${category}

                    </span>


                    <h3>

                        ${name}

                    </h3>


                    ${size ? `

                        <p>

                            Size: ${size}

                        </p>

                    ` : ""}


                    <button

                        type="button"

                        class="ja3d-open-button"

                        data-open-3d="${id}">

                        View 3D Model

                    </button>

                </div>

            </article>

        `;

    }).join("");

}


/* =================================================
   8. PRODUCT CLICK EVENTS
================================================= */

if (modelsGrid) {

    modelsGrid.addEventListener("click", event => {

        const target = event.target;

        if (!(target instanceof Element)) return;

        const button = target.closest("[data-open-3d]");

        if (!button) return;

        const modelId = button.getAttribute("data-open-3d");

        if (!modelId) return;

        console.log(
            "Customer clicked 3D product:",
            modelId
        );

        open3DModel(modelId);

    });

}


/* =================================================
   9. CUSTOMER SEARCH
================================================= */

if (searchInput) {

    searchInput.addEventListener("input", () => {

        display3DModels();

    });

}


/* =================================================
   10. CUSTOMER CATEGORY FILTER
================================================= */

if (categorySelect) {

    categorySelect.addEventListener("change", () => {

        display3DModels();

    });

}


/* =================================================
   11. LOAD PUBLISHED MODELS FROM FIREBASE
================================================= */

async function loadCustomer3DModels() {

    if (!modelsGrid) {

        console.error(
            "Customer 3D product grid not found."
        );

        return;

    }


    try {

        modelsGrid.innerHTML = `
            <p>Loading 3D products...</p>
        `;


        create3DModal();


        const modelsQuery = query(

            collection(db, "threeDModels"),

            where("published", "==", true)

        );


        const snapshot = await getDocs(modelsQuery);


        customerModels = snapshot.docs.map(docSnap => ({

            ...docSnap.data(),

            id: docSnap.id

        }));


        console.log(
            "Published 3D Models:",
            customerModels.length
        );


        console.table(customerModels.map(model => ({

            name: model.name,

            category: model.category,

            modelUrlValid: !!safeURL(model.modelUrl),

            photoUrlValid: !!safeURL(model.photoUrl),

            published: model.published

        })));


        display3DModels();


    } catch (error) {

        console.error(
            "Customer 3D loading error:",
            error
        );


        modelsGrid.innerHTML = `

            <div class="ja3d-empty">

                <h3>Unable to load 3D products</h3>

                <p>
                    Please check Firebase permissions
                    and internet connection.
                </p>

            </div>

        `;

    }

}


/* =================================================
   12. START CUSTOMER 3D SYSTEM
================================================= */

loadCustomer3DModels();
