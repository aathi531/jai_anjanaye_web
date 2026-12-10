
import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ======================================
// OWNER CONFIGURATION
// ======================================

const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";

// CLOUDINARY CONFIGURATION
const CLOUDINARY_CLOUD_NAME = "grdlayo0";
const CLOUDINARY_UPLOAD_PRESET = "jai_anjaneya_upload";

// ======================================
// HTML ELEMENTS
// ======================================

const productForm = document.getElementById("productForm");
const productName = document.getElementById("productName");
const productCategory = document.getElementById("productCategory");
const productDescription = document.getElementById("productDescription");
const productPublished = document.getElementById("productPublished");

const categoryFields = document.getElementById("categoryFields");
const entriesContainer = document.getElementById("entriesContainer");
const addEntryBtn = document.getElementById("addEntryBtn");

const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const statusMessage = document.getElementById("statusMessage");
const productTableBody = document.getElementById("productTableBody");
const loadingMessage = document.getElementById("loadingMessage");
const logoutBtn = document.getElementById("logoutBtn");

let editingProductId = null;

// ======================================
// CATEGORY OPTIONS
// ======================================

const categoryOptions = {

    "Hollow Blocks": [
        { key: "size", label: "Block Size", placeholder: "Example: 6 x 8 x 12 inches" },
        { key: "type", label: "Block Type", placeholder: "Example: Solid / Hollow" }
    ],

    "Compound Walls": [
        { key: "height", label: "Wall Height", placeholder: "Example: 5 feet" },
        { key: "panelSize", label: "Panel Size", placeholder: "Example: 6 feet" },
        { key: "design", label: "Design", placeholder: "Example: Plain / Designer" }
    ],

    "Paver Blocks": [
        { key: "size", label: "Paver Size", placeholder: "Example: 200 x 100 mm" },
        { key: "thickness", label: "Thickness", placeholder: "Example: 60 mm / 80 mm" },
        { key: "colour", label: "Colour", placeholder: "Example: Red / Grey" },
        { key: "design", label: "Design", placeholder: "Example: Zigzag" }
    ],

    "jally": [
        { key: "size", label: "Jalli Size", placeholder: "Example: 20 mm / 40 mm" },
        { key: "type", label: "Jalli Type", placeholder: "Example: Blue Metal" },
        { key: "unit", label: "Selling Unit", placeholder: "Select Unit or Load" }
    ],

    "Sand": [
        { key: "type", label: "Sand Type", placeholder: "Example: M-Sand / P-Sand / River Sand" },
        { key: "grade", label: "Grade", placeholder: "Enter grade if applicable" },
        { key: "unit", label: "Selling Unit", placeholder: "Select Unit or Load" }
    ],

    "Steel": [
        { key: "size", label: "Steel Size", placeholder: "Example: 8 mm / 10 mm / 12 mm" },
        { key: "grade", label: "Steel Grade", placeholder: "Example: Fe 500 / Fe 550" }
    ],

    "Cement": [
        { key: "grade", label: "Cement Grade", placeholder: "Example: 43 Grade / 53 Grade" },
        { key: "bagSize", label: "Bag Size", placeholder: "Example: 50 kg" }
    ],

    "Septic Tanks": [
        { key: "capacity", label: "Tank Capacity", placeholder: "Example: 1000 / 1500 litres" },
        { key: "type", label: "Tank Type", placeholder: "Example: Single Chamber / Double Chamber" }
    ]
};

// ======================================
// COMMON HELPERS
// ======================================

function isUnitLoadCategory(category) {
    return category === "jally" || category === "Sand";
}

function showMessage(message, type = "error") {
    statusMessage.textContent = message;
    statusMessage.style.color = type === "success" ? "green" : "red";
}

function createInput(labelText, placeholder, value = "") {
    const wrapper = document.createElement("div");
    wrapper.className = "field";

    const label = document.createElement("label");
    label.textContent = labelText;

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = placeholder;
    input.value = value;

    wrapper.append(label, input);

    return { wrapper, input };
}

// ======================================
// CLOUDINARY IMAGE UPLOAD
// ======================================

async function uploadProductImage(file) {

    if (!file) return "";

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        throw new Error("Please select a JPG, PNG or WEBP image.");
    }

    if (file.size > 10 * 1024 * 1024) {
        throw new Error("Image size must be less than 10 MB.");
    }

    const uploadURL =
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const response = await fetch(uploadURL, {
        method: "POST",
        body: formData
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.error?.message || "Cloudinary image upload failed."
        );
    }

    if (!result.secure_url) {
        throw new Error("Cloudinary did not return an image URL.");
    }

    return result.secure_url;
}

// ======================================
// VALIDATE CLOUDINARY URL
// ======================================

function validateImageURL(value) {

    if (!value) return "";

    try {
        const url = new URL(value);

        if (
            url.protocol !== "https:" ||
            url.hostname !== "res.cloudinary.com"
        ) {
            throw new Error();
        }

        return url.href;

    } catch {
        throw new Error(
            "Please enter a valid HTTPS Cloudinary image URL."
        );
    }
}

// ======================================
// CATEGORY DETAILS
// ======================================

function showCategoryFields() {

    const category = productCategory.value;

    categoryFields.innerHTML = "";

    if (!category) {
        categoryFields.textContent =
            "Select a category to see its fields.";
        return;
    }

    const message = document.createElement("p");

    message.textContent =
        `You selected ${category}. Add the required details in each product entry below.`;

    categoryFields.appendChild(message);
}

// ======================================
// ENTRY TITLE
// ======================================

function getEntryTitle(category, values) {

    if (category === "Hollow Blocks") return values.size || "New Block Size";
    if (category === "Compound Walls") return values.height || "New Wall Height";
    if (category === "Paver Blocks") return values.size || "New Paver Size";
    if (category === "jally") return values.size || "New Jalli Size";
    if (category === "Sand") return values.type || "New Sand Type";
    if (category === "Steel") return values.size || "New Steel Size";
    if (category === "Cement") return values.grade || "New Cement Grade";
    if (category === "Septic Tanks") return values.capacity || "New Tank Capacity";

    return "Product Variant";
}

// ======================================
// ADD PRODUCT ENTRY
// ======================================

function addEntry(data = {}) {

    const category = productCategory.value;

    if (!category) {
        showMessage("Please select a category first.");
        return;
    }

    const card = document.createElement("div");
    card.className = "entry-card";

    const heading = document.createElement("h3");
    heading.textContent = getEntryTitle(category, data);
    card.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "form-grid";

    const entry = {};

    // COMPANY

    const companyField = createInput(
        "Company / Brand",
        "Enter company name",
        data.company || ""
    );

    entry.company = companyField.input;
    grid.appendChild(companyField.wrapper);

    // CATEGORY FIELDS

    const fields = categoryOptions[category] || [];

    fields.forEach(field => {

        let item;

        if (field.key === "unit" && isUnitLoadCategory(category)) {

            const wrapper = document.createElement("div");
            wrapper.className = "field";

            const label = document.createElement("label");
            label.textContent = "Selling Unit";

            const select = document.createElement("select");
            select.required = true;

            const options = [
                ["", "Select Unit or Load"],
                ["Unit", "Unit"],
                ["Load", "Load"]
            ];

            options.forEach(([value, text]) => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = text;
                select.appendChild(option);
            });

            select.value = data.unit || "";

            wrapper.append(label, select);
            item = { wrapper, input: select };

        } else {

            item = createInput(
                field.label,
                field.placeholder,
                data[field.key] || ""
            );
        }

        entry[field.key] = item.input;
        grid.appendChild(item.wrapper);

        item.input.addEventListener("input", () => {
            const values = {};

            Object.keys(entry).forEach(key => {
                values[key] = entry[key].value;
            });

            heading.textContent = getEntryTitle(category, values);
        });
    });

    // PRICE

    const priceWrapper = document.createElement("div");
    priceWrapper.className = "field";

    const priceLabel = document.createElement("label");

    const priceInput = document.createElement("input");
    priceInput.type = "number";
    priceInput.min = "0";
    priceInput.step = "0.01";
    priceInput.placeholder = "Enter price";
    priceInput.value = data.price ?? "";
    priceInput.required = true;

    function updatePriceLabel() {
        if (isUnitLoadCategory(category)) {
            const unit = entry.unit?.value || "";
            priceLabel.textContent = unit
                ? `Price (₹) per ${unit}`
                : "Price (₹)";
        } else {
            priceLabel.textContent = "Price (₹)";
        }
    }

    if (entry.unit) {
        entry.unit.addEventListener("change", updatePriceLabel);
    }

    updatePriceLabel();

    priceWrapper.append(priceLabel, priceInput);
    entry.price = priceInput;
    grid.appendChild(priceWrapper);

    // STOCK

    const stockWrapper = document.createElement("div");
    stockWrapper.className = "field";

    const stockLabel = document.createElement("label");
    stockLabel.textContent = isUnitLoadCategory(category)
        ? "Stock Quantity (Selected Selling Unit)"
        : "Stock Quantity";

    const stockInput = document.createElement("input");
    stockInput.type = "number";
    stockInput.min = "0";
    stockInput.step = "1";
    stockInput.placeholder = "Enter available stock";
    stockInput.value = data.stock ?? 0;
    stockInput.required = true;

    stockWrapper.append(stockLabel, stockInput);
    entry.stock = stockInput;
    grid.appendChild(stockWrapper);

    // ======================================
    // IMAGE URL + COMPUTER UPLOAD
    // ======================================

    const imageWrapper = document.createElement("div");
    imageWrapper.className = "field full";

    const imageLabel = document.createElement("label");
    imageLabel.textContent = "Product Image – Cloudinary URL";

    const imageInput = document.createElement("input");
    imageInput.type = "url";
    imageInput.placeholder = "Paste Cloudinary image URL";
    imageInput.value = data.imageUrl || "";

    const uploadLabel = document.createElement("label");
    uploadLabel.textContent = "OR select image from your computer";
    uploadLabel.style.marginTop = "14px";

    const imageFileInput = document.createElement("input");
    imageFileInput.type = "file";
    imageFileInput.accept = "image/jpeg,image/png,image/webp";

    const helpText = document.createElement("small");
    helpText.textContent = "JPG, PNG or WEBP. Maximum 10 MB.";

    const preview = document.createElement("div");
    preview.style.marginTop = "12px";

    const previewImage = document.createElement("img");
    previewImage.alt = "Product image preview";
    previewImage.style.width = "150px";
    previewImage.style.height = "110px";
    previewImage.style.objectFit = "cover";
    previewImage.style.borderRadius = "8px";
    previewImage.style.border = "1px solid #ddd";
    previewImage.style.display = "none";

    preview.appendChild(previewImage);

    let temporaryImageURL = null;

    function showPreview(url) {
        previewImage.src = url;
        previewImage.style.display = "block";
    }

    function clearPreview() {
        previewImage.removeAttribute("src");
        previewImage.style.display = "none";
    }

    // Existing saved image preview

    if (data.imageUrl) {
        showPreview(data.imageUrl);
    }

    // Computer image selected

    imageFileInput.addEventListener("change", () => {

        const file = imageFileInput.files[0];

        if (!file) return;

        if (temporaryImageURL) {
            URL.revokeObjectURL(temporaryImageURL);
        }

        temporaryImageURL = URL.createObjectURL(file);
        imageInput.value = "";

        showPreview(temporaryImageURL);
    });

    // URL entered manually

    imageInput.addEventListener("input", () => {

        if (imageInput.value.trim()) {

            imageFileInput.value = "";

            if (temporaryImageURL) {
                URL.revokeObjectURL(temporaryImageURL);
                temporaryImageURL = null;
            }

            showPreview(imageInput.value.trim());

        } else if (!imageFileInput.files.length) {

            clearPreview();
        }
    });

    imageWrapper.append(
        imageLabel,
        imageInput,
        uploadLabel,
        imageFileInput,
        helpText,
        preview
    );
    console.log("IMAGE UPLOAD INPUT:", imageFileInput);
console.log("IMAGE UPLOAD WRAPPER:", imageWrapper);

    entry.imageUrl = imageInput;
    entry.imageFile = imageFileInput;

    grid.appendChild(imageWrapper);

    // REMOVE ENTRY

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "danger";
    removeBtn.textContent = "Remove Entry";

    removeBtn.addEventListener("click", () => {
        if (temporaryImageURL) {
            URL.revokeObjectURL(temporaryImageURL);
        }

        card.remove();
        updateEntryNumbers();
    });

    card.appendChild(grid);
    card.appendChild(removeBtn);

    entriesContainer.appendChild(card);

    card.entryInputs = entry;

    card.updateHeading = () => {
        const values = {};

        Object.keys(entry).forEach(key => {
            if (key !== "imageFile") {
                values[key] = entry[key].value;
            }
        });

        heading.textContent = getEntryTitle(category, values);
    };

    updateEntryNumbers();
}

// ======================================
// UPDATE ENTRY HEADINGS
// ======================================

function updateEntryNumbers() {
    [...entriesContainer.children].forEach(card => {
        if (card.updateHeading) card.updateHeading();
    });
}

// ======================================
// GET ENTRIES + UPLOAD IMAGES
// ======================================

async function getEntries() {

    const entries = [];

    const cards = [...entriesContainer.children];

    for (let index = 0; index < cards.length; index++) {

        const inputs = cards[index].entryInputs;
        const category = productCategory.value;

        let imageUrl = inputs.imageUrl.value.trim();

        const selectedFile = inputs.imageFile.files[0];

        // Computer file takes priority when selected

        if (selectedFile) {

            saveBtn.textContent =
                `Uploading image ${index + 1}/${cards.length}...`;

            imageUrl = await uploadProductImage(selectedFile);

        } else if (imageUrl) {

            imageUrl = validateImageURL(imageUrl);
        }

        const item = {
            company: inputs.company.value.trim(),
            price: Number(inputs.price.value),
            stock: Number(inputs.stock.value),
            imageUrl
        };

        (categoryOptions[category] || []).forEach(field => {
            item[field.key] = inputs[field.key].value.trim();
        });

        entries.push(item);
    }

    return entries;
}

// ======================================
// VALIDATE AND PREPARE PRODUCT
// ======================================

async function getProductData() {

    const name = productName.value.trim();
    const category = productCategory.value;
    const description = productDescription.value.trim();

    if (!name || !category || !description) {
        throw new Error("Please fill all product details.");
    }

    if (entriesContainer.children.length === 0) {
        throw new Error("Please add at least one product entry.");
    }

    const entries = await getEntries();

    for (const entry of entries) {

        if (
            isUnitLoadCategory(category) &&
            !["Unit", "Load"].includes(entry.unit)
        ) {
            throw new Error(
                "Please select Unit or Load for every entry."
            );
        }

        if (!Number.isFinite(entry.price) || entry.price <= 0) {
            throw new Error("Enter a valid price for every entry.");
        }

        if (!Number.isInteger(entry.stock) || entry.stock < 0) {
            throw new Error("Enter a valid stock quantity for every entry.");
        }
    }

    return {
        name,
        category,
        entries,
        variants: entries,
        price: entries[0].price,
        description,
        published: productPublished.checked,
        updatedAt: serverTimestamp()
    };
}

// ======================================
// SAVE PRODUCT
// ======================================

productForm.addEventListener("submit", async event => {

    event.preventDefault();

    const wasEditing = Boolean(editingProductId);

    try {

        saveBtn.disabled = true;
        saveBtn.textContent = "Preparing product...";

        const productData = await getProductData();

        saveBtn.textContent = "Saving product...";

        if (editingProductId) {

            await updateDoc(
                doc(db, "products", editingProductId),
                productData
            );

            showMessage("Product updated successfully!", "success");

        } else {

            productData.createdAt = serverTimestamp();

            await addDoc(
                collection(db, "products"),
                productData
            );

            showMessage("Product added successfully!", "success");
        }

        resetForm();
        await loadProducts();

    } catch (error) {

        console.error(error);

        showMessage(error.message || "Something went wrong.", "error");

    } finally {

        saveBtn.disabled = false;
        saveBtn.textContent = "Save Product";
    }
});

// ======================================
// LOAD ALL PRODUCTS
// ======================================

async function loadProducts() {

    loadingMessage.textContent = "Loading products...";
    productTableBody.innerHTML = "";

    try {

        const snapshot = await getDocs(collection(db, "products"));

        if (snapshot.empty) {
            loadingMessage.textContent = "No products added yet.";
            return;
        }

        loadingMessage.textContent = "";

        const products = snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));

        products.sort((a, b) => {
            const dateA = a.createdAt?.seconds || 0;
            const dateB = b.createdAt?.seconds || 0;
            return dateB - dateA;
        });

        products.forEach(product => {

            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = product.name || "";

            const categoryCell = document.createElement("td");
            categoryCell.textContent = product.category || "";

            const entriesCell = document.createElement("td");

            const count =
                product.entries?.length ||
                product.variants?.length ||
                1;

            entriesCell.textContent = `${count} entries`;

            const statusCell = document.createElement("td");
            statusCell.textContent =
                product.published ? "Published" : "Draft";

            const actionsCell = document.createElement("td");

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "secondary";
            editBtn.textContent = "Edit";

            editBtn.addEventListener("click", () => {
                editProduct(product.id);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "danger";
            deleteBtn.textContent = "Delete";
            deleteBtn.style.marginLeft = "6px";

            deleteBtn.addEventListener("click", () => {
                deleteProduct(product.id);
            });

            actionsCell.append(editBtn, deleteBtn);

            row.append(
                nameCell,
                categoryCell,
                entriesCell,
                statusCell,
                actionsCell
            );

            productTableBody.appendChild(row);
        });

    } catch (error) {

        console.error(error);

        loadingMessage.textContent = "Unable to load products.";
    }
}

// ======================================
// EDIT PRODUCT
// ======================================

async function editProduct(id) {

    try {

        const productRef = doc(db, "products", id);
        const snapshot = await getDoc(productRef);

        if (!snapshot.exists()) {
            showMessage("Product not found.");
            return;
        }

        const product = snapshot.data();

        editingProductId = id;

        productName.value = product.name || "";
        productCategory.value = product.category || "";

        showCategoryFields();

        productDescription.value = product.description || "";
        productPublished.checked = product.published ?? false;

        entriesContainer.innerHTML = "";

        let entries = product.entries || product.variants || [];

        if (entries.length === 0) {
            entries = [{
                price: product.price || "",
                company: "",
                imageUrl: ""
            }];
        }

        entries.forEach(entry => addEntry(entry));

        saveBtn.textContent = "Update Product";
        cancelBtn.style.display = "inline-block";

        document.getElementById("formTitle").textContent =
            "Edit Product";

        showMessage("Product loaded for editing.", "success");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {

        console.error(error);

        showMessage("Unable to edit product.");
    }
}

// ======================================
// DELETE PRODUCT
// ======================================

async function deleteProduct(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {

        await deleteDoc(doc(db, "products", id));

        showMessage("Product deleted successfully!", "success");

        await loadProducts();

    } catch (error) {

        console.error(error);

        showMessage("Unable to delete product.");
    }
}

// ======================================
// RESET FORM
// ======================================

function resetForm() {

    productForm.reset();

    editingProductId = null;

    entriesContainer.innerHTML = "";

    showCategoryFields();

    addEntryBtn.disabled = !productCategory.value;

    saveBtn.textContent = "Save Product";
    cancelBtn.style.display = "none";

    document.getElementById("formTitle").textContent =
        "Add New Product";

    productPublished.checked = true;
}

// ======================================
// CATEGORY CHANGE
// ======================================

productCategory.addEventListener("change", () => {

    entriesContainer.innerHTML = "";

    showCategoryFields();

    addEntryBtn.disabled = !productCategory.value;

    if (productCategory.value) {
        addEntry();
    }
});

// ======================================
// ADD ENTRY BUTTON
// ======================================

addEntryBtn.addEventListener("click", () => {
    addEntry();
});

// ======================================
// CANCEL EDIT
// ======================================

cancelBtn.addEventListener("click", () => {

    resetForm();

    showMessage("Edit cancelled.", "success");
});

// ======================================
// LOGOUT
// ======================================

logoutBtn.addEventListener("click", async () => {

    await signOut(auth);

    window.location.href = "jai.html";
});

// ======================================
// CHECK LOGIN AND OWNER ACCESS
// ======================================

onAuthStateChanged(auth, async user => {

    if (!user) {
        window.location.href = "jai.html";
        return;
    }

    if (user.uid !== OWNER_UID) {
        document.body.innerHTML = "<h2>Access Denied</h2>";
        return;
    }

    showCategoryFields();

    addEntryBtn.disabled = true;

    await loadProducts();
});

// ======================================
// END OF PRODUCTS.JS
// ======================================
