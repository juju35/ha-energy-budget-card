// A mock Home Assistant with the Energy dashboard set up: a grid meter (kWh) and its price, a budget helper
// (input_number), and callWS answering the Energy dashboard's settings and the recorder's daily and monthly changes.
export const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });

export const DAY = 24 * 3.6e6;
export const METER = "sensor.grid_energy";

// `daily`: the kWh of each day of this month so far (today last); `months`: the kWh of the twelve months before this
// one (oldest first): this month a year ago first.
export const makeHass = ({ now = Date.now(), daily = Array(20).fill(10.3), months = [420, 650, 300, 250, 210, 190, 200, 230, 270, 330, 390, 440], price = 0.19, prefs = true, ws = true, ...overrides } = {}) => {
  const hass = {
    language: "en",
    locale: { language: "en" },
    config: { currency: "EUR" },
    themes: { darkMode: false },
    entities: {},
    states: {
      [METER]: st(METER, "41362.4", { unit_of_measurement: "kWh", device_class: "energy", state_class: "total_increasing", friendly_name: "Grid energy" }),
      "input_number.energy_budget": st("input_number.energy_budget", "120", { min: 0, max: 500, step: 5, friendly_name: "Energy budget" }),
    },
    calls: [],
    ws: [],
    callService(domain, service, data) {
      this.calls.push([domain, service, data]);
    },
    ...overrides,
  };
  if (ws)
    hass.callWS = async (msg) => {
      hass.ws.push(msg);
      if (msg.type === "energy/get_prefs") return prefs ? { energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: METER, stat_cost: null, entity_energy_price: null, number_energy_price: price }] }] } : null;
      if (msg.type !== "recorder/statistics_during_period") return null;
      const start = new Date(msg.start_time);
      const out = {};
      for (const id of msg.statistic_ids) {
        if (id !== METER) {
          out[id] = [];
          continue;
        }
        out[id] =
          msg.period === "day"
            ? daily.map((change, i) => ({ start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + i).getTime(), change }))
            : [...months, daily.reduce((a, b) => a + b, 0)].map((change, i) => ({ start: new Date(start.getFullYear(), start.getMonth() + i, 1).getTime(), change }));
      }
      return out;
    };
  return hass;
};
