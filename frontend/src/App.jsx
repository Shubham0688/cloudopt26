import { useState, useEffect } from "react";
import Architecture from "./Architecture.jsx";
import ProviderComparison from "./ProviderComparison.jsx";

import {
  Cloud,
  LayoutDashboard,
  Calculator,
  BarChart3,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  Zap,
  Database,
  Server,
  Cpu,
  Activity,
  ShieldCheck,
  RefreshCw,
  Save,
  Menu,
  X,
  TrendingUp,
  Gauge,
  Layers,
  Globe
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

import { motion } from "framer-motion";
import "./App.css";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [users, setUsers] = useState(100);
  const [requests, setRequests] = useState(50);
  const [storage, setStorage] = useState(10);
  const [transfer, setTransfer] = useState(10);

  const [result, setResult] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [activeTab, setActiveTab] = useState("Overview");
  const [loading, setLoading] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [workload, setWorkload] = useState("medium");
  const [scalingResult, setScalingResult] = useState(null);
  const [scalingLoading, setScalingLoading] = useState(false);

  useEffect(() => {
    checkBackend();
    loadScenarios();
  }, []);

  // BACKEND CONNECTION
  const checkBackend = async () => {
    try {
      const response = await fetch(`${API}/health`);
      setBackendOnline(response.ok);
    } catch {
      setBackendOnline(false);
    }
  };

  // LOAD SAVED SCENARIOS
  const loadScenarios = async () => {
    try {
      const response = await fetch(`${API}/api/scenarios`);
      const data = await response.json();

      if (data.success) {
        setScenarios(data.scenarios);
      }
    } catch {
      console.log("Unable to load scenarios");
    }
  };

  // COST CALCULATOR
  const calculate = async () => {
    if (
      Number(users) < 1 ||
      Number(requests) < 1 ||
      Number(storage) < 0 ||
      Number(transfer) < 0 ||
      !Number.isFinite(Number(users)) ||
      !Number.isFinite(Number(requests)) ||
      !Number.isFinite(Number(storage)) ||
      !Number.isFinite(Number(transfer))
    ) {
      alert("Please enter valid workload values.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/api/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          users: Number(users),
          requestsPerSecond: Number(requests),
          storageGB: Number(storage),
          transferGB: Number(transfer)
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Calculation failed");
      }

      setResult(data.result);
      setActiveTab("Cost Calculator");
    } catch (error) {
      alert(error.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  // SAVE SCENARIO
  const saveScenario = async () => {
    if (!result) {
      alert("Calculate your cloud cost first.");
      return;
    }

    const name = prompt("Enter scenario name:");

    if (!name || !name.trim()) return;

    try {
      const response = await fetch(`${API}/api/scenarios`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name.trim(),
          input: {
            users: Number(users),
            requests: Number(requests),
            storage: Number(storage),
            transfer: Number(transfer)
          },
          results: result
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save scenario");
      }

      alert("Scenario saved successfully!");
      loadScenarios();
    } catch (error) {
      alert(error.message || "Unable to save scenario.");
    }
  };

  // AUTO SCALING
  const simulateAutoScaling = async () => {
    if (!Number.isFinite(Number(requests)) || Number(requests) < 1) {
      alert("Please enter valid requests per second.");
      return;
    }

    setScalingLoading(true);
    setScalingResult(null);

    try {
      const response = await fetch(`${API}/api/scaling`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          requestsPerSecond: Number(requests),
          workload
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Scaling simulation failed");
      }

      setScalingResult(data.result);
    } catch (error) {
      alert(error.message || "Unable to simulate scaling.");
    } finally {
      setScalingLoading(false);
    }
  };

  // CURRENCY FORMATTER
  const money = (value) =>
    "₹" + Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });

  // COST CHART
  const chartData = result
    ? [
        { name: "IaaS", cost: result.compute.monthlyCost },
        { name: "PaaS", cost: result.paas.monthlyCost },
        { name: "SaaS", cost: result.saas.monthlyCost },
        { name: "On-Premise", cost: result.onPremise.monthlyCost }
      ]
    : [
        { name: "IaaS", cost: 2980 },
        { name: "PaaS", cost: 4330 },
        { name: "SaaS", cost: 15000 },
        { name: "On-Premise", cost: 9666 }
      ];

  // SCALING CHART
  const scalingChartData = scalingResult
    ? [
        {
          name: "Current",
          instances: scalingResult.currentInstances
        },
        {
          name: "Recommended",
          instances: scalingResult.recommendedInstances
        }
      ]
    : [];

  // NAVIGATION
  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Cost Calculator", icon: Calculator },
    { name: "Auto Scaling", icon: Activity },
    { name: "Architecture", icon: Layers },
    { name: "Provider Comparison", icon: Globe },
    { name: "Analytics", icon: BarChart3 },
    { name: "Saved Scenarios", icon: Database }
  ];

  return (
    <div className="dashboard">

      {/* SIDEBAR */}

      <aside className={`sidebar ${menuOpen ? "show-menu" : ""}`}>

        <div className="brand">
          <div className="brand-icon">
            <Cloud size={25} />
          </div>

          <span>
            Cloud<span className="brand-light">Wise</span>
          </span>

          <button
            className="close-menu"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-icon">CW</div>

          <div>
            <strong>My Workspace</strong>
            <small>Free Developer Plan</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={
                  activeTab === item.name
                    ? "nav-item selected"
                    : "nav-item"
                }
                onClick={() => {
                  setActiveTab(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {activeTab === item.name && (
                  <div className="active-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <p className="nav-label tools-label">PREFERENCES</p>

        <button className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-footer">

          <div className="help-card">
            <div className="help-icon">✦</div>
            <strong>Need assistance?</strong>
            <p>
              Explore smarter cloud decisions with CloudWise.
            </p>
          </div>

          <div className="profile">
            <div className="profile-avatar">SU</div>

            <div className="profile-info">
              <strong>Shubham Upadhyay</strong>
              <small>Student Developer</small>
            </div>

            <Settings size={17} />
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOPBAR */}

        <header className="topbar">

          <div className="page-title">

            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </button>

            <div>
              <h2>{activeTab}</h2>
              <p>
                Welcome back! Here's your cloud overview.
              </p>
            </div>

          </div>

          <div className="top-actions">

            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <span>⌘ K</span>
            </div>

            <button className="icon-button">
              <Bell size={19} />
              <i />
            </button>

            <div className="top-avatar">SU</div>

          </div>

        </header>

        {/* OVERVIEW */}

        {activeTab === "Overview" && (

          <motion.div
            className="page-body"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >

            <section className="hero-banner">

              <div className="hero-content">

                <div className="hero-badge">
                  <Zap size={13} />
                  SMART CLOUD INTELLIGENCE
                </div>

                <h1>
                  Make smarter cloud
                  <br />
                  decisions with AI.
                </h1>

                <p>
                  Analyze your workload, compare cloud service models
                  and optimize infrastructure costs — all in one place.
                </p>

                <button
                  className="hero-button"
                  onClick={() => setActiveTab("Cost Calculator")}
                >
                  Explore Cost Calculator
                  <ArrowUpRight size={17} />
                </button>

              </div>

              <div className="hero-visual">

                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />

                <div className="hero-cloud">
                  <Cloud size={88} strokeWidth={1.2} />
                </div>

                <div className="floating-card card-one">
                  <Activity size={16} />
                  <span>Cloud Analytics</span>
                </div>

                <div className="floating-card card-two">
                  <ShieldCheck size={16} />
                  <span>Cost Optimized</span>
                </div>

              </div>

            </section>

            <div className="section-top">

              <div>
                <h3>Platform Overview</h3>
                <p>
                  Monitor your cloud intelligence workspace.
                </p>
              </div>

              <button
                className="refresh-button"
                onClick={checkBackend}
              >
                <RefreshCw size={15} />
                Refresh
              </button>

            </div>

            <section className="stats-grid">

              <div className="metric-card">
                <div className="metric-top">
                  <div className="metric-icon blue">
                    <Cloud />
                  </div>
                  <span className="metric-trend">+4 Models</span>
                </div>

                <p>Service Models</p>
                <h2>04</h2>
                <small>IaaS, PaaS, SaaS & On-Premise</small>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <div className="metric-icon purple">
                    <Calculator />
                  </div>
                  <span className="metric-trend">Live</span>
                </div>

                <p>Cost Engine</p>
                <h2>Active</h2>
                <small>Dynamic cost estimation</small>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <div className="metric-icon green">
                    <Server />
                  </div>

                  <span className={backendOnline ? "online-tag" : "offline-tag"}>
                    {backendOnline ? "Online" : "Offline"}
                  </span>
                </div>

                <p>Backend API</p>
                <h2>
                  {backendOnline ? "Connected" : "Disconnected"}
                </h2>
                <small>Express server · Port 5000</small>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <div className="metric-icon orange">
                    <Database />
                  </div>
                  <span className="metric-trend">Saved</span>
                </div>

                <p>Saved Scenarios</p>
                <h2>{scenarios.length}</h2>
                <small>Your workload comparisons</small>
              </div>

            </section>

            <section className="content-grid">

              <div className="panel chart-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Cloud Cost Comparison</h3>
                    <p>Estimated monthly expenditure</p>
                  </div>

                  <span className="panel-badge">
                    INR / Month
                  </span>
                </div>

                <div className="chart-area">

                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value) => money(value)}
                      />
                      <Bar
                        dataKey="cost"
                        fill="#5579ed"
                        radius={[7, 7, 0, 0]}
                        barSize={42}
                      />
                    </BarChart>
                  </ResponsiveContainer>

                </div>

                <p className="chart-note">
                  {result
                    ? "Showing your latest calculated cloud costs."
                    : "Sample estimates. Calculate your workload for personalized results."}
                </p>

              </div>

              <div className="panel model-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Cloud Service Models</h3>
                    <p>Explore infrastructure choices</p>
                  </div>
                </div>

                <div className="model-list">

                  <div className="model-row">
                    <div className="model-symbol blue">
                      <Server />
                    </div>
                    <div>
                      <strong>IaaS</strong>
                      <small>Infrastructure as a Service</small>
                    </div>
                    <ArrowUpRight size={17} />
                  </div>

                  <div className="model-row">
                    <div className="model-symbol purple">
                      <Cpu />
                    </div>
                    <div>
                      <strong>PaaS</strong>
                      <small>Platform as a Service</small>
                    </div>
                    <ArrowUpRight size={17} />
                  </div>

                  <div className="model-row">
                    <div className="model-symbol green">
                      <Cloud />
                    </div>
                    <div>
                      <strong>SaaS</strong>
                      <small>Software as a Service</small>
                    </div>
                    <ArrowUpRight size={17} />
                  </div>

                  <div className="model-row">
                    <div className="model-symbol orange">
                      <Database />
                    </div>
                    <div>
                      <strong>On-Premise</strong>
                      <small>Self-managed infrastructure</small>
                    </div>
                    <ArrowUpRight size={17} />
                  </div>

                </div>

              </div>

            </section>

          </motion.div>

        )}

        {/* COST CALCULATOR */}

        {activeTab === "Cost Calculator" && (

          <motion.div
            className="page-body"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >

            <div className="section-top">
              <div>
                <h3>Cloud Cost Calculator</h3>
                <p>
                  Configure your workload to compare service models.
                </p>
              </div>
            </div>

            <section className="panel calculator-panel">

              <div className="calculator-intro">
                <div className="metric-icon blue">
                  <Calculator />
                </div>

                <div>
                  <h3>Workload Configuration</h3>
                  <p>
                    Enter your estimated monthly requirements.
                  </p>
                </div>
              </div>

              <div className="input-grid">

                <label>
                  Number of Users
                  <input
                    type="number"
                    min="1"
                    value={users}
                    onChange={(e) => setUsers(e.target.value)}
                  />
                </label>

                <label>
                  Requests Per Second
                  <input
                    type="number"
                    min="1"
                    value={requests}
                    onChange={(e) => setRequests(e.target.value)}
                  />
                </label>

                <label>
                  Storage (GB)
                  <input
                    type="number"
                    min="0"
                    value={storage}
                    onChange={(e) => setStorage(e.target.value)}
                  />
                </label>

                <label>
                  Data Transfer (GB)
                  <input
                    type="number"
                    min="0"
                    value={transfer}
                    onChange={(e) => setTransfer(e.target.value)}
                  />
                </label>

              </div>

              <button
                className="calculate-action"
                onClick={calculate}
                disabled={loading}
              >
                {loading ? "Calculating..." : "Calculate Cloud Costs"}
                <ArrowUpRight size={18} />
              </button>

            </section>

            {result && (

              <section className="panel result-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Your Cost Analysis</h3>
                    <p>
                      Monthly cost estimates for four service models.
                    </p>
                  </div>

                  <button
                    className="save-action"
                    onClick={saveScenario}
                  >
                    <Save size={16} />
                    Save Scenario
                  </button>
                </div>

                <div className="result-grid">

                  {[
                    ["IaaS", result.compute.monthlyCost],
                    ["PaaS", result.paas.monthlyCost],
                    ["SaaS", result.saas.monthlyCost],
                    ["On-Premise", result.onPremise.monthlyCost]
                  ].map(([name, cost]) => (
                    <div className="result-card" key={name}>
                      <span>{name}</span>
                      <h2>{money(cost)}</h2>
                      <small>Estimated monthly cost</small>
                    </div>
                  ))}

                </div>

                <div className="recommendation">
                  <Zap size={22} />

                  <div>
                    <strong>Smart Cloud Recommendation</strong>

                    {result.recommendation ? (
                      <>
                        <h3>
                          Recommended Model:{" "}
                          {result.recommendation.recommendedModel}
                        </h3>

                        <p>{result.recommendation.reason}</p>

                        <h3>
                          Estimated Monthly Cost:{" "}
                          {money(result.recommendation.estimatedMonthlyCost)}
                        </h3>

                        <p>
                          <strong>Alternative Options:</strong>
                        </p>

                        {result.recommendation.alternatives.map((option) => (
                          <p key={option.name}>
                            {option.name}: {money(option.cost)}
                          </p>
                        ))}
                      </>
                    ) : (
                      <p>
                        Recommendation is unavailable.
                        Please check the backend and calculate again.
                      </p>
                    )}

                  </div>
                </div>

              </section>

            )}

          </motion.div>

        )}

        {/* AUTO SCALING */}

        {activeTab === "Auto Scaling" && (

          <motion.div
            className="page-body"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >

            <div className="section-top">
              <div>
                <h3>Auto Scaling Simulator</h3>
                <p>
                  Simulate changing workloads and estimate infrastructure requirements.
                </p>
              </div>

              <span className="panel-badge">
                <Activity size={14} /> Scaling Engine
              </span>
            </div>

            <section className="panel calculator-panel">

              <div className="calculator-intro">
                <div className="metric-icon purple">
                  <Gauge />
                </div>

                <div>
                  <h3>Workload Configuration</h3>
                  <p>
                    Configure traffic conditions for your cloud application.
                  </p>
                </div>
              </div>

              <div className="input-grid">

                <label>
                  Base Requests Per Second
                  <input
                    type="number"
                    min="1"
                    value={requests}
                    onChange={(e) => {
                      setRequests(e.target.value);
                      setScalingResult(null);
                    }}
                  />
                </label>

                <label>
                  Workload Intensity
                  <select
                    value={workload}
                    onChange={(e) => {
                      setWorkload(e.target.value);
                      setScalingResult(null);
                    }}
                  >
                    <option value="low">Low Workload</option>
                    <option value="medium">Medium Workload</option>
                    <option value="high">High Workload</option>
                  </select>
                </label>

              </div>

              <div className="scaling-info-grid">

                <div className="scaling-info-card">
                  <Activity size={21} />
                  <strong>Low</strong>
                  <span>50% of base traffic</span>
                </div>

                <div className="scaling-info-card">
                  <Layers size={21} />
                  <strong>Medium</strong>
                  <span>100% of base traffic</span>
                </div>

                <div className="scaling-info-card">
                  <TrendingUp size={21} />
                  <strong>High</strong>
                  <span>300% of base traffic</span>
                </div>

              </div>

              <button
                className="calculate-action"
                onClick={simulateAutoScaling}
                disabled={scalingLoading}
              >
                {scalingLoading ? "Simulating..." : "Simulate Auto Scaling"}
                <Activity size={18} />
              </button>

            </section>

            {scalingResult && (

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
              >

                <section className="scaling-status-banner">
                  <div className="scaling-status-icon">
                    <Zap size={26} />
                  </div>

                  <div>
                    <span>SCALING RECOMMENDATION</span>
                    <h2>{scalingResult.status}</h2>
                    <p>
                      Your infrastructure has been analyzed for the selected workload.
                    </p>
                  </div>
                </section>

                <section className="stats-grid scaling-results-grid">

                  <div className="metric-card">
                    <div className="metric-top">
                      <div className="metric-icon blue">
                        <Server />
                      </div>
                    </div>
                    <p>Current Instances</p>
                    <h2>{scalingResult.currentInstances}</h2>
                    <small>Existing server instances</small>
                  </div>

                  <div className="metric-card">
                    <div className="metric-top">
                      <div className="metric-icon purple">
                        <Layers />
                      </div>
                    </div>
                    <p>Recommended Instances</p>
                    <h2>{scalingResult.recommendedInstances}</h2>
                    <small>Required server instances</small>
                  </div>

                  <div className="metric-card">
                    <div className="metric-top">
                      <div className="metric-icon green">
                        <Activity />
                      </div>
                    </div>
                    <p>Scaled Requests</p>
                    <h2>{scalingResult.scaledRequests}</h2>
                    <small>Requests per second</small>
                  </div>

                  <div className="metric-card">
                    <div className="metric-top">
                      <div className="metric-icon orange">
                        <TrendingUp />
                      </div>
                    </div>
                    <p>Additional Instances</p>
                    <h2>{scalingResult.additionalInstances}</h2>
                    <small>Extra instances required</small>
                  </div>

                </section>

                <section className="content-grid">

                  <div className="panel chart-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Instance Comparison</h3>
                        <p>Current vs recommended infrastructure</p>
                      </div>
                    </div>

                    <div className="chart-area">
                      <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={scalingChartData}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                          />
                          <XAxis dataKey="name" />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar
                            dataKey="instances"
                            fill="#5579ed"
                            radius={[8, 8, 0, 0]}
                            barSize={65}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="panel model-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Monthly Cost Analysis</h3>
                        <p>Estimated infrastructure expenditure</p>
                      </div>
                    </div>

                    <div className="scaling-cost-box">
                      <span>Current Monthly Cost</span>
                      <h2>{money(scalingResult.currentMonthlyCost)}</h2>
                    </div>

                    <div className="scaling-cost-box highlighted">
                      <span>Scaled Monthly Cost</span>
                      <h2>{money(scalingResult.scaledMonthlyCost)}</h2>
                    </div>

                    <p className="chart-note">
                      Estimates use the simulator's configured instance rate.
                      They are not live cloud-provider prices.
                    </p>
                  </div>

                </section>

              </motion.div>

            )}

          </motion.div>

        )}

        {/* ARCHITECTURE */}

        {activeTab === "Architecture" && (
          <motion.div
            className="page-body"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Architecture />
          </motion.div>
        )}

        {/* PROVIDER COMPARISON */}

        {activeTab === "Provider Comparison" && (
          <motion.div
            className="page-body"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <ProviderComparison />
          </motion.div>
        )}

        {/* ANALYTICS */}

        {activeTab === "Analytics" && (

          <motion.div className="page-body">

            <div className="section-top">
              <div>
                <h3>Cloud Analytics</h3>
                <p>
                  Visualize estimated monthly costs across service models.
                </p>
              </div>
            </div>

            <div className="panel chart-panel">

              <div className="panel-heading">
                <div>
                  <h3>Service Model Cost Analysis</h3>
                  <p>Monthly expenditure in Indian Rupees</p>
                </div>
              </div>

              <div className="chart-area">
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => money(value)}
                    />
                    <Bar
                      dataKey="cost"
                      fill="#5579ed"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

            </div>

          </motion.div>

        )}

        {/* SAVED SCENARIOS */}

        {activeTab === "Saved Scenarios" && (

          <motion.div className="page-body">

            <div className="section-top">
              <div>
                <h3>Saved Scenarios</h3>
                <p>
                  Review your saved cloud workload comparisons.
                </p>
              </div>

              <button
                className="refresh-button"
                onClick={loadScenarios}
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            <div className="panel scenario-panel">

              {scenarios.length === 0 ? (

                <div className="empty-state">
                  <Database size={45} />
                  <h3>No scenarios saved yet</h3>
                  <p>
                    Calculate your cloud cost and save a scenario
                    to see it here.
                  </p>

                  <button
                    className="calculate-action"
                    onClick={() => setActiveTab("Cost Calculator")}
                  >
                    Open Calculator
                    <ArrowUpRight size={17} />
                  </button>
                </div>

              ) : (

                scenarios.map((scenario, index) => (
                  <div
                    className="scenario-row"
                    key={scenario.id || index}
                  >
                    <div className="model-symbol blue">
                      <Database />
                    </div>

                    <div>
                      <strong>{scenario.name}</strong>
                      <small>
                        {scenario.createdAt
                          ? new Date(scenario.createdAt).toLocaleString()
                          : "Saved scenario"}
                      </small>
                    </div>

                    <span className="scenario-status">
                      Saved
                    </span>
                  </div>
                ))

              )}

            </div>

          </motion.div>

        )}

        {/* FOOTER */}

        <footer className="footer">
          <span>
            © 2026 CloudWise. Smart Cloud Decisions.
          </span>

          <span>
            Developed by Shubham Upadhyay · 2500320101144
          </span>
        </footer>

      </main>
    </div>
  );
}

export default App;