import { db } from "./firebase-config.js";

import {
    collection,
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Dashboard 3D model count
const countElement = document.getElementById(
    "dashboard3DModelCount"
);

async function load3DModelCount() {

    if (!countElement) return;

    try {

        const modelsQuery = query(
            collection(db, "threeDModels"),
            where("published", "==", true)
        );

        const snapshot = await getDocs(modelsQuery);

        countElement.textContent = snapshot.size;

        console.log(
            "Dashboard published 3D models:",
            snapshot.size
        );

    } catch (error) {

        console.error("3D count loading error:", error);

        countElement.textContent = "Error";

    }
}

load3DModelCount();