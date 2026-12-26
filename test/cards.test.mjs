import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass, METER, st } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const NOW = new Date(2026, 11, 20, 15, 30).getTime();
const eb = load({ now: NOW });
const { cards } = eb;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = async () => {
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0));
};

// A card whose shadow root answers every selector with nodes recording their click listeners; the Energy dashboard's
// settings and the statistics fetched (callWS) before the test reads it.
const make = async (tag, config, hass = makeHass({ now: NOW })) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  return { card, nodes, html: () => card.shadowRoot.innerHTML };
};
// 20.6 kWh a day at 0.19 €: 412 kWh and 78.28 € on the 20th, 123.5 € projected for 31 days.
const DAILY = Array(20).fill(20.6);

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["energy-budget-card", "energy-budget-mini-card"]) {
    assert.ok(eb.customElements.get(tag), tag);
    assert.ok(eb.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(eb.window.customCards.map((c) => c.type)), ["energy-budget-card", "energy-budget-mini-card"]);
  assert.deepEqual(json(cards["energy-budget-card"].getStubConfig()), { budget: 100 });
});

test("the month: its first midnight, the next one and its length, in the home's zone", () => {
  const m = eb.ebMonth(NOW);
  assert.equal(m.start, new Date(2026, 11, 1).getTime());
  assert.equal(m.end, new Date(2027, 0, 1).getTime());
  assert.equal(m.days, 31);
  assert.equal(eb.ebMonth(new Date(2026, 1, 10).getTime()).days, 28);
  assert.equal(eb.ebMonth(NOW, undefined, -12).start, new Date(2025, 11, 1).getTime(), "a year ago");
  const nz = eb.ebMonth(Date.UTC(2026, 11, 31, 12), "Pacific/Auckland");
  assert.equal(new Date(nz.start).toISOString(), "2026-12-31T11:00:00.000Z", "already January in Auckland");
  assert.equal(nz.days, 31);
});

test("sources: the config wins, else the Energy dashboard's grid meters, its costs only when every meter has one", () => {
  const h = makeHass({ now: NOW });
  const prefs = { energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: "sensor.a", stat_cost: "sensor.a_cost" }, { stat_energy_from: "sensor.b", number_energy_price: 0.2 }] }] };
  assert.deepEqual(json(eb.ebSources(h, {}, prefs)), { energy: ["sensor.a", "sensor.b"], cost: [], price: 0.2, money: true });
  prefs.energy_sources[0].flow_from[1].stat_cost = "sensor.b_cost";
  assert.deepEqual(json(eb.ebSources(h, {}, prefs).cost), ["sensor.a_cost", "sensor.b_cost"]);
  assert.deepEqual(json(eb.ebSources(h, { energy: "sensor.x" }, prefs)), { energy: ["sensor.x"], cost: [], price: null, money: false }, "kWh without a price");
  assert.equal(eb.ebSources(h, { energy: "sensor.x", price_entity: "input_number.energy_budget" }, prefs).money, true);
  assert.deepEqual(json(eb.ebSources(h, {}, null).energy), [METER], "no settings: the home's first energy meter");
});

test("rows: the energy and its amount by period, priced, from the costs, or in kWh", () => {
  const res = { "sensor.a": [{ start: 1, change: 10 }, { start: 2, change: 5 }], "sensor.b": [{ start: 1, change: 2 }], "sensor.c": [{ start: 1, change: 3.5 }] };
  assert.deepEqual(json(eb.ebRows(res, { energy: ["sensor.a", "sensor.b"], cost: [], money: true }, 0.25)), [
    { t: 1, kwh: 12, amount: 3 },
    { t: 2, kwh: 5, amount: 1.25 },
  ]);
  assert.deepEqual(json(eb.ebRows(res, { energy: ["sensor.a"], cost: ["sensor.c"], money: true }, null)), [
    { t: 1, kwh: 10, amount: 3.5 },
    { t: 2, kwh: 5, amount: null },
  ]);
  assert.equal(eb.ebRows(res, { energy: ["sensor.b"], cost: [], money: false }, null)[0].amount, 2);
  assert.equal(eb.ebBudget(makeHass(), { budget: 90, budget_entity: "input_number.energy_budget" }), 120, "the entity wins");
  assert.equal(eb.ebBudget(makeHass(), { budget: 0 }), null);
});

test("full card over its pace: the pill, the gauge, the projection, what is left per day, the tiles", async () => {
  const hass = makeHass({ now: NOW, daily: DAILY });
  const { html } = await make("energy-budget-card", { budget: 120 }, hass);
  const h = html();
  assert.match(h, /<ha-card class="lvl-over_pace">/);
  assert.match(h, /class="bpt">Over budget \+3 %</);
  assert.match(h, /Day 20 of 31/);
  assert.match(h, /class="gv">€78</);
  assert.match(h, /of €120/);
  assert.match(h, /Projected for December<\/span><span class="sv">€124</);
  assert.match(h, /\+€4 over the budget/);
  assert.match(h, /Per day left<\/span><span class="sv">€3\.48</);
  assert.match(h, /412 kWh · €78/);
  assert.match(h, /vs last December/);
  assert.match(h, /December so far/);
  assert.match(h, /41,362/, "the meter's reading on its screen");
  assert.doesNotMatch(h, /class="coin"/, "no coin over the pace");
  assert.match(h, /1 month over/, "January at 440 kWh, over the budget");
  assert.doesNotMatch(h, /class="mbs"/, "the months folded");
  const types = hass.ws.map((m) => `${m.type}${m.period ? `/${m.period}` : ""}`);
  assert.deepEqual(types, ["energy/get_prefs", "recorder/statistics_during_period/day", "recorder/statistics_during_period/month"]);
  assert.equal(hass.ws[1].start_time, new Date(2026, 11, 1).toISOString());
  assert.equal(hass.ws[2].start_time, new Date(2025, 11, 1).toISOString());
  assert.deepEqual(json(hass.ws[1].units), { energy: "kWh" });
});

test("on track: green, the coin dropping into the piggy bank, under the budget", async () => {
  const { html } = await make("energy-budget-card", { budget: 120 }, makeHass({ now: NOW, daily: Array(20).fill(10) }));
  const h = html();
  assert.match(h, /lvl-on_track/);
  assert.match(h, /class="bpt">On track</);
  assert.match(h, /class="coin"/);
  assert.match(h, /<animate /);
  assert.match(h, /under the budget/);
  const still = await make("energy-budget-card", { budget: 120, animations: false }, makeHass({ now: NOW, daily: Array(20).fill(10) }));
  assert.doesNotMatch(still.html(), /<animate /);
});

test("exceeded: red, no money left per day", async () => {
  const { html } = await make("energy-budget-card", { budget: 120 }, makeHass({ now: NOW, daily: Array(20).fill(40) }));
  const h = html();
  assert.match(h, /lvl-exceeded/);
  assert.match(h, /Budget exceeded \+27 %/);
  assert.match(h, /Budget used up/);
});

test("the twelve months fold open and back with a click elsewhere", async () => {
  const { card, nodes, html } = await make("energy-budget-card", { budget: 120 }, makeHass({ now: NOW, daily: DAILY }));
  nodes[".fh"].listeners.click({ stopPropagation() {} });
  assert.match(html(), /class="mbs"/);
  assert.equal((html().match(/class="mb[ "]/g) || []).length, 12);
  assert.match(html(), /class="mb over"/);
  card._onFold({ composedPath: () => [] });
  assert.doesNotMatch(html(), /class="mbs"/);
});

test("the budget's entity: read, and « Change the budget » opens it", async () => {
  const { html } = await make("energy-budget-card", { budget_entity: "input_number.energy_budget" }, makeHass({ now: NOW, daily: DAILY }));
  assert.match(html(), /of €120/);
  assert.match(html(), /data-id="input_number.energy_budget"/);
  assert.match(html(), /Change the budget/);
});

test("without a budget, without a meter, without statistics", async () => {
  const none = await make("energy-budget-card", {}, makeHass({ now: NOW, daily: DAILY }));
  assert.match(none.html(), /lvl-no_budget/);
  assert.match(none.html(), /Set a monthly budget/);
  const h = makeHass({ now: NOW, prefs: false });
  delete h.states[METER];
  assert.match((await make("energy-budget-card", { budget: 100 }, h)).html(), /No energy meter found/);
  const offline = makeHass({ now: NOW });
  offline.callWS = async () => {
    throw new Error("no");
  };
  assert.match((await make("energy-budget-card", { budget: 100, energy: METER }, offline)).html(), /lvl-offline/);
});

test("in kWh without a price; the meter of the config read without the Energy dashboard", async () => {
  const hass = makeHass({ now: NOW, daily: DAILY });
  const { html } = await make("energy-budget-card", { budget: 600, energy: METER }, hass);
  assert.match(html(), /class="gv">412 kWh</);
  assert.match(html(), /of 600 kWh/);
  assert.ok(!hass.ws.some((m) => m.type === "energy/get_prefs"));
});

test("days and months in the home's zone", async () => {
  // 31 December, 13:00 UTC: already 1 January in Auckland.
  const t = Date.UTC(2026, 11, 31, 13);
  const nz = load({ now: t });
  const hass = makeHass({ now: t, daily: [5] });
  hass.config.time_zone = "Pacific/Auckland";
  const card = new nz.cards["energy-budget-card"]();
  card.attachShadow();
  card.setConfig({ type: "custom:energy-budget-card", budget: 120 });
  card.hass = hass;
  await settle();
  assert.match(card.shadowRoot.innerHTML, /Day 1 of 31/);
  assert.equal(hass.ws[1].start_time, "2026-12-31T11:00:00.000Z");
});

test("the statistics are fetched once, then again on the timer", async () => {
  const hass = makeHass({ now: NOW, daily: DAILY });
  const { card } = await make("energy-budget-card", { budget: 120 }, hass);
  const n = hass.ws.length;
  card.hass = { ...hass };
  card.hass = { ...hass };
  await settle();
  assert.equal(hass.ws.length, n);
  card.connectedCallback();
  eb.window.tick();
  await settle();
  assert.equal(hass.ws.length, n + 2);
  card.disconnectedCallback();
});

test("mini card: the banner alone, its pill; the title escaped", async () => {
  const { html } = await make("energy-budget-mini-card", { budget: 120, title: '<b id="x">' }, makeHass({ now: NOW, daily: DAILY }));
  const h = html();
  assert.match(h, /class="lvl-over_pace bn"/);
  assert.match(h, /Over budget \+3 %/);
  assert.doesNotMatch(h, /class="gauge"/);
  assert.doesNotMatch(h, /<b id="x">/);
  assert.match(h, /&lt;b id=&quot;x&quot;&gt;/);
});

test("a state's number, a value from the config", () => {
  assert.equal(eb.ebNum(st("sensor.x", "unavailable")), null);
  assert.equal(eb.ebNum(st("sensor.x", "3.5")), 3.5);
  const h = makeHass();
  assert.equal(eb.ebValue(h, "input_number.energy_budget"), 120);
  assert.equal(eb.ebValue(h, "0.21"), 0.21);
  assert.equal(eb.ebValue(h, null), null);
});

test("the contract period: the one running now, repeated from its start", () => {
  const p = json(eb.ebContract({ contract_start: "2025-03-01" }, NOW));
  assert.deepEqual(p, { start: new Date(2026, 2, 1).getTime(), end: new Date(2027, 2, 1).getTime(), n: 12, i: 10 });
  assert.equal(eb.ebContract({ contract_start: "2026-12", contract_months: 6 }, NOW).i, 1);
  assert.equal(eb.ebContract({ contract_start: "2026-10-15", contract_months: 2 }, NOW).i, 1, "a new period every two months");
  assert.equal(eb.ebContract({ contract_start: "2027-01-01" }, NOW), null, "not started yet");
  assert.equal(eb.ebContract({ contract_start: "soon" }, NOW), null);
  assert.equal(eb.ebContract({}, NOW), null);
});

test("the contract period's figures: months gone, this month projected, months to come as a year before", () => {
  const byMonth = new Map([
    [2026 * 12 + 2, { amount: 50 }],
    [2026 * 12 + 0, { amount: 90 }],
    [2025 * 12 + 11, { amount: 7 }],
  ]);
  const period = eb.ebContract({ contract_start: "2026-03", contract_months: 12 }, NOW);
  const k = eb.ebContractYear(period, { now: NOW, byMonth, spent: 40, projected: 60, budget: 70, total: null });
  assert.equal(k.months.length, 12);
  assert.equal(k.spent, 50 + 40, "only March known before December");
  // March 50, April to November unknown (the average 50), December 60, January 90 (a year before), February 50.
  assert.equal(k.projected, 50 + 8 * 50 + 60 + 90 + 50);
  assert.equal(k.budget, 840);
  assert.equal(k.state, "on_track");
  assert.ok(k.months.at(-1).forecast && k.months[9].now);
  assert.equal(eb.ebContractYear(period, { now: NOW, byMonth, spent: 40, projected: 60, budget: 70, total: 600 }).state, "over_pace");
});

test("the contract's profile: the months to come weighed by season, a year before still first", () => {
  const period = eb.ebContract({ contract_start: "2026-12" }, NOW);
  const run = (profile, byMonth = new Map()) => eb.ebContractYear(period, { now: NOW, byMonth, spent: 60, projected: 98, budget: 60, total: null, profile: eb.ebProfile(profile) });
  assert.equal(Math.round(run("flat").projected), 98 * 12, "flat: December twelve times");
  assert.equal(Math.round(run("heating").projected), 700, "98 for 14 % of the year");
  assert.deepEqual(json(run("heating").months.slice(1, 3).map((m) => Math.round(m.v))), [112, 98]);
  const known = run("heating", new Map([[2025 * 12 + 11, { amount: 0 }], [2026 * 12 + 0, { amount: 90 }]]));
  assert.equal(known.months[1].v, 90, "January as a year before");
  assert.equal(Math.round(known.projected), Math.round(98 + 90 + ((90 + 98) / 30) * 70), "January and December: 30 % of the year");
  assert.equal(Math.round(run([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2]).projected), 98 + 11 * 49, "shares of your own");
  for (const bad of [undefined, "flat", "summer", [1, 2], Array(12).fill(0), [...Array(11).fill(1), "x"]]) assert.equal(eb.ebProfile(bad), null);
  // The months known before the period weigh in, but for the oldest (the meter may have started in it).
  const before = new Map([[2026 * 12 + 8, { amount: 3 }], [2026 * 12 + 9, { amount: 60 }], [2026 * 12 + 10, { amount: 82 }]]);
  assert.equal(Math.round(run("heating", before).projected), Math.round(98 + 60 + 82 + ((60 + 82 + 98) / 30) * 70), "October, November and December: 30 % of the year");
  assert.equal(Math.round(run("heating", before).months[9].v), 32, "September, the oldest: 4 % of the year rather than its 3");
  assert.equal(Math.round(run("flat", before).projected), 98 * 10 + 60 + 82);
  const long = eb.ebContractYear(eb.ebContract({ contract_start: "2026-12", contract_months: 13 }, NOW), { now: NOW, byMonth: new Map([[2026 * 12 + 11, { amount: 60 }]]), spent: 60, projected: 98, budget: 60, total: null });
  assert.equal(long.months[12].v, 98, "this month a year from now: as projected, not so far");
  // No share for the months known (a profile at 0 in December): the average again.
  assert.equal(Math.round(run([...Array(11).fill(1), 0]).projected), 98 * 12);
});

test("the card shows the contract period and unfolds the contract's months", async () => {
  const { html, nodes } = await make("energy-budget-card", { budget: 120, contract_start: "2026-03-01" }, makeHass({ now: NOW, daily: DAILY }));
  assert.match(html(), /Contract period/);
  assert.match(html(), /Mar 2026 – Feb 2027 · month 10 of 12/);
  assert.match(html(), /Spent since Mar 1/);
  assert.match(html(), /Contract months/);
  nodes[".fh"].listeners.click({ stopPropagation() {} });
  assert.match(html(), /class="mb fc"/, "the months to come, forecast");
  const off = await make("energy-budget-card", { budget: 120, contract_start: "2026-03-01", show_contract: false }, makeHass({ now: NOW, daily: DAILY }));
  assert.doesNotMatch(off.html(), /Contract period/);
  assert.match(off.html(), /Last 12 months/);
});
