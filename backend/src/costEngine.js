const RATE_CARD = {
  compute: {
    small: { price: 4, capacity: 100 },
    medium: { price: 8, capacity: 200 },
    large: { price: 16, capacity: 400 }
  },
  paas: {
    price: 6,
    capacity: 150
  },
  saas: {
    price: 150
  },
  storage: 2,
  transfer: 5,
  onPremise: {
    hardware: 240000,
    life: 36,
    maintenance: 3000
  }
};

// Calculate cloud costs
function calculateCosts(data = {}) {
  const users = Math.max(1, Number(data.users) || 100);
  const requestsPerSecond = Math.max(
    1,
    Number(data.requestsPerSecond) || 50
  );
  const storageGB = Math.max(0, Number(data.storageGB) || 10);
  const transferGB = Math.max(0, Number(data.transferGB) || 10);

  const hours = 720;

  const storageCost = storageGB * RATE_CARD.storage;
  const transferCost = transferGB * RATE_CARD.transfer;

  const computeInstances = Math.max(
    1,
    Math.ceil(requestsPerSecond / RATE_CARD.compute.small.capacity)
  );

  const computeCost =
    computeInstances * RATE_CARD.compute.small.price * hours;

  const paasCost = RATE_CARD.paas.price * hours;

  const saasCost = users * RATE_CARD.saas.price;

  const onPremiseCost =
    RATE_CARD.onPremise.hardware / RATE_CARD.onPremise.life +
    RATE_CARD.onPremise.maintenance;

  return {
    compute: {
      monthlyCost: computeCost + storageCost + transferCost,
      instances: computeInstances
    },

    paas: {
      monthlyCost: paasCost + storageCost + transferCost
    },

    saas: {
      monthlyCost: saasCost
    },

    onPremise: {
      monthlyCost: onPremiseCost + storageCost + transferCost
    },

    currency: "INR"
  };
}

// Smart cloud recommendation
function getRecommendation(costs) {
  const options = [
    {
      name: "IaaS",
      cost: costs.compute.monthlyCost
    },
    {
      name: "PaaS",
      cost: costs.paas.monthlyCost
    },
    {
      name: "SaaS",
      cost: costs.saas.monthlyCost
    },
    {
      name: "On-Premise",
      cost: costs.onPremise.monthlyCost
    }
  ];

  options.sort((a, b) => a.cost - b.cost);

  const best = options[0];

  const descriptions = {
    IaaS: "Best for users who need control over virtual machines and infrastructure.",

    PaaS: "Best for developers who want to build and deploy applications quickly.",

    SaaS: "Best for users who want ready-to-use software.",

    "On-Premise": "Best for organizations that need complete infrastructure control."
  };

  return {
    recommendedModel: best.name,
    estimatedMonthlyCost: best.cost,
    currency: "INR",
    reason: descriptions[best.name],
    alternatives: options.slice(1)
  };
}

// Export all functions
module.exports = {
  calculateCosts,
  getRecommendation,
  RATE_CARD
};