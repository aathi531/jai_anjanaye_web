
 // ======================================
 // CUSTOMER WEBSITE - FIREBASE PRODUCTS
 // + COMPOUND DESIGNS
 // ======================================

import { db } from "./firebase-config.js";

import {
    collection,
    onSnapshot,
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// ======================================
// 1. LOAD CUSTOMER PRODUCTS IN REAL-TIME
// ======================================

function loadCustomerProducts() {

    console.log("Connecting to Firebase real-time products...");

    onSnapshot(
        collection(db, "products"),

        (snapshot) => {

            const customerProducts = [];

            snapshot.forEach((document) => {

                const product = document.data();

                // Published products only
                if (product.published !== true) {
                    return;
                }

                // Admin saves entries/variants inside product
                const entries = product.entries || product.variants || [];

                entries.forEach((entry, index) => {

                    const specifications = [];

                    if (entry.company) specifications.push("Company: " + entry.company);
                    if (entry.size) specifications.push("Size: " + entry.size);
                    if (entry.grade) specifications.push("Grade: " + entry.grade);
                    if (entry.type) specifications.push("Type: " + entry.type);
                    if (entry.height) specifications.push("Height: " + entry.height);
                    if (entry.panelSize) specifications.push("Panel Size: " + entry.panelSize);
                    if (entry.design) specifications.push("Design: " + entry.design);
                    if (entry.thickness) specifications.push("Thickness: " + entry.thickness);
                    if (entry.colour) specifications.push("Colour: " + entry.colour);
                    if (entry.capacity) specifications.push("Capacity: " + entry.capacity);
                    if (entry.bagSize) specifications.push("Bag Size: " + entry.bagSize);
                    if (entry.unit) specifications.push("Unit: " + entry.unit);

                    customerProducts.push({

                        id: document.id + "-" + index,

                        name: product.name,

                        category: product.category,

image:
    entry.imageUrl ||
    entry.photoUrl ||
    entry.image ||
    entry.photo ||
    product.imageUrl ||
    product.photoUrl ||
    "",
                        description: product.description || "",

                        dimensions:
                            entry.size ||
                            entry.height ||
                            entry.capacity ||
                            "See product details",

                        material:
                            entry.company ||
                            entry.type ||
                            "Not specified",

                        price: entry.price || 0,

                        details: specifications,

                        company: entry.company || "",

                        entry: entry

                    });

                });

            });

            // Send updated Firebase products to jai.js
            if (typeof window.setFirebaseProducts === "function") {

                window.setFirebaseProducts(customerProducts);

                console.log(
                    "Firebase products updated:",
                    customerProducts.length
                );

            } else {

                console.error(
                    "setFirebaseProducts function not found in jai.js"
                );

            }

        },

        (error) => {

            console.error(
                "Firebase real-time products loading error:",
                error
            );

        }
    );

}


// ======================================
// 2. LOAD PUBLISHED COMPOUND DESIGNS
// ======================================

async function loadCustomerCompoundDesigns() {

    console.log("Loading published compound designs...");

    try {

        const designsQuery = query(
            collection(db, "compoundDesigns"),
            where("published", "==", true)
        );

        const snapshot = await getDocs(designsQuery);

        const customerDesigns = [];

        snapshot.forEach((document) => {

            customerDesigns.push({

                id: document.id,

                ...document.data()

            });

        });

        // Send designs to jai.js
        if (typeof window.setFirebaseCompoundDesigns === "function") {

            window.setFirebaseCompoundDesigns(customerDesigns);

            console.log(
                "Published compound designs loaded:",
                customerDesigns.length
            );

        } else {

            console.error(
                "setFirebaseCompoundDesigns function not found in jai.js"
            );

        }

    } catch (error) {

        console.error(
            "Firebase compound designs loading error:",
            error
        );

    }

}


// ======================================
// 3. START FIREBASE CONNECTIONS
// ======================================

loadCustomerProducts();

loadCustomerCompoundDesigns();


// ======================================
// END OF CUSTOMER-PRODUCTS.JS
// ======================================
