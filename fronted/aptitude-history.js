
const historyList = document.getElementById("historyList");
const historyMessage = document.getElementById("historyMessage");

async function loadAptitudeHistory() {
    const email = localStorage.getItem("loggedInEmail");

    if (!email) {
        historyMessage.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:5000/api/aptitude-history/${encodeURIComponent(email)}`
        );

        const history = await response.json();

        if (!response.ok) {
            throw new Error(history.message || "Unable to load history");
        }

        if (history.length === 0) {
            historyMessage.textContent = "No aptitude test history found.";
            return;
        }

        historyMessage.textContent = "";

        history.forEach((item, index) => {
            const card = document.createElement("div");
            card.className = "history-card";

            const date = item.aptitudeTestDate
                ? new Date(item.aptitudeTestDate).toLocaleString()
                : "Date not available";

            const scores = item.aptitudeScores || {};

            card.innerHTML = `
                <h2>Test ${history.length - index}</h2>
                <p><strong>Date:</strong> ${date}</p>
                <p><strong>Suggested Career Fields:</strong>
                    ${(item.aptitudeResults || []).join(", ")}
                </p>
                <p><strong>Technology:</strong> ${scores.technology ?? 0}</p>
                <p><strong>Design:</strong> ${scores.design ?? 0}</p>
                <p><strong>Helping:</strong> ${scores.helping ?? 0}</p>
                <p><strong>Business:</strong> ${scores.business ?? 0}</p>
            `;

            // Delete History Button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete History";

            deleteButton.onclick = async function() {
                const confirmDelete = confirm(
                    "Are you sure you want to delete this test history?"
                );

                if (!confirmDelete) return;

                try {
                    const response = await fetch(
                        `http://localhost:5000/api/aptitude-history/${item._id}`,
                        {
                            method: "DELETE",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                email: email
                            })
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message);
                    }

                    card.remove();

                    if (historyList.children.length === 0) {
                        historyMessage.textContent =
                            "No aptitude test history found.";
                    }

                } catch (error) {
                    alert("Unable to delete history.");
                    console.log("Delete Error:", error);
                }
            };

            card.appendChild(deleteButton);
            historyList.appendChild(card);
        });

    } catch (error) {
        console.log("History Error:", error);
        historyMessage.textContent =
            "Unable to load history. Please check server connection.";
    }
}

loadAptitudeHistory();
