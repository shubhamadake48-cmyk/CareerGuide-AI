
// Login Protection
if (!localStorage.getItem("loggedInUser")) {
    window.location.href = "login.html";
}

// Mobile Navigation Menu
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
        navLinks.classList.toggle("active");
    });

    document.querySelectorAll(".nav-links a").forEach(function (link) {
        link.addEventListener("click", function () {
            navLinks.classList.remove("active");
        });
    });
}

// Start Journey Button
const startBtn = document.getElementById("startBtn");

if (startBtn) {
    startBtn.addEventListener("click", function () {
        window.location.href = "careers.html";
    });
}

// Current Year
const year = document.getElementById("year");

if (year) {
    year.textContent = new Date().getFullYear();
}

// Career Recommendation Form
const careerForm = document.getElementById("careerForm");

if (careerForm) {
    careerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value;
        const email = localStorage.getItem("loggedInEmail");
        const education = document.getElementById("education").value;
        const skills = document.getElementById("skills").value.toLowerCase();
        const interests = document.getElementById("interests").value.toLowerCase();
        const subject = document.getElementById("subject").value.toLowerCase();

        try {
            const response = await fetch("http://localhost:5000/api/recommendations", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
    name,
    email,
    education,
    skills,
    interests,
    subject
})
            });

            if (!response.ok) {
                throw new Error("Recommendation request failed");
            }

            const data = await response.json();
            const careers = data.careers;

            const results = document.createElement("div");

            results.style.cssText = `
                background: white;
                padding: 35px;
                margin: 30px auto;
                width: 90%;
                max-width: 750px;
                border-radius: 20px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.08);
                color: #172554;
                text-align: center;
                box-sizing: border-box;
            `;

            const heading = document.createElement("h2");
            heading.textContent = "Hello " + name + "!";

            const educationText = document.createElement("p");
            educationText.textContent = "Your Education: " + education;

            const careerHeading = document.createElement("h2");
            careerHeading.textContent = "Your Recommended Careers";

            const list = document.createElement("ul");

            list.style.cssText = `
                list-style: none;
                padding: 0;
                margin-top: 25px;
            `;

            careers.forEach(function (career) {
                const item = document.createElement("li");

                item.style.cssText = `
                    list-style: none;
                    background: linear-gradient(145deg, #ffffff, #f1f5ff);
                    padding: 30px;
                    margin-bottom: 25px;
                    border-radius: 20px;
                    border: 1px solid #dbeafe;
                    text-align: left;
                    box-shadow: 0 8px 25px rgba(30, 64, 175, 0.10);
                    transition: all 0.3s ease;
                `;

                const title = document.createElement("h3");
                title.textContent = career.name;

                title.style.cssText = `
                    color: #1e3a8a;
                    font-size: 23px;
                    font-weight: 700;
                    margin-bottom: 18px;
                `;

                const description = document.createElement("p");
                description.textContent = career.description;

                const skillsText = document.createElement("p");
                skillsText.textContent =
                    "Required Skills: " + career.skills.join(", ");

                const coursesText = document.createElement("p");
                coursesText.textContent =
                    "Recommended Courses: " + career.courses.join(", ");

                [description, skillsText, coursesText].forEach(function (p) {
                    p.style.cssText = `
                        color: #334155;
                        font-size: 16px;
                        line-height: 1.8;
                        padding: 15px;
                        background: #eff6ff;
                        border-radius: 10px;
                        margin-bottom: 12px;
                    `;
                });

                const viewMore = document.createElement("button");
                viewMore.textContent = "View More";

                viewMore.style.cssText = `
                    background: linear-gradient(135deg, #2563eb, #4f46e5);
                    color: white;
                    padding: 13px 26px;
                    border: none;
                    border-radius: 10px;
                    cursor: pointer;
                    margin-top: 15px;
                    font-size: 15px;
                    font-weight: 600;
                `;

                description.style.display = "none";
                skillsText.style.display = "none";
                coursesText.style.display = "none";

                viewMore.onclick = function () {
                    const isHidden = description.style.display === "none";

                    description.style.display = isHidden ? "block" : "none";
                    skillsText.style.display = isHidden ? "block" : "none";
                    coursesText.style.display = isHidden ? "block" : "none";

                    viewMore.textContent = isHidden ? "Show Less" : "View More";
                };

                item.append(title, description, skillsText, coursesText, viewMore);
                list.appendChild(item);
            });

            const backButton = document.createElement("button");
            backButton.textContent = "Go Back";

            backButton.style.cssText = `
                background: #172554;
                color: white;
                padding: 13px 28px;
                border: none;
                border-radius: 10px;
                cursor: pointer;
                margin-top: 20px;
                font-size: 15px;
            `;

            backButton.onclick = function () {
                careerForm.reset();
                results.remove();
                careerForm.style.display = "block";
            };

            results.append(heading, educationText, careerHeading, list, backButton);

            careerForm.style.display = "none";
            careerForm.after(results);

        } catch (error) {
            alert("Unable to get recommendations. Please check if the backend server is running.");
            console.error(error);
        }
    });
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function (event) {
        event.preventDefault();

        alert("You have been logged out!");
        localStorage.removeItem("loggedInUser");
        window.location.href = "login.html";
    });
}

// Display Logged-in Username
const userNameElement = document.getElementById("userName");
const loggedInUser = localStorage.getItem("loggedInUser");

if (userNameElement && loggedInUser) {
    userNameElement.textContent = "Welcome, " + loggedInUser;
}
