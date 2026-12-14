const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
    origin: "http://localhost:3000"
}));

app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.json({
        message: "AuraGen Backend is running!",
        status: "success"
    });
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        message: "AuraGen API is working!",
        status: "success"
    });
});

// Telemetry API
app.post("/api/telemetry", (req, res) => {
    const { clicks, rageClicks, pageViews } = req.body;

    res.json({
        status: "success",
        message: "Telemetry received successfully",
        data: { clicks, rageClicks, pageViews }
    });
});

// Cognitive Load API
app.post("/api/cognitive-load", (req, res) => {
    const { clicks, rageClicks, pageViews } = req.body;

    const score = Math.min(
        100,
        Math.round((clicks * 2) + (rageClicks * 10) + (pageViews * 1))
    );

    res.json({
        status: "success",
        cognitiveLoad: score
    });
});

// Adaptive UI API
app.post("/api/adaptive-ui", (req, res) => {
    const { cognitiveLoad } = req.body;

    const adaptiveMode = cognitiveLoad >= 70;

    res.json({
        status: "success",
        adaptiveMode,
        message: adaptiveMode
            ? "Simplified UI activated"
            : "Normal UI maintained"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`AuraGen Backend running on port ${PORT}`);
});