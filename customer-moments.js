
import { db } from "./firebase-config.js";

import {
    collection,
    query,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// ======================================
// CUSTOMER MOMENTS
// ======================================

const momentsGrid = document.getElementById("customerMomentsGrid");


// ======================================
// IMAGE FULL VIEW
// ======================================

function openMomentViewer(imageUrl, imageTitle) {

    const lightbox = document.createElement("div");

    lightbox.className = "customer-moments-lightbox";

    const image = document.createElement("img");

    image.src = imageUrl;
    image.alt = imageTitle;

    const closeButton = document.createElement("button");

    closeButton.className = "customer-moments-close";
    closeButton.innerHTML = "&times;";
    closeButton.setAttribute("aria-label", "Close image");

    lightbox.appendChild(closeButton);
    lightbox.appendChild(image);

    document.body.appendChild(lightbox);

    closeButton.addEventListener("click", () => {
        lightbox.remove();
    });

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


// ======================================
// LOAD PUBLISHED MOMENTS
// ======================================

function loadCustomerMoments() {

    if (!momentsGrid) {
        console.error("customerMomentsGrid not found in jai.html");
        return;
    }

    const momentsQuery = query(
        collection(db, "moments"),
        where("published", "==", true)
    );

    onSnapshot(
        momentsQuery,

        (snapshot) => {

            momentsGrid.innerHTML = "";

            if (snapshot.empty) {

                momentsGrid.innerHTML =
                    "<p>No moments available yet.</p>";

                return;
            }

            const moments = [];

            snapshot.forEach((documentSnapshot) => {

                moments.push({
                    id: documentSnapshot.id,
                    ...documentSnapshot.data()
                });

            });

            // Latest moments first
            moments.sort((a, b) => {
                return (b.createdAt?.seconds || 0) -
                       (a.createdAt?.seconds || 0);
            });


            moments.forEach((moment) => {

                const card = document.createElement("article");

                card.className = "customer-moment-card";


                const mediaBox = document.createElement("div");

                mediaBox.className = "customer-moment-media";


                if (moment.mediaType === "video") {

                    const video = document.createElement("video");

                    video.src = moment.mediaUrl;
                    video.controls = true;
                    video.preload = "metadata";
                    video.playsInline = true;

                    mediaBox.appendChild(video);

                } else {

                    const image = document.createElement("img");

                    image.src = moment.mediaUrl;
                    image.alt = moment.title || "Jai Anjaneya Moment";
                    image.className = "customer-moment-thumbnail";

                    image.addEventListener("click", () => {

                        openMomentViewer(
                            moment.mediaUrl,
                            moment.title || "Jai Anjaneya Moment"
                        );

                    });

                    mediaBox.appendChild(image);

                }


                const info = document.createElement("div");

                info.className = "customer-moment-info";


                const title = document.createElement("h3");

                title.textContent = moment.title || "Jai Anjaneya Moment";


                const description = document.createElement("p");

                description.textContent = moment.description || "";


                info.appendChild(title);
                info.appendChild(description);

                card.appendChild(mediaBox);
                card.appendChild(info);

                momentsGrid.appendChild(card);

            });

        },

        (error) => {

            console.error("Customer moments error:", error);

            momentsGrid.innerHTML =
                "<p>Unable to load moments. Please try again later.</p>";

        }
    );
}


// ======================================
// START
// ======================================

loadCustomerMoments();
