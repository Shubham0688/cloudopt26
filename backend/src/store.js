const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const dataDirectory = path.join(__dirname, "../data");
const dataFile = path.join(dataDirectory, "scenarios.json");

const scenarioSchema = new mongoose.Schema(
  {
    name: String,
    input: Object,
    results: Object,
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { versionKey: false }
);

let Scenario;

async function initializeStore() {
  const mongoURI = process.env.MONGODB_URI;

  if (mongoURI && mongoURI.trim() !== "") {
    try {
      await mongoose.connect(mongoURI);
      Scenario = mongoose.model("Scenario", scenarioSchema);
      console.log("MongoDB connected successfully");
      return;
    } catch (error) {
      console.log("MongoDB connection failed. Using local storage.");
    }
  }

  if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
  }

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
  }

  console.log("Local JSON storage is ready");
}

async function getScenarios() {
  if (Scenario) {
    return Scenario.find().sort({ createdAt: -1 });
  }

  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

async function saveScenario(data) {
  if (Scenario) {
    const scenario = await Scenario.create(data);
    return scenario;
  }

  const scenarios = await getScenarios();

  const newScenario = {
    id: Date.now().toString(),
    ...data,
    createdAt: new Date().toISOString()
  };

  scenarios.unshift(newScenario);

  fs.writeFileSync(
    dataFile,
    JSON.stringify(scenarios, null, 2)
  );

  return newScenario;
}

module.exports = {
  initializeStore,
  getScenarios,
  saveScenario
};