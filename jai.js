
// ==============================================
// JAI ANJANEYA HOLLOW BLOCK
// MAIN WEBSITE JAVASCRIPT - jai.js
// ==============================================


// ==============================================
// 1. BUSINESS SETTINGS
// ==============================================

const BUSINESS_WHATSAPP = "919751207123";


// ==============================================
// 2. DEFAULT PRODUCT DATA
// Firebase products will replace this when loaded.
// ==============================================

let products = [
    {
        id: "default-1",
        name: "Hollow Block",
        category: "Hollow Blocks",
        image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80",
        description: "Strong concrete hollow blocks for building construction.",
        dimensions: "Multiple sizes available",
        material: "Concrete",
        details: ["Strong concrete construction material", "Multiple sizes available", "Contact us for wholesale enquiries"]
    },
    {
        id: "default-2",
        name: "Precast Compound Wall",
        category: "Compound Walls",
        image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
        description: "Ready-made precast concrete compound wall panels.",
        dimensions: "Custom heights and designs",
        material: "Precast Concrete",
        details: ["Ready-made compound wall panels", "Multiple designs", "Suitable for property boundaries"]
    },
    {
        id: "default-3",
        name: "Precast Septic Tank",
        category: "Septic Tanks",
        image: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=800&q=80",
        description: "Precast concrete septic tank products.",
        dimensions: "Various sizes",
        material: "Concrete",
        details: ["Precast concrete construction", "Different capacities available", "Contact us for specifications"]
    },
    {
        id: "default-4",
        name: "Concrete Jalli",
        category: "Jalli",
        image: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=800&q=80",
        description: "Decorative concrete jalli blocks for ventilation and design.",
        dimensions: "Various designs",
        material: "Concrete",
        details: ["Decorative concrete jalli", "Different patterns", "Suitable for ventilation"]
    },
    {
        id: "default-5",
        name: "Paver Blocks",
        category: "Paver Blocks",
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
        description: "Concrete paver blocks for outdoor flooring.",
        dimensions: "Various shapes and sizes",
        material: "Concrete",
        details: ["Outdoor flooring applications", "Different colours", "Multiple shapes and designs"]
    },
    {
        id: "default-6",
        name: "Cement",
        category: "Cement",
        image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
        description: "Construction cement and building materials.",
        dimensions: "Bag sizes depend on product",
        material: "Cement",
        details: ["Construction material", "Brand availability may vary", "Contact us for details"]
    },
    {
        id: "default-7",
        name: "Concrete Compound Wall Panel",
        category: "Compound Walls",
        image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=80",
        description: "Precast concrete wall panels for property boundaries.",
        dimensions: "Multiple panel sizes",
        material: "Precast Concrete",
        details: ["Precast wall panels", "Different designs", "Multiple panel sizes"]
    },
    {
        id: "default-8",
        name: "Concrete Building Block",
        category: "Hollow Blocks",
        image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80",
        description: "Concrete building blocks for construction projects.",
        dimensions: "Multiple sizes available",
        material: "Concrete",
        details: ["Concrete building material", "Suitable for construction", "Contact us for availability"]
    }
];


// ==============================================
// 3. DEFAULT COMPOUND WALL DESIGNS
// ==============================================

let wallDesigns = [
    {
        id: "default-wall-1",
        name: "Classic Compound Wall",
        image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
    },
    {
        id: "default-wall-2",
        name: "Modern Compound Wall",
        image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=80"
    },
    {
        id: "default-wall-3",
        name: "Concrete Panel Design",
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"
    },
    {
        id: "default-wall-4",
        name: "Decorative Wall Design",
        image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80"
    }
];


// ==============================================
// 4. HELPER FUNCTIONS
// ==============================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const map = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return map[character];
    });
}


function normalizeText(value) {
    return String(value ?? "").trim().toLowerCase();
}


function getProductImage(product) {
    return (
        product.image ||
        product.imageUrl ||
        product.photoUrl ||
        product.entry?.imageUrl ||
        product.entry?.photoUrl ||
        ""
    );
}


function getDesignImage(design) {
    if (!design) return "";

    if (design.imageUrl) return design.imageUrl;
    if (design.photoUrl) return design.photoUrl;
    if (design.image) return design.image;

    if (Array.isArray(design.images) && design.images.length > 0) {
        const firstImage = design.images[0];

        if (typeof firstImage === "string") {
            return firstImage;
        }

        if (firstImage && typeof firstImage === "object") {
            return firstImage.url || firstImage.imageUrl || firstImage.secure_url || "";
        }
    }

    return "";
}


// ==============================================
// 5. PRODUCT DISPLAY
// ==============================================

const productGrid = document.getElementById("productGrid");


function displayProducts(productList) {
    if (!productGrid) return;

    productGrid.innerHTML = "";

    if (!Array.isArray(productList) || productList.length === 0) {
        productGrid.innerHTML = `
            <div class="no-products">
                <h3>No products found</h3>
                <p>Try another category or search term.</p>
            </div>
        `;

        return;
    }

    productList.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = escapeHTML(getProductImage(product));
        const name = escapeHTML(product.name || "Product");
        const category = escapeHTML(product.category || "General");
        const description = escapeHTML(product.description || "");
        const material = escapeHTML(product.material || "Not specified");

        card.innerHTML = `
            <div class="product-image">
                <img
                    src="${image}"
                    alt="${name}"
                    loading="lazy"
                    width="600"
                    height="400"
                    onerror="this.style.display='none'"
                >

                <span class="product-badge">${category}</span>
            </div>

            <div class="product-info">
                <h3>${name}</h3>

                <p>${description}</p>

                <div class="product-meta">
                    <span>Material: ${material}</span>
                    <span>View Details</span>
                </div>

                <button class="details-button" type="button">
                    View Product Details
                </button>
            </div>
        `;

        const detailsButton = card.querySelector(".details-button");

        detailsButton.addEventListener("click", () => {
            openProductDetails(product.id);
        });

        productGrid.appendChild(card);
    });
}


// ==============================================
// 6. CATEGORY FILTER
// ==============================================

let currentCategory = "All";

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(button => {
    button.addEventListener("click", function () {
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        currentCategory = this.dataset.category || "All";

        filterProducts();
    });
});


// ==============================================
// 7. PRODUCT SEARCH
// ==============================================

const searchInput = document.getElementById("productSearch");

if (searchInput) {
    searchInput.addEventListener("input", filterProducts);
}


function filterProducts() {
    const searchText = searchInput
        ? normalizeText(searchInput.value)
        : "";

    const filteredProducts = products.filter(product => {
        const productCategory = normalizeText(product.category);
        const selectedCategory = normalizeText(currentCategory);

        const matchesCategory =
            currentCategory === "All" ||
            productCategory === selectedCategory ||
            (selectedCategory === "jalli" && productCategory === "jally") ||
            (selectedCategory === "jally" && productCategory === "jalli");

        const searchableText = [
            product.name,
            product.category,
            product.description,
            product.material,
            product.dimensions
        ].map(normalizeText).join(" ");

        const matchesSearch = searchableText.includes(searchText);

        return matchesCategory && matchesSearch;
    });

    displayProducts(filteredProducts);
}


// ==============================================
// 8. PRODUCT DETAILS MODAL
// ==============================================

const productModal = document.getElementById("productModal");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");


function openProductDetails(productId) {
    const product = products.find(item => String(item.id) === String(productId));

    if (!product || !productModal || !modalBody) return;

    const entry = product.entry || {};

    const details = Array.isArray(product.details)
        ? product.details
        : [];

    const specifications = [
        ["Category", product.category],
        ["Company / Brand", product.company || entry.company],
        ["Variant / Size", product.dimensions || entry.size || entry.height || entry.capacity],
        ["Price", product.price || entry.price ? "₹" + (product.price || entry.price) : "Price on enquiry"],
        ["Material / Type", product.material || entry.type],
        ["Grade", entry.grade],
        ["Height", entry.height],
        ["Panel Size", entry.panelSize],
        ["Design", entry.design],
        ["Thickness", entry.thickness],
        ["Colour", entry.colour],
        ["Capacity", entry.capacity],
        ["Bag Size", entry.bagSize],
        ["Unit", entry.unit]
    ].filter(item => item[1] !== undefined && item[1] !== null && item[1] !== "");

    const image = escapeHTML(getProductImage(product));

    modalBody.innerHTML = `
        <img
            src="${image}"
            alt="${escapeHTML(product.name || "Product")}"
            width="600"
            height="400"
            onerror="this.style.display='none'"
        >

        <h2>${escapeHTML(product.name || "Product")}</h2>

        <p>${escapeHTML(product.description || "")}</p>

        <div class="specifications">
            <h3>Product Specifications</h3>

            <ul>
                ${specifications.map(item => `
                    <li>
                        <strong>${escapeHTML(item[0])}:</strong>
                        ${escapeHTML(item[1])}
                    </li>
                `).join("")}
            </ul>
        </div>

        ${details.length ? `
            <div class="specifications">
                <h3>Additional Information</h3>

                <ul>
                    ${details.map(detail => `
                        <li>${escapeHTML(detail)}</li>
                    `).join("")}
                </ul>
            </div>
        ` : ""}

        <button class="details-button" id="productEnquiryButton" type="button">
            Enquire About This Product
        </button>
    `;

    const enquiryButton = document.getElementById("productEnquiryButton");

    if (enquiryButton) {
        enquiryButton.addEventListener("click", () => {
            enquireProductDetails(product.id);
        });
    }

    productModal.classList.add("active");
    document.body.style.overflow = "hidden";
}


// ==============================================
// 9. PRODUCT WHATSAPP ENQUIRY
// ==============================================

function enquireProductDetails(productId) {
    const product = products.find(item => String(item.id) === String(productId));

    if (!product) return;

    const entry = product.entry || {};

    const company = product.company || entry.company || "Not specified";
    const size = product.dimensions || entry.size || entry.height || entry.capacity || "Not specified";
    const price = product.price || entry.price || "Price on enquiry";

    const message =
        `Hello Jai Anjaneya Hollow Block,\n\n` +
        `I am interested in this product:\n` +
        `Product: ${product.name || "Product"}\n` +
        `Category: ${product.category || "Not specified"}\n` +
        `Company / Brand: ${company}\n` +
        `Variant / Size: ${size}\n` +
        `Price: ${price === "Price on enquiry" ? price : "₹" + price}\n\n` +
        `Please share more details.`;

    const url = `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank", "noopener");
}


function enquireProduct(productName) {
    const message =
        `Hello Jai Anjaneya Hollow Block, I am interested in ${productName}. Please share product details.`;

    const url = `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank", "noopener");
}


// ==============================================
// 10. CLOSE PRODUCT MODAL
// ==============================================

function closeModal() {
    if (!productModal) return;

    productModal.classList.remove("active");
    document.body.style.overflow = "";
}


if (modalClose) {
    modalClose.addEventListener("click", closeModal);
}


if (productModal) {
    productModal.addEventListener("click", function (event) {
        if (event.target === productModal) {
            closeModal();
        }
    });
}


document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeModal();
    }
});


// ==============================================
// 11. COMPOUND WALL GALLERY
// ==============================================

const designGallery = document.getElementById("designGallery");


function displayWallDesigns() {
    if (!designGallery) return;

    designGallery.innerHTML = "";

    if (!Array.isArray(wallDesigns) || wallDesigns.length === 0) {
        designGallery.innerHTML = `
            <div class="no-products">
                <h3>No compound wall designs available</h3>
            </div>
        `;

        return;
    }

    wallDesigns.forEach((design, index) => {
        const card = document.createElement("div");
        card.className = "gallery-card";

        const image = escapeHTML(getDesignImage(design));
        const name = escapeHTML(design.name || design.designName || "Compound Wall Design");

        card.innerHTML = `
            <img
                src="${image}"
                alt="${name}"
                loading="lazy"
                width="600"
                height="400"
                onerror="this.style.display='none'"
            >

            <h3>${name}</h3>

            <button type="button" class="design-enquiry-button">
                Enquire About Design
            </button>
        `;

        card.querySelector(".design-enquiry-button").addEventListener("click", () => {
            enquireDesign(index);
        });

        designGallery.appendChild(card);
    });
}


// ==============================================
// 12. COMPOUND WALL DESIGN ENQUIRY
// ==============================================

function enquireDesign(index) {
    const design = wallDesigns[index];

    if (!design) return;

    const designName = design.name || design.designName || "Compound Wall Design";

    const message =
        `Hello Jai Anjaneya Hollow Block, I am interested in the ${designName}. Please share details.`;

    const url = `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank", "noopener");
}


// ==============================================
// 13. WHATSAPP CONTACT BUTTONS
// ==============================================

const whatsappButton = document.getElementById("whatsappButton");
const floatingWhatsapp = document.getElementById("floatingWhatsapp");

const generalMessage =
    "Hello Jai Anjaneya Hollow Block, I would like to enquire about your products.";

const whatsappURL =
    `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(generalMessage)}`;

if (whatsappButton) {
    whatsappButton.href = whatsappURL;
    whatsappButton.target = "_blank";
    whatsappButton.rel = "noopener";
}

if (floatingWhatsapp) {
    floatingWhatsapp.href = whatsappURL;
    floatingWhatsapp.target = "_blank";
    floatingWhatsapp.rel = "noopener";
}


// ==============================================
// 14. MOBILE NAVIGATION
// ==============================================

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function () {
        navMenu.classList.toggle("show");
    });

    navMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", function () {
            navMenu.classList.remove("show");
        });
    });
}


// ==============================================
// 15. ADMIN LOGIN POPUP
// ==============================================

const adminModal = document.getElementById("adminModal");
const adminOpen = document.getElementById("adminOpen");
const adminClose = document.getElementById("adminClose");

if (adminOpen && adminModal) {
    adminOpen.addEventListener("click", function () {
        adminModal.style.display = "flex";
    });
}

if (adminClose && adminModal) {
    adminClose.addEventListener("click", function () {
        adminModal.style.display = "none";
    });
}

if (adminModal) {
    adminModal.addEventListener("click", function (event) {
        if (event.target === adminModal) {
            adminModal.style.display = "none";
        }
    });
}


// ==============================================
// 16. FIREBASE PRODUCTS CONNECTION
// Called by customer-products.js
// ==============================================

window.setFirebaseProducts = function (firebaseProducts) {
    if (!Array.isArray(firebaseProducts)) {
        console.error("Invalid Firebase product data.");
        return;
    }

    // Only use products returned by the Firebase loader.
    products = firebaseProducts;

    console.log("Firebase customer products received:", products.length);

    filterProducts();
};


// ==============================================
// 17. FIREBASE COMPOUND WALL DESIGNS CONNECTION
// Called by customer-products.js
// ==============================================

window.setFirebaseCompoundDesigns = function (firebaseDesigns) {
    if (!Array.isArray(firebaseDesigns)) {
        console.error("Invalid Firebase compound wall design data.");
        return;
    }

    const validDesigns = firebaseDesigns
        .map((design, index) => ({
            ...design,
            id: design.id || `firebase-wall-${index}`,
            name: design.name || design.designName || "Compound Wall Design",
            image: getDesignImage(design)
        }))
        .filter(design => design.image);

    wallDesigns = validDesigns;

    console.log("Firebase compound wall designs received:", wallDesigns.length);

    displayWallDesigns();
};


// ==============================================
// 18. MAKE FUNCTIONS AVAILABLE TO HTML
// ==============================================

window.openProductDetails = openProductDetails;
window.enquireProduct = enquireProduct;
window.enquireProductDetails = enquireProductDetails;
window.enquireDesign = enquireDesign;
window.closeModal = closeModal;


// ==============================================
// 19. INITIALIZE WEBSITE
// ==============================================

// Show default products and designs first.
// Firebase data will replace these when it loads.

displayProducts(products);
displayWallDesigns();

console.log("Jai Anjaneya Hollow Block website loaded successfully!");


// ==============================================
// END OF JAI.JS
// ==============================================
