/**
 * Live Tempo Timesheets vs. ForgeWorklog Ledger Savings Calculator.
 *
 * Tempo reference rates sourced from live Atlassian Marketplace API v2
 * (/rest/2/addons/is.origo.jira.tempo-plugin/pricing/cloud/live):
 *   - <= 10 users: $10.00/mo flat
 *   - 11–100 users: $5.99/user/mo
 *   - 101–250 users: $4.21/user/mo
 *   - 251–1000 users: $1.99/user/mo
 */

export function estimateTempoMonthlyUsd(seats) {
  const n = Math.max(1, Math.trunc(Number(seats) || 1));
  if (n <= 10) return 10.0;
  if (n <= 100) return Number((n * 5.99).toFixed(2));
  if (n <= 250) return Number((n * 4.21).toFixed(2));
  return Number((n * 1.99).toFixed(2));
}

export function estimateForgeWorklogMonthlyUsd(seats, billingCycle = "monthly") {
  const n = Math.max(1, Math.trunc(Number(seats) || 1));
  let monthly = 0;
  let tierName = "Free (1–10 users)";
  if (n <= 10) {
    monthly = 0;
  } else if (n <= 100) {
    monthly = Number((n * 1.9).toFixed(2));
    tierName = "11–100 users ($1.90/user)";
  } else if (n <= 250) {
    monthly = Number((n * 1.25).toFixed(2));
    tierName = "101–250 users ($1.25/user)";
  } else if (n <= 1000) {
    monthly = Number((n * 0.8).toFixed(2));
    tierName = "251–1,000 users ($0.80/user)";
  } else {
    monthly = Number((n * 0.5).toFixed(2));
    tierName = "1,001+ users (Enterprise)";
  }
  const effectiveMonthly = billingCycle === "annual" ? Number(((monthly * 10) / 12).toFixed(2)) : monthly;
  return { tierName, monthlyUsd: effectiveMonthly };
}

function fmtUsd(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function bindCalculator() {
  if (typeof document === "undefined") return;
  const seatSlider = document.getElementById("seat-slider");
  const seatOutput = document.getElementById("seat-count-display");
  const tempoOut = document.getElementById("tempo-monthly-cost");
  const fwlOut = document.getElementById("fwl-monthly-cost");
  const fwlTier = document.getElementById("fwl-tier-name");
  const monthlySavingsOut = document.getElementById("monthly-savings");
  const annualSavingsOut = document.getElementById("annual-savings");
  const pctSavingsOut = document.getElementById("pct-savings");
  const btnMonthly = document.getElementById("cycle-monthly");
  const btnAnnual = document.getElementById("cycle-annual");

  if (!seatSlider) return;

  let cycle = "monthly";

  function update() {
    const seats = Number(seatSlider.value);
    const tempoMonthly = estimateTempoMonthlyUsd(seats);
    const fwl = estimateForgeWorklogMonthlyUsd(seats, cycle);
    const monthlySave = Math.max(0, tempoMonthly - fwl.monthlyUsd);
    const annualSave = monthlySave * 12;
    const pctSave = tempoMonthly > 0 ? Math.round((monthlySave / tempoMonthly) * 100) : 0;

    seatOutput.textContent = `${seats} Jira users`;
    tempoOut.textContent = `${fmtUsd(tempoMonthly)}/mo`;
    fwlOut.textContent = `${fmtUsd(fwl.monthlyUsd)}/mo`;
    fwlTier.textContent = fwl.tierName;
    monthlySavingsOut.textContent = `${fmtUsd(monthlySave)}/mo`;
    annualSavingsOut.textContent = `${fmtUsd(annualSave)}/year`;
    pctSavingsOut.textContent = `${pctSave}% lower than legacy per-seat pricing`;
  }

  seatSlider.addEventListener("input", update);
  btnMonthly.addEventListener("click", () => {
    cycle = "monthly";
    btnMonthly.classList.add("active");
    btnAnnual.classList.remove("active");
    update();
  });
  btnAnnual.addEventListener("click", () => {
    cycle = "annual";
    btnAnnual.classList.add("active");
    btnMonthly.classList.remove("active");
    update();
  });

  update();
}

bindCalculator();
