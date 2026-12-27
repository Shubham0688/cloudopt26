import {
  Monitor,
  Server,
  Calculator,
  Zap,
  Database,
  Brain,
  ArrowDown,
  Cloud
} from "lucide-react";

import "./Architecture.css";

function Architecture() {
  const layers = [
    {
      title: "Frontend Layer",
      subtitle: "User Interface",
      description: "Interactive dashboard built using React.js",
      technology: "React.js + CSS",
      icon: <Monitor size={28} />
    },
    {
      title: "Backend Layer",
      subtitle: "API Gateway",
      description: "Handles user requests and application logic",
      technology: "Node.js + Express.js",
      icon: <Server size={28} />
    },
    {
      title: "Cost Optimization",
      subtitle: "Cost Calculation Engine",
      description: "Estimates monthly infrastructure expenses",
      technology: "JavaScript Engine",
      icon: <Calculator size={28} />
    },
    {
      title: "Auto Scaling",
      subtitle: "Scaling Simulation Engine",
      description: "Calculates infrastructure requirements based on workload",
      technology: "Scaling Algorithm",
      icon: <Zap size={28} />
    },
    {
      title: "Recommendation",
      subtitle: "Cloud Decision Engine",
      description: "Compares service models and recommends the lowest estimated cost",
      technology: "Rule-Based Engine",
      icon: <Brain size={28} />
    },
    {
      title: "Database Layer",
      subtitle: "Data Storage",
      description: "Stores saved cloud cost scenarios",
      technology: "MongoDB / JSON Fallback",
      icon: <Database size={28} />
    }
  ];

  return (
    <div className="architecture-page">
      <div className="architecture-heading">
        <div className="architecture-heading-icon">
          <Cloud size={30} />
        </div>

        <div>
          <h1>Cloud Architecture</h1>
          <p>Explore the complete CloudWise system architecture.</p>
        </div>
      </div>

      <div className="architecture-overview">
        <div>
          <span>SYSTEM ARCHITECTURE</span>
          <h2>How CloudWise Works</h2>
          <p>
            A modular architecture designed for cloud cost estimation,
            workload analysis and infrastructure optimization.
          </p>
        </div>

        <div className="architecture-badge">
          <Cloud size={18} />
          CloudWise Platform
        </div>
      </div>

      <div className="architecture-flow">
        {layers.map((layer, index) => (
          <div key={layer.title}>
            <div className="architecture-layer">
              <div className="architecture-layer-icon">
                {layer.icon}
              </div>

              <div className="architecture-layer-content">
                <span>0{index + 1} · {layer.title}</span>
                <h3>{layer.subtitle}</h3>
                <p>{layer.description}</p>
                <small>{layer.technology}</small>
              </div>
            </div>

            {index !== layers.length - 1 && (
              <div className="architecture-arrow">
                <ArrowDown size={22} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Architecture;