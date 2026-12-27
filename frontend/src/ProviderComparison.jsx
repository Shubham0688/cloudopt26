import { useState } from "react";

import {
  Cloud,
  CheckCircle,
  TrendingDown,
  Server,
  Globe,
  Award,
  ArrowDownRight
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

const providers = [
  {
    name: "Amazon AWS",
    short: "AWS",
    computeRate: 0.085,
    storageRate: 2.5,
    transferRate: 8,
    color: "#f59e0b"
  },
  {
    name: "Microsoft Azure",
    short: "Azure",
    computeRate: 0.09,
    storageRate: 2.3,
    transferRate: 7,
    color: "#2563eb"
  },
  {
    name: "Google Cloud",
    short: "GCP",
    computeRate: 0.08,
    storageRate: 2.2,
    transferRate: 6,
    color: "#16a34a"
  }
];

function ProviderComparison() {
  const [hours, setHours] = useState(720);
  const [instances, setInstances] = useState(2);
  const [storage, setStorage] = useState(100);
  const [transfer, setTransfer] = useState(100);

  // CURRENCY FORMATTER
  const money = (value) =>
    "₹" +
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  // COST CALCULATION
  const results = providers.map((provider) => {
    const computeCost =
      provider.computeRate * hours * instances;

    const storageCost =
      provider.storageRate * storage;

    const transferCost =
      provider.transferRate * transfer;

    return {
      ...provider,
      computeCost,
      storageCost,
      transferCost,
      total: computeCost + storageCost + transferCost
    };
  });

  // FIND CHEAPEST PROVIDER
  const cheapest = [...results].sort(
    (a, b) => a.total - b.total
  )[0];

  const expensive = [...results].sort(
    (a, b) => b.total - a.total
  )[0];

  // SAVINGS ANALYSIS
  const savings = results.map((provider) => {
    const amount = provider.total - cheapest.total;

    const percentage =
      provider.total > 0
        ? (amount / provider.total) * 100
        : 0;

    return {
      ...provider,
      savingsAmount: amount,
      savingsPercentage: percentage
    };
  });

  const totalSavings =
    expensive.total - cheapest.total;

  const totalSavingsPercentage =
    expensive.total > 0
      ? (totalSavings / expensive.total) * 100
      : 0;

  // CHART DATA
  const chartData = results.map((provider) => ({
    name: provider.short,
    cost: Number(provider.total.toFixed(2))
  }));

  return (
    <div className="page-body provider-page">

      {/* PAGE HEADER */}

      <div className="section-top">
        <div>
          <h3>Cloud Provider Comparison</h3>
          <p>
            Compare infrastructure costs and discover
            the most economical cloud provider.
          </p>
        </div>

        <span className="panel-badge">
          <Globe size={15} />
          Multi-Cloud Analysis
        </span>
      </div>

      {/* INPUT CONFIGURATION */}

      <section className="panel calculator-panel">

        <div className="calculator-intro">

          <div className="metric-icon blue">
            <Cloud />
          </div>

          <div>
            <h3>Infrastructure Configuration</h3>
            <p>
              Customize your cloud workload requirements.
            </p>
          </div>

        </div>

        <div className="input-grid">

          <label>
            Monthly Running Hours

            <input
              type="number"
              min="1"
              value={hours}
              onChange={(e) =>
                setHours(Math.max(1, Number(e.target.value)))
              }
            />
          </label>

          <label>
            Compute Instances

            <input
              type="number"
              min="1"
              value={instances}
              onChange={(e) =>
                setInstances(Math.max(1, Number(e.target.value)))
              }
            />
          </label>

          <label>
            Storage (GB)

            <input
              type="number"
              min="0"
              value={storage}
              onChange={(e) =>
                setStorage(Math.max(0, Number(e.target.value)))
              }
            />
          </label>

          <label>
            Data Transfer (GB)

            <input
              type="number"
              min="0"
              value={transfer}
              onChange={(e) =>
                setTransfer(Math.max(0, Number(e.target.value)))
              }
            />
          </label>

        </div>

      </section>

      {/* PROVIDER COST CARDS */}

      <section className="stats-grid">

        {savings.map((provider) => (

          <div
            className="metric-card"
            key={provider.name}
          >

            <div className="metric-top">

              <div className="metric-icon blue">
                <Cloud />
              </div>

              {provider.name === cheapest.name && (
                <span className="online-tag">
                  <Award size={13} />
                  Cheapest
                </span>
              )}

            </div>

            <p>{provider.name}</p>

            <h2>{money(provider.total)}</h2>

            <small>Estimated monthly cost</small>

            <div className="provider-savings">

              {provider.name === cheapest.name ? (

                <span className="best-savings">
                  <CheckCircle size={13} />
                  Lowest Cost Provider
                </span>

              ) : (

                <span>
                  <TrendingDown size={14} />
                  Save {money(provider.savingsAmount)}
                  {" "}({provider.savingsPercentage.toFixed(1)}%)
                  {" "}with {cheapest.short}
                </span>

              )}

            </div>

          </div>

        ))}

      </section>

      {/* SAVINGS OVERVIEW */}

      <section className="provider-savings-banner">

        <div className="provider-savings-icon">
          <TrendingDown size={27} />
        </div>

        <div className="provider-savings-content">
          <span>MAXIMUM POTENTIAL MONTHLY SAVINGS</span>

          <h2>{money(totalSavings)}</h2>

          <p>
            Choose {cheapest.name} instead of {expensive.name}
            {" "}and save approximately
            {" "}{totalSavingsPercentage.toFixed(1)}%.
          </p>
        </div>

        <div className="provider-savings-badge">
          <ArrowDownRight size={19} />
          {totalSavingsPercentage.toFixed(1)}%
        </div>

      </section>

      {/* CHART AND RECOMMENDATION */}

      <section className="content-grid">

        <div className="panel chart-panel">

          <div className="panel-heading">

            <div>
              <h3>Provider Cost Analysis</h3>
              <p>Estimated monthly expenditure</p>
            </div>

            <span className="panel-badge">
              INR / Month
            </span>

          </div>

          <div className="chart-area">

            <ResponsiveContainer width="100%" height={300}>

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
                  barSize={55}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* SMART RECOMMENDATION */}

        <div className="panel model-panel">

          <div className="panel-heading">

            <div>
              <h3>Smart Recommendation</h3>
              <p>Lowest estimated cost</p>
            </div>

          </div>

          <div className="recommendation">

            <CheckCircle size={25} />

            <div>

              <strong>{cheapest.name}</strong>

              <h3>{money(cheapest.total)}</h3>

              <p>
                This provider has the lowest estimated
                monthly cost for your current configuration.
              </p>

            </div>

          </div>

          <div className="scaling-cost-box highlighted">

            <span>Recommended Provider</span>

            <h2>{cheapest.short}</h2>

          </div>

          <div className="scaling-cost-box">

            <span>Potential Monthly Savings</span>

            <h2>{money(totalSavings)}</h2>

          </div>

        </div>

      </section>

      {/* DETAILED COST BREAKDOWN */}

      <section className="panel scenario-panel">

        <div className="panel-heading">

          <div>
            <h3>Detailed Cost Breakdown</h3>
            <p>
              Compare compute, storage and data transfer expenses.
            </p>
          </div>

        </div>

        <div className="provider-table-wrapper">

          <table className="provider-table">

            <thead>
              <tr>
                <th>Provider</th>
                <th>Compute</th>
                <th>Storage</th>
                <th>Transfer</th>
                <th>Total</th>
                <th>Savings</th>
              </tr>
            </thead>

            <tbody>

              {savings.map((provider) => (

                <tr key={provider.name}>

                  <td>
                    <strong>{provider.name}</strong>
                  </td>

                  <td>{money(provider.computeCost)}</td>

                  <td>{money(provider.storageCost)}</td>

                  <td>{money(provider.transferCost)}</td>

                  <td>
                    <strong>{money(provider.total)}</strong>
                  </td>

                  <td>

                    {provider.name === cheapest.name ? (

                      <span className="best-savings">
                        Best Price
                      </span>

                    ) : (

                      <span className="provider-table-saving">
                        {provider.savingsPercentage.toFixed(1)}%
                      </span>

                    )}

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </section>

      {/* COST NOTE */}

      <div className="chart-note">
        <Server size={15} />

        These are illustrative comparison estimates using
        configurable sample rates, not live AWS, Azure or
        Google Cloud quotations. Actual prices vary by region,
        instance type, discounts and usage.
      </div>

    </div>
  );
}

export default ProviderComparison;