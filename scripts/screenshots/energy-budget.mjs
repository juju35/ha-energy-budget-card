// Renders the energy budget cards with a mock home and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/energy-budget.mjs
// Renders energy-budget-over, energy-budget-ok, energy-budget-exceeded, energy-budget-months, energy-budget-narrow,
// energy-budget-contract, energy-budget-contract-months, energy-budget-mini-over, energy-budget-mini-ok and
// energy-budget-mini-zoom, each with its -dark twin (the coin GIFs: animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stills the coin, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
await shoot({
  prefix: "energy-budget",
  tag: "energy-budget-card",
  shots: [
    ...["over", "ok", "exceeded"].flatMap((scene) => still(scene, { scene })),
    ...still("months", { scene: "over", open: ".fh" }),
    ...still("narrow", { scene: "over", width: 300 }),
    ...still("contract", { scene: "over", config: { contract_start: "2026-03-01", contract_budget: 880 } }),
    ...still("contract-months", { scene: "over", config: { contract_start: "2026-03-01", contract_budget: 880 }, open: ".fh" }),
  ],
  setup,
  ws: pageScript(),
});
await shoot({
  prefix: "energy-budget-mini",
  tag: "energy-budget-mini-card",
  shots: [...still("over", { scene: "over" }), ...still("ok", { scene: "ok" }), ...still("zoom", { scene: "over", open: ".zoom" })],
  setup,
  ws: pageScript(),
});
