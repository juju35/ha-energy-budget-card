// The mock home of the screenshots and animations: the Energy dashboard set up with a grid meter and its price
// (0.19 € a kWh), a budget helper (input_number, 120 €), and the recorder's daily changes of this month and monthly
// changes of the last twelve. The clock is fixed, so that a capture only changes when the card does.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-12-01T00:00:00Z" });

const NOW = new Date(2026, 11, 20, 15, 30).getTime();
const METER = "sensor.grid_energy";
const PRICE = 0.19;

// `scene`: ok (on track), over (over its pace, +9 % projected), exceeded (past the budget on the 20th).
const SCENES = { ok: 15.6, over: 21.9, exceeded: 34.2 };
// The months before this one, from December a year ago (kWh): a cold January over the budget.
const MONTHS = [610, 655, 540, 420, 300, 230, 205, 215, 240, 300, 420, 560];

// A day's kWh around `mean`: a weekly rhythm and some wobble, the same at every run.
const days = (mean) => Array.from({ length: 20 }, (_, i) => Math.round(mean * (1 + 0.16 * Math.sin(i * 0.9) + (i % 7 >= 5 ? 0.12 : -0.04)) * 10) / 10);

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async function (msg) {
    const d = this.__ws;
    if (!d) return null;
    if (msg.type === "energy/get_prefs") return d.prefs;
    if (msg.type !== "recorder/statistics_during_period") return null;
    const start = new Date(msg.start_time);
    const out = {};
    for (const id of msg.statistic_ids)
      out[id] = id !== d.meter ? [] : msg.period === "day"
        ? d.days.map((change, i) => ({ start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + i).getTime(), change }))
        : [...d.months, d.days.reduce((a, b) => a + b, 0)].map((change, i) => ({ start: new Date(start.getFullYear(), start.getMonth() + i, 1).getTime(), change }));
    return out;
  };
})();`;

export const setup = (s) => {
  const daily = days(SCENES[s.scene]);
  const total = 41362 + daily.reduce((a, b) => a + b, 0);
  return {
    hass: {
      language: "en",
      locale: { language: "en" },
      config: { currency: "EUR" },
      entities: {},
      states: {
        [METER]: st(METER, total.toFixed(1), { unit_of_measurement: "kWh", device_class: "energy", state_class: "total_increasing", friendly_name: "Grid energy" }),
        "input_number.energy_budget": st("input_number.energy_budget", "120", { min: 0, max: 500, step: 5, unit_of_measurement: "€", friendly_name: "Energy budget" }),
      },
      __ws: {
        meter: METER,
        prefs: { energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: METER, stat_cost: null, entity_energy_price: null, number_energy_price: PRICE }] }] },
        days: daily,
        months: MONTHS,
      },
    },
    config: { budget_entity: "input_number.energy_budget", ...s.config },
    open: s.open,
  };
};
