
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: String,
    email: String,
    education: String,
    skills: String,
    interests: String,
    subject: String,
    recommendedCareers: [String],

    // Career Aptitude Test
    aptitudeScores: {
        technology: Number,
        design: Number,
        helping: Number,
        business: Number
    },

    aptitudeResults: [String],
    aptitudeTestDate: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Student", studentSchema);
