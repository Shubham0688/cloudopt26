
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const {
  calculateCosts,
  getRecommendation,
  RATE_CARD
} = require("./costEngine");

const { simulateScaling } = require("./scalingEngine");

const {
  initializeStore,
  getScenarios,
  saveScenario
} = require("./store");

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "*"
}));

app.use(express.json());

const PORT = process.env.PORT || 5000;

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to CloudWise API",
    status: "Running"
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    project: "CloudWise",
    roll_no: "2500320101144",
    problem: "Cloud Service Model and Cost Advisor",
    commit: "b35bfa3",
    timestamp: new Date().toISOString()
  });
});

// Get pricing information
app.get("/api/rates", (req, res) => {
  res.json({
    success: true,
    rates: RATE_CARD
  });
});

// Calculate costs and recommendation
app.post("/api/calculate", (req, res) => {
  try {
    const result = calculateCosts(req.body);
    const recommendation = getRecommendation(result);

    res.json({
      success: true,
      result: {
        ...result,
        recommendation
      }
    });

  } catch (error) {
    console.error("Calculation error:", error);

    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Auto Scaling Simulator
app.post("/api/scaling", (req, res) => {
  try {
    const result = simulateScaling(req.body);

    res.json({
      success: true,
      result
    });

  } catch (error) {
    console.error("Scaling simulation error:", error);

    res.status(500).json({
      success: false,
      message: "Scaling simulation failed",
      error: error.message
    });
  }
});

// Get saved scenarios
app.get("/api/scenarios", async (req, res) => {
  try {
    const scenarios = await getScenarios();

    res.json({
      success: true,
      scenarios
    });

  } catch (error) {
    console.error("Fetch scenarios error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch scenarios"
    });
  }
});

// Save scenario
app.post("/api/scenarios", async (req, res) => {
  try {
    const { name, input, results } = req.body;

    if (!name || !input || !results) {
      return res.status(400).json({
        success: false,
        message: "Name, input and results are required"
      });
    }

    const scenario = await saveScenario({
      name,
      input,
      results
    });

    res.status(201).json({
      success: true,
      scenario
    });

  } catch (error) {
    console.error("Save scenario error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save scenario"
    });
  }
});

// Start server
async function startServer() {
  try {
    await initializeStore();

    app.listen(PORT, () => {
      console.log(
        `CloudWise backend running on http://localhost:${PORT}`
      );
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
