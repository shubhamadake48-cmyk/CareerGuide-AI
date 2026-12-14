
const email = localStorage.getItem("loggedInEmail");
const container = document.getElementById("historyContainer");

if (!email || !localStorage.getItem("loggedInUser")) {
    window.location.href = "login.html";
}

async function loadHistory() {
    try {
        const response = await fetch(
            "http://localhost:5000/api/my-recommendations/" +
            encodeURIComponent(email)
        );

        const history = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load history");
        }

        container.innerHTML = "";

        if (history.length === 0) {
            container.textContent = "No recommendation history found.";
            return;
        }

        history.forEach(function(record) {
            const card = document.createElement("div");

            card.style.cssText = `
                background: white;
                padding: 25px;
                margin: 20px auto;
                width: 90%;
                max-width: 750px;
                border-radius: 15px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.08);
            `;

            const title = document.createElement("h2");
            title.textContent = record.name;

            const education = document.createElement("p");
            education.textContent = "Education: " + record.education;

            const careers = document.createElement("p");
            careers.textContent =
                "Recommended Careers: " +
                (record.recommendedCareers || []).join(", ");

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";

            deleteBtn.style.cssText = `
                background: #dc2626;
                color: white;
                padding: 10px 20px;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                margin-top: 15px;
            `;

            deleteBtn.onclick = async function() {
                const confirmDelete = confirm(
                    "Are you sure you want to delete this recommendation?"
                );

                if (!confirmDelete) return;

                try {
                    const response = await fetch(
                        "http://localhost:5000/api/delete-recommendation/" + record._id,
                        {
                            method: "DELETE",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({ email: email })
                        }
                    );

                    const data = await response.json();

                    if (response.ok) {
                        card.remove();
                        alert(data.message);
                    } else {
                        alert(data.message);
                    }

                } catch (error) {
                    alert("Unable to delete recommendation.");
                }
            };

            card.append(title, education, careers, deleteBtn);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent =
            "Unable to load history. Please check your server.";
        console.error("History Error:", error);
    }
}

if (email && localStorage.getItem("loggedInUser")) {
    loadHistory();
}
