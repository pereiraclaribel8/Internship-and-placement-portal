/**
 * Navigation Logic
 * This function hides all sections and only shows the one clicked.
 */
function showPage(pageId) {
    // 1. Get all elements with the class 'page' and hide them
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active');
    });

    // 2. Remove the 'active' styling from all navigation buttons
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
    });

    // 3. Show the specific page the user clicked on
    const selectedPage = document.getElementById(pageId);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }

    // 4. Highlight the button that was clicked
    // event.currentTarget refers to the button that triggered the onclick
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
}

/**
 * Feature Logic: Adding New Data
 * These functions trigger when you click the "+ Add" buttons.
 */

// Function for Progression Page
function addProgression() {
    const detail = prompt("Enter your new progression (e.g., Semester 5 Result - 8.5 CGPA):");
    if (detail) {
        const container = document.querySelector('#progression .card');
        // If it's the first entry, clear the "No progressions found" text
        if (container.innerText.includes("No progressions")) {
            container.innerHTML = "";
        }
        const newEntry = document.createElement('p');
        newEntry.innerHTML = `✅ ${detail}`;
        container.appendChild(newEntry);
        alert("Progression added successfully!");
    }
}

// Function for Internship Page
function addInternship() {
    const company = prompt("Enter Company Name:");
    const role = prompt("Enter your Role:");
    
    if (company && role) {
        const container = document.querySelector('#internship .card');
        if (container.innerText.includes("No internships")) {
            container.innerHTML = "";
        }
        const newEntry = document.createElement('div');
        newEntry.style.borderBottom = "1px solid #eee";
        newEntry.style.padding = "10px 0";
        newEntry.innerHTML = `<strong>${company}</strong> - ${role}`;
        container.appendChild(newEntry);
    }
}

/**
 * Logout Logic
 */
document.querySelector('.logout-btn').addEventListener('click', function() {
    if (confirm("Are you sure you want to logout?")) {
        alert("Logging out...");
        // In a real app, you would redirect to the login page:
        // window.location.href = 'login.html';
    }
});