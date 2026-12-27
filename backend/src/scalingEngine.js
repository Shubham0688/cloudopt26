const INSTANCE_CAPACITY = 100;
const INSTANCE_COST_PER_HOUR = 8;
const HOURS_PER_MONTH = 720;

function simulateScaling(data = {}) {
  const requestsPerSecond = Math.max(
    1,
    Number(data.requestsPerSecond) || 50
  );

  const workload = data.workload || "medium";

  const multipliers = {
    low: 0.5,
    medium: 1,
    high: 3
  };

  const multiplier = multipliers[workload] || 1;

  const currentInstances = Math.max(
    1,
    Math.ceil(requestsPerSecond / INSTANCE_CAPACITY)
  );

  const scaledRequests = Math.ceil(
    requestsPerSecond * multiplier
  );

  const recommendedInstances = Math.max(
    1,
    Math.ceil(scaledRequests / INSTANCE_CAPACITY)
  );

  const currentCost =
    currentInstances * INSTANCE_COST_PER_HOUR * HOURS_PER_MONTH;

  const scaledCost =
    recommendedInstances * INSTANCE_COST_PER_HOUR * HOURS_PER_MONTH;

  return {
    workload,
    originalRequests: requestsPerSecond,
    scaledRequests,
    currentInstances,
    recommendedInstances,
    additionalInstances: Math.max(
      0,
      recommendedInstances - currentInstances
    ),
    currentMonthlyCost: currentCost,
    scaledMonthlyCost: scaledCost,
    currency: "INR",
    status:
      recommendedInstances > currentInstances
        ? "Scale Up"
        : recommendedInstances < currentInstances
        ? "Scale Down"
        : "No Scaling Required"
  };
}

module.exports = { simulateScaling };