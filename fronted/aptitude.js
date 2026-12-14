
const questions = [
    {
        question: "1. Which activity do you enjoy most?",
        options: [
            "Solving logical problems",
            "Designing creative things",
            "Helping people",
            "Managing business activities"
        ]
    },
    {
        question: "2. Which subject interests you most?",
        options: [
            "Mathematics",
            "Arts and Drawing",
            "Psychology",
            "Economics"
        ]
    },
    {
        question: "3. What type of work would you prefer?",
        options: [
            "Working with computers",
            "Creating designs",
            "Teaching or guiding people",
            "Planning and managing"
        ]
    },
    {
        question: "4. Which skill would you like to improve?",
        options: [
            "Programming",
            "Creativity",
            "Communication",
            "Leadership"
        ]
    },
    {
        question: "5. What do you enjoy doing in free time?",
        options: [
            "Solving puzzles",
            "Drawing or editing",
            "Reading and helping others",
            "Planning new ideas"
        ]
    },
    {
        question: "6. Which challenge interests you?",
        options: [
            "Solving technical problems",
            "Creating something unique",
            "Understanding people",
            "Growing a business"
        ]
    },
    {
        question: "7. Which environment do you prefer?",
        options: [
            "Technology workspace",
            "Creative studio",
            "Educational environment",
            "Business environment"
        ]
    },
    {
        question: "8. What motivates you most?",
        options: [
            "Innovation",
            "Creativity",
            "Helping others",
            "Success and growth"
        ]
    },
    {
        question: "9. Which project would you choose?",
        options: [
            "Developing an application",
            "Designing a website",
            "Organizing a social event",
            "Starting a small business"
        ]
    },
    {
        question: "10. What is your biggest strength?",
        options: [
            "Logical thinking",
            "Creative thinking",
            "Communication",
            "Decision making"
        ]
    }
];

document.getElementById("questionsContainer").innerHTML =
    questions.map((q, index) => `
        <div class="question-card">
            <h3>${q.question}</h3>
            ${q.options.map((option, i) => `
                <label>
                    <input type="radio" name="question${index}" value="${i}" required>
                    ${option}
                </label><br>
            `).join("")}
        </div>
    `).join("");


// Submit Aptitude Test
document.getElementById("aptitudeForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    let scores = {
        technology: 0,
        design: 0,
        helping: 0,
        business: 0
    };

    questions.forEach((q, index) => {
        const selected = document.querySelector(
            `input[name="question${index}"]:checked`
        );

        const answer = Number(selected.value);

        if (answer === 0) scores.technology++;
        if (answer === 1) scores.design++;
        if (answer === 2) scores.helping++;
        if (answer === 3) scores.business++;
    });

    const highestScore = Math.max(...Object.values(scores));

    const result = document.getElementById("result");

    if (highestScore === 0) {
        result.textContent = "Please complete the test.";
        return;
    }

    const categories = Object.keys(scores).filter(
        category => scores[category] === highestScore
    );

    const careers = {
        technology: ["Software Developer", "AI Engineer", "Data Analyst"],
        design: ["UI/UX Designer", "Graphic Designer", "Web Designer"],
        helping: ["Teacher", "Counsellor", "Human Resource Manager"],
        business: ["Business Analyst", "Entrepreneur", "Marketing Manager"]
    };

    // Show Result
    result.innerHTML = `
        <h2>Your Aptitude Test Result</h2>
        <h3>Suggested Career Fields:</h3>
        ${categories.map(category => `
            <h3>${category.toUpperCase()}</h3>
            <p>${careers[category].join(", ")}</p>
        `).join("")}
        <p>These are suggestions based on your answers, not a formal aptitude assessment.</p>
        <p id="saveMessage">Saving your result...</p>
    `;

    result.scrollIntoView({ behavior: "smooth" });

    // Save Result in MongoDB
    try {
        const email = localStorage.getItem("loggedInEmail");
        const name = localStorage.getItem("loggedInUser");

        if (!email) {
            document.getElementById("saveMessage").textContent =
                "Please login again to save your result.";
            return;
        }

        const response = await fetch("http://localhost:5000/api/aptitude-result", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                email: email,
                aptitudeScores: scores,
                aptitudeResults: categories
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save result");
        }

        document.getElementById("saveMessage").textContent =
            "Your aptitude result has been saved successfully!";

    } catch (error) {
        console.log("Aptitude Save Error:", error);

        document.getElementById("saveMessage").textContent =
            "Result could not be saved. Please try again.";
    }
});
