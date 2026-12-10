
/* ==========================================
   JAI ANJANEYA
   CUSTOMER EXPERIENCE
   FIREBASE CUSTOMER WEBSITE
========================================== */

import { db } from "./firebase-config.js";

import {
    collection,
    query,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


const experienceGrid = document.getElementById(
    "customerExperienceGrid"
);


/* ==========================================
   ESCAPE HTML
========================================== */

function escapeHTML(value = "") {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}


/* ==========================================
   SAFE MEDIA URL
========================================== */

function safeURL(value) {

    if (typeof value !== "string") return "";

    try {

        const url = new URL(value);

        if (url.protocol === "https:") {
            return url.href;
        }

        return "";

    } catch {

        return "";

    }

}


/* ==========================================
   CATEGORY NAME
========================================== */

function getCategoryName(category) {

    const names = {

        customer: "Customer Experience",

        project: "Completed Projects",

        manufacturing: "Manufacturing Unit",

        company: "Company Events & Moments"

    };

    return names[category] || "Customer Experience";

}


/* ==========================================
   CUSTOMER RATING
========================================== */

function createRating(rating) {

    const value = Math.max(
        0,
        Math.min(5, Number(rating) || 0)
    );

    return `
        <div class="experience-rating">

            <span>${"★".repeat(value)}</span>

            <small>${value}/5</small>

        </div>
    `;

}


/* ==========================================
   FEEDBACK CARD
========================================== */

function createFeedbackCard(item) {

    const name = escapeHTML(
        item.customerName || "Our Customer"
    );

    const title = escapeHTML(
        item.title || "Customer Feedback"
    );

    const description = escapeHTML(
        item.description || ""
    );

    const category = escapeHTML(
        getCategoryName(item.category)
    );

    const photoURL = safeURL(item.customerPhotoUrl);

    let photoHTML = "";

    if (photoURL) {

       photoHTML = `
    <img
        src="${escapeHTML(photoURL)}"
        alt="${name}"
        width="78"
        height="78"
        loading="lazy">
`;

    } else {

        photoHTML = `
            <div class="experience-avatar">
                ${escapeHTML(name.charAt(0).toUpperCase())}
            </div>
        `;

    }

    return `

        <article class="testimonial-card experience-card">

            <div class="experience-customer-photo">

                ${photoHTML}

            </div>

            <span class="experience-category">
                ${category}
            </span>

            <h3>${title}</h3>

            <h4 class="experience-customer-name">
                ${name}
            </h4>

            ${createRating(item.rating)}

            <p class="experience-description">
                ${description}
            </p>

        </article>

    `;

}


/* ==========================================
   MEDIA CARD
========================================== */

function createMediaCard(item) {

    const title = escapeHTML(
        item.title || "Customer Experience"
    );

    const name = escapeHTML(
        item.customerName || "Jai Anjaneya"
    );

    const description = escapeHTML(
        item.description || ""
    );

    const category = escapeHTML(
        getCategoryName(item.category)
    );

    const mediaURL = safeURL(item.mediaUrl);

    if (!mediaURL) return "";

    let mediaHTML = "";

    if (item.mediaType === "video") {

        mediaHTML = `
            <video
                src="${escapeHTML(mediaURL)}"
                controls
                preload="metadata"
                playsinline>
                Your browser does not support video.
            </video>
        `;

    } else {

       mediaHTML = `
    <img
        src="${escapeHTML(mediaURL)}"
        alt="${title}"
        width="600"
        height="400"
        loading="lazy">
`;

    }

    return `

        <article class="testimonial-card experience-card">

            <div class="experience-media">

                ${mediaHTML}

            </div>

            <span class="experience-category">
                ${category}
            </span>

            <h3>${title}</h3>

            <h4 class="experience-customer-name">
                ${name}
            </h4>

            <p class="experience-description">
                ${description}
            </p>

        </article>

    `;

}


/* ==========================================
   DISPLAY ALL CONTENT
========================================== */

function displayExperiences(items) {

    if (!experienceGrid) return;

    if (items.length === 0) {

        experienceGrid.innerHTML = `

            <div class="experience-empty">

                <h3>Customer Experiences Coming Soon</h3>

                <p>
                    Our customer feedback, photos and videos
                    will be updated soon.
                </p>

            </div>

        `;

        return;

    }

    experienceGrid.innerHTML = items.map(item => {

        if (item.contentType === "feedback") {

            return createFeedbackCard(item);

        }

        if (item.contentType === "media") {

            return createMediaCard(item);

        }

        return "";

    }).join("");

}


/* ==========================================
   LOAD PUBLISHED FIREBASE CONTENT
========================================== */

function loadCustomerExperiences() {

    if (!experienceGrid) {

        console.error(
            "customerExperienceGrid element not found"
        );

        return;

    }

    const experienceQuery = query(

        collection(db, "customerTestimonials"),

        where("published", "==", true)

    );


    onSnapshot(

        experienceQuery,

        snapshot => {

            const items = snapshot.docs.map(doc => ({

                id: doc.id,

                ...doc.data()

            }));


            // Latest content first

            items.sort((a, b) => {

                const timeA = a.createdAt?.seconds || 0;

                const timeB = b.createdAt?.seconds || 0;

                return timeB - timeA;

            });


            console.log(
                "Customer Experiences Loaded:",
                items.length
            );


            displayExperiences(items);

        },


        error => {

            console.error(
                "Customer Experience Firebase Error:",
                error
            );

            experienceGrid.innerHTML = `

                <div class="experience-empty">

                    <h3>Unable to load customer experiences</h3>

                    <p>
                        Please check Firebase connection and permissions.
                    </p>

                </div>

            `;

        }

    );

}


/* ==========================================
   START
========================================== */

loadCustomerExperiences();
