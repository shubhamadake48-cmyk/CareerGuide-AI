
const express = require("express");
const User = require("./user");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();
const Student = require("./student");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error);
    });

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
    res.send("CareerGuide AI Backend is Running!");
});

// Student Signup API
app.post("/api/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword
});
     res.status(201).json({
    message: "Signup successful!"
});

} catch (error) {
    res.status(500).json({
        message: "Signup failed",
        error: error.message
    });
}
});

// Student Login API
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.json({
            message: "Login successful!",
            name: user.name,
            email: user.email
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed"
        });
    }
});


// Update Student Profile API
app.put("/api/update-profile", async (req, res) => {
    try {
        const { email, name } = req.body;

        if (!email || !name) {
            return res.status(400).json({
                message: "Email and name are required"
            });
        }

        const user = await User.findOneAndUpdate(
            { email: email.trim().toLowerCase() },
            { name: name.trim() },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Profile updated successfully!",
            name: user.name,
            email: user.email
        });

    } catch (error) {
        res.status(500).json({
            message: "Profile update failed"
        });
    }
});


// Career Recommendation API
app.post("/api/recommendations", async (req, res) => {
    try {
        const {
            name,
            email,
            education,
            skills,
            interests,
            subject
        } = req.body;

        const userSkills = (skills || "").toLowerCase();
        const userInterests = (interests || "").toLowerCase();
        const userSubject = (subject || "").toLowerCase();

        let careers = [];

        if (
            userSkills.includes("coding") ||
            userInterests.includes("technology") ||
            userSubject.includes("computer")
        ) {
            careers.push(
                "Software Developer",
                "Web Developer",
                "AI Engineer"
            );
        }

        if (
            userInterests.includes("design") ||
            userSkills.includes("creative")
        ) {
            careers.push("UI/UX Designer", "Graphic Designer");
        }

        if (
            userInterests.includes("business") ||
            userSubject.includes("commerce")
        ) {
            careers.push("Business Analyst", "Entrepreneur");
        }

        if (careers.length === 0) {
            careers.push(
                "Data Analyst",
                "Digital Marketing Specialist",
                "Project Coordinator"
            );
        }

        careers = [...new Set(careers)];

        const careerInfo = {
            "Software Developer": {
                description: "Develop software applications and programs.",
                skills: ["Programming", "Problem Solving", "Logical Thinking"],
                courses: ["C++", "Java", "Data Structures"]
            },

            "Web Developer": {
                description: "Build and maintain websites.",
                skills: ["HTML", "CSS", "JavaScript"],
                courses: ["Frontend Development", "Backend Development"]
            },

            "AI Engineer": {
                description: "Build intelligent systems using AI.",
                skills: ["Python", "Machine Learning", "Mathematics"],
                courses: ["Artificial Intelligence", "Machine Learning"]
            },

            "UI/UX Designer": {
                description: "Design user-friendly website and app interfaces.",
                skills: ["Creativity", "Design Thinking", "Communication"],
                courses: ["UI Design", "UX Design", "Figma"]
            },

            "Graphic Designer": {
                description: "Create visual designs and graphics.",
                skills: ["Creativity", "Typography", "Visual Design"],
                courses: ["Graphic Design", "Adobe Photoshop"]
            },

            "Business Analyst": {
                description: "Analyze business data and improve decisions.",
                skills: ["Communication", "Analysis", "Problem Solving"],
                courses: ["Business Analytics", "Excel", "SQL"]
            },

            "Entrepreneur": {
                description: "Build and manage a business.",
                skills: ["Leadership", "Planning", "Communication"],
                courses: ["Business Management", "Entrepreneurship"]
            },

            "Data Analyst": {
                description: "Analyze data to find useful insights.",
                skills: ["Excel", "SQL", "Statistics"],
                courses: ["Data Analytics", "Power BI"]
            },

            "Digital Marketing Specialist": {
                description: "Promote products and services online.",
                skills: ["Creativity", "Communication", "Marketing"],
                courses: ["Digital Marketing", "SEO"]
            },

            "Project Coordinator": {
                description: "Organize tasks and manage project progress.",
                skills: ["Planning", "Teamwork", "Communication"],
                courses: ["Project Management", "MS Excel"]
            }
        };

        await Student.create({
            name,
            education,
            email,
            skills,
            interests,
            subject,
            recommendedCareers: careers
        });

        res.json({
            name,
            education,
            careers: careers.map(career => ({
                name: career,
                ...careerInfo[career]
            }))
        });

    } catch (error) {
        console.log("Recommendation Error:", error);

        res.status(500).json({
            message: "Unable to generate recommendations"
        });
    }
});


// Get Student Recommendation History API
app.get("/api/my-recommendations/:email", async (req, res) => {
    try {
        const email = req.params.email.trim().toLowerCase();

        const recommendations = await Student.find({
            email: email,
            recommendedCareers: { $exists: true, $ne: [] }
        }).sort({ _id: -1 });

        res.json(recommendations);

    } catch (error) {
        console.log("History Error:", error);

        res.status(500).json({
            message: "Unable to fetch history"
        });
    }
});


// Delete Student Recommendation API
app.delete("/api/delete-recommendation/:id", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const recommendation = await Student.findOneAndDelete({
            _id: req.params.id,
            email: email.trim().toLowerCase()
        });

        if (!recommendation) {
            return res.status(404).json({
                message: "Recommendation not found"
            });
        }

        res.json({
            message: "Recommendation deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete recommendation"
        });
    }
});


// Save Career Aptitude Test Result API
app.post("/api/aptitude-result", async (req, res) => {
    try {
        const {
            name,
            email,
            aptitudeScores,
            aptitudeResults
        } = req.body;

        if (!email || !aptitudeScores || !aptitudeResults) {
            return res.status(400).json({
                message: "Required aptitude details are missing"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                message: "Student account not found"
            });
        }

        const result = await Student.create({
            name: name || user.name,
            email: normalizedEmail,
            aptitudeScores,
            aptitudeResults,
            aptitudeTestDate: new Date()
        });

        res.status(201).json({
            message: "Aptitude result saved successfully!",
            result
        });

    } catch (error) {
        console.log("Aptitude Result Error:", error);

        res.status(500).json({
            message: "Unable to save aptitude result"
        });
    }
});

// Get Aptitude Test History API
app.get("/api/aptitude-history/:email", async (req, res) => {
    try {
        const email = req.params.email.trim().toLowerCase();

        const history = await Student.find({
            email: email,
            aptitudeResults: { $exists: true, $ne: [] }
        }).sort({ aptitudeTestDate: -1 });

        res.status(200).json(history);

    } catch (error) {
        console.log("Aptitude History Error:", error);

        res.status(500).json({
            message: "Unable to fetch aptitude history"
        });
    }
});

app.delete("/api/aptitude-history/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const email = req.body.email;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid history ID"
            });
        }

        const result = await Student.findOneAndDelete({
            _id: id,
            email: email.trim().toLowerCase(),
            aptitudeResults: { $exists: true, $ne: [] }
        });

        if (!result) {
            return res.status(404).json({
                message: "History not found"
            });
        }

        console.log("Aptitude history deleted:", id);

        res.status(200).json({
            message: "Aptitude history deleted successfully!"
        });

    } catch (error) {
        console.log("Delete History Error:", error);

        res.status(500).json({
            message: error.message
        });
    }
});


app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
