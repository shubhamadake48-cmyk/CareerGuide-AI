
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {
            const response = await fetch("http://localhost:5000/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            message.textContent = data.message;

            if (response.ok) {
                localStorage.setItem("loggedInUser", data.name);
                console.log("API Response:", data);
alert("Login Name: " + data.name);
                localStorage.setItem("loggedInEmail", data.email);
                console.log("Logged in user:", data.name);
console.log("Saved user:", localStorage.getItem("loggedInUser"));
                message.style.color = "green";

                setTimeout(function() {
                    window.location.href = "dashboard.html";
                }, 1000);

            } else {
                message.style.color = "red";
            }

        } catch (error) {
            message.textContent = "Error: " + error.message;
            message.style.color = "red";
        }
    });
}
