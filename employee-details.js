
import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    addDoc,
    onSnapshot,
    deleteDoc,
    updateDoc,
    doc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// ======================================
// CONFIGURATION
// ======================================

const CLOUDINARY_CLOUD_NAME = "grdlayo0";
const CLOUDINARY_UPLOAD_PRESET = "jai_anjaneya_upload";

const OWNER_UID = "oZXCECe6ghc4ChoLEp5j8uW58bz2";

const COLLECTION_NAME = "employees";


// ======================================
// HTML ELEMENTS
// ======================================

const employeeForm = document.getElementById("employeeForm");

const employeePhoto = document.getElementById("employeePhoto");
const employeeName = document.getElementById("employeeName");
const employeeAge = document.getElementById("employeeAge");
const employeePhone = document.getElementById("employeePhone");
const employeeCompany = document.getElementById("employeeCompany");
const joiningDate = document.getElementById("joiningDate");
const employeeAddress = document.getElementById("employeeAddress");

const bonusContainer = document.getElementById("bonusContainer");
const addBonusBtn = document.getElementById("addBonusBtn");

const saveEmployeeBtn = document.getElementById("saveEmployeeBtn");

const employeeList = document.getElementById("employeeList");
const employeeSearch = document.getElementById("employeeSearch");

let currentUser = null;
let editingEmployeeId = null;
let employeeRecords = [];


// ======================================
// AUTHENTICATION
// ======================================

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

    loadEmployees();

});


// ======================================
// BONUS ROW MANAGEMENT
// ======================================

function createBonusRow(year = "", amount = "", date = "") {

    const row = document.createElement("div");

    row.className = "bonus-row";

    row.innerHTML = `
        <div class="form-group">
            <label>Bonus Year</label>
            <input type="number"
                   class="bonus-year"
                   min="2000"
                   max="2100"
                   placeholder="2025"
                   required>
        </div>

        <div class="form-group">
            <label>Bonus Amount (₹)</label>
            <input type="number"
                   class="bonus-amount"
                   min="0"
                   step="0.01"
                   placeholder="10000"
                   required>
        </div>

        <div class="form-group">
            <label>Bonus Date</label>
            <input type="date"
                   class="bonus-date"
                   required>
        </div>

        <button type="button" class="remove-bonus-btn">
            Remove
        </button>
    `;

    row.querySelector(".bonus-year").value = year;
    row.querySelector(".bonus-amount").value = amount;
    row.querySelector(".bonus-date").value = date;

    row.querySelector(".remove-bonus-btn")
        .addEventListener("click", () => {

            row.remove();
            updateBonusButtons();

        });

    bonusContainer.appendChild(row);

    updateBonusButtons();

}


function updateBonusButtons() {

    const rows = bonusContainer.querySelectorAll(".bonus-row");

    rows.forEach((row) => {

        row.querySelector(".remove-bonus-btn").disabled =
            rows.length === 1;

    });

}


addBonusBtn.addEventListener("click", () => {

    createBonusRow();

});


// ======================================
// GET BONUS HISTORY
// ======================================

function getBonusHistory() {

    const rows = bonusContainer.querySelectorAll(".bonus-row");

    const bonuses = [];

    rows.forEach((row) => {

        const year = row.querySelector(".bonus-year").value;
        const amount = row.querySelector(".bonus-amount").value;
        const date = row.querySelector(".bonus-date").value;

        if (year && amount !== "" && date) {

            bonuses.push({
                year: Number(year),
                amount: Number(amount),
                date: date
            });

        }

    });

    return bonuses;

}


// ======================================
// CLOUDINARY PHOTO UPLOAD
// ======================================

async function uploadEmployeePhoto(file) {

    const uploadURL =
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "jai_anjaneya/employees");

    const response = await fetch(uploadURL, {
        method: "POST",
        body: formData
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.error?.message || "Photo upload failed"
        );
    }

    return result.secure_url;

}


// ======================================
// SAVE / UPDATE EMPLOYEE
// ======================================

employeeForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!currentUser) {
        alert("Owner login required.");
        return;
    }

    const name = employeeName.value.trim();
    const age = Number(employeeAge.value);
    const phone = employeePhone.value.trim();
    const company = employeeCompany.value.trim();
    const address = employeeAddress.value.trim();
    const joining = joiningDate.value;

    const bonuses = getBonusHistory();

    const phonePattern = /^[0-9+\-\s()]{7,20}$/;

    if (!name || !address || !company || !joining) {
        alert("Please fill all employee details.");
        return;
    }

    if (!Number.isInteger(age) || age < 18 || age > 100) {
        alert("Please enter a valid age.");
        return;
    }

    if (!phonePattern.test(phone)) {
        alert("Please enter a valid phone number.");
        return;
    }

    if (bonusContainer.querySelectorAll(".bonus-row").length !== bonuses.length) {
        alert("Please complete all bonus year, amount and date fields.");
        return;
    }

    if (!editingEmployeeId && !employeePhoto.files[0]) {
        alert("Please select employee photo.");
        return;
    }

    saveEmployeeBtn.disabled = true;
    saveEmployeeBtn.textContent = "Saving...";

    try {

        let photoUrl = "";

        if (editingEmployeeId) {

            const oldEmployee = employeeRecords.find(
                employee => employee.id === editingEmployeeId
            );

            photoUrl = oldEmployee?.photoUrl || "";

        }

        if (employeePhoto.files[0]) {

            photoUrl = await uploadEmployeePhoto(
                employeePhoto.files[0]
            );

        }

        const employeeData = {

            name,
            age,
            phone,
            company,
            address,
            joiningDate: joining,
            photoUrl,
            bonuses,
            updatedAt: serverTimestamp()

        };

        if (editingEmployeeId) {

            await updateDoc(
                doc(db, COLLECTION_NAME, editingEmployeeId),
                employeeData
            );

            alert("Employee updated successfully!");

        } else {

            employeeData.createdBy = currentUser.uid;
            employeeData.createdAt = serverTimestamp();

            await addDoc(
                collection(db, COLLECTION_NAME),
                employeeData
            );

            alert("Employee added successfully!");

        }

        resetEmployeeForm();

    } catch (error) {

        console.error("Employee save error:", error);

        alert("Unable to save employee: " + error.message);

    }

    saveEmployeeBtn.disabled = false;

    saveEmployeeBtn.textContent = "💾 Save Employee Details";

});


// ======================================
// RESET FORM
// ======================================

function resetEmployeeForm() {

    employeeForm.reset();

    editingEmployeeId = null;

    bonusContainer.innerHTML = "";

    createBonusRow();

    saveEmployeeBtn.textContent = "💾 Save Employee Details";

}


// ======================================
// LOAD EMPLOYEES
// ======================================

function loadEmployees() {

    onSnapshot(

        collection(db, COLLECTION_NAME),

        (snapshot) => {

            employeeRecords = [];

            snapshot.forEach((employeeDoc) => {

                employeeRecords.push({
                    id: employeeDoc.id,
                    ...employeeDoc.data()
                });

            });

            employeeRecords.sort((a, b) =>
                (b.createdAt?.seconds || 0) -
                (a.createdAt?.seconds || 0)
            );

            displayEmployees(employeeRecords);

        },

        (error) => {

            console.error("Employee loading error:", error);

            employeeList.innerHTML =
                "<p>Unable to load employee records. Check Firebase Rules.</p>";

        }

    );

}


// ======================================
// DISPLAY EMPLOYEES
// ======================================

function displayEmployees(employees) {

    employeeList.innerHTML = "";

    if (employees.length === 0) {

        employeeList.innerHTML =
            "<p>No employee records found.</p>";

        return;

    }

    employees.forEach((employee) => {

        const card = document.createElement("article");

        card.className = "employee-card";

        const photo = document.createElement("img");

        photo.src = employee.photoUrl || "";
        photo.alt = employee.name || "Employee";

        const heading = document.createElement("h3");

        heading.textContent = employee.name || "";

        const details = document.createElement("div");

        const addDetail = (label, value) => {

            const p = document.createElement("p");

            p.textContent = `${label}: ${value ?? "-"}`;

            details.appendChild(p);

        };

        addDetail("Age", employee.age);
        addDetail("Phone", employee.phone);
        addDetail("Company", employee.company);
        addDetail("Address", employee.address);
        addDetail("Joining Date", employee.joiningDate);

        const bonusHeading = document.createElement("h4");

        bonusHeading.textContent = "Bonus History";

        details.appendChild(bonusHeading);

        (employee.bonuses || []).forEach((bonus) => {

            addDetail(
                `Year ${bonus.year}`,
                `₹${bonus.amount} | ${bonus.date}`
            );

        });

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.style.background = "#2563eb";
        editButton.style.color = "white";

        editButton.addEventListener("click", () => {
            editEmployee(employee.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.style.background = "#dc2626";
        deleteButton.style.color = "white";

        deleteButton.addEventListener("click", () => {
            deleteEmployee(employee.id);
        });

        card.appendChild(photo);
        card.appendChild(heading);
        card.appendChild(details);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        employeeList.appendChild(card);

    });

}


// ======================================
// SEARCH EMPLOYEES
// ======================================

employeeSearch.addEventListener("input", () => {

    const searchText = employeeSearch.value.toLowerCase().trim();

    const filteredEmployees = employeeRecords.filter((employee) => {

        return (
            (employee.name || "").toLowerCase().includes(searchText) ||
            (employee.phone || "").toLowerCase().includes(searchText) ||
            (employee.company || "").toLowerCase().includes(searchText)
        );

    });

    displayEmployees(filteredEmployees);

});


// ======================================
// EDIT EMPLOYEE
// ======================================

function editEmployee(id) {

    const employee = employeeRecords.find(item => item.id === id);

    if (!employee) return;

    editingEmployeeId = id;

    employeeName.value = employee.name || "";
    employeeAge.value = employee.age || "";
    employeePhone.value = employee.phone || "";
    employeeCompany.value = employee.company || "";
    employeeAddress.value = employee.address || "";
    joiningDate.value = employee.joiningDate || "";

    employeePhoto.value = "";

    bonusContainer.innerHTML = "";

    if (employee.bonuses?.length) {

        employee.bonuses.forEach((bonus) => {

            createBonusRow(
                bonus.year,
                bonus.amount,
                bonus.date
            );

        });

    } else {

        createBonusRow();

    }

    saveEmployeeBtn.textContent = "Update Employee Details";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// ======================================
// DELETE EMPLOYEE
// ======================================

async function deleteEmployee(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this employee?"
    );

    if (!confirmed) return;

    try {

        await deleteDoc(
            doc(db, COLLECTION_NAME, id)
        );

        alert("Employee deleted successfully!");

    } catch (error) {

        console.error("Employee delete error:", error);

        alert("Unable to delete employee.");

    }

}


// ======================================
// INITIAL BONUS ROW
// ======================================

createBonusRow();
