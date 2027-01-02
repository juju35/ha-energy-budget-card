// ── Budget ───────────────────────────────────────────────────────────────────
// The month's budget, its sources and statistics: shared by the full and the mini card, and read by the tests.
export const EB_DAY = 24 * 3.6e6;
// The months of the year by month section: this one and the eleven before.
export const EB_MONTHS = 12;

// A state's number (null when unavailable, unknown or not a number).
export const ebNum = (st) => {
  if (!st || ["unavailable", "unknown", ""].includes(st.state)) return null;
  const v = Number(st.state);
  return Number.isFinite(v) ? v : null;
};

// The month of `t` in `tz`, `add` months later: its first midnight, the next month's, its length in days, its year and
// month (0–11).
export const ebMonth = (t, tz, add = 0) => {
  const p = rcParts(t, tz);
  const start = rcWall(p.y, p.mo + add, 1, 0, 0, tz);
  const end = rcWall(p.y, p.mo + add + 1, 1, 0, 0, tz);
  const q = rcParts(start, tz);
  return { start, end, days: Math.round((end - start) / EB_DAY), y: q.y, mo: q.mo };
};

// A number from the config: itself, or the state of the entity it names (an input_number, a number, a sensor).
export const ebValue = (hass, v) => {
  if (v == null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = String(v).trim();
  if (/^[a-z_]+\.[\w-]+$/.test(s)) return ebNum(hass.states[s]);
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

// The budget: `budget_entity` (an input_number or a number, then « Change the budget » opens it), else `budget`.
export const ebBudget = (hass, config) => {
  const v = ebValue(hass, config.budget_entity || config.budget);
  return v != null && v > 0 ? v : null;
};

// What the card reads: the energy statistics (kWh), the cost statistics (money) and the price of a kWh. From the config
// (`energy`, `cost`, `price_entity` or `price`), else from the Energy dashboard's grid consumption (`energy/get_prefs`), else the first
// energy meter of the home.
export const ebSources = (hass, config, prefs) => {
  const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).filter((x) => typeof x === "string" && x);
  let energy = list(config.energy);
  let cost = list(config.cost);
  let price = config.price_entity || config.price || null;
  if (!energy.length && !cost.length) {
    const flows = (prefs?.energy_sources || []).filter((s) => s.type === "grid").flatMap((s) => s.flow_from || []);
    energy = flows.map((f) => f.stat_energy_from).filter(Boolean);
    const costs = flows.map((f) => f.stat_cost).filter(Boolean);
    // The costs only when every meter has one, else the price for all.
    if (costs.length && costs.length === energy.length) cost = costs;
    price ??= flows.map((f) => f.entity_energy_price || f.number_energy_price).find((x) => x != null) ?? null;
    if (!energy.length && !prefs) {
      const meter = Object.values(hass.states || {}).find((s) => s.entity_id.startsWith("sensor.") && s.attributes?.device_class === "energy" && s.attributes?.state_class === "total_increasing");
      if (meter) energy = [meter.entity_id];
    }
  }
  const money = cost.length > 0 || ebValue(hass, price) != null;
  return { energy, cost, price, money };
};

// The statistics' rows summed by period start: `{ [start]: change }`, for the given ids.
export const ebSum = (res, ids) => {
  const out = new Map();
  for (const id of ids)
    for (const r of res?.[id] || []) {
      const t = typeof r.start === "number" ? r.start : new Date(r.start).getTime();
      if (r.change == null) continue;
      const v = Number(r.change);
      if (Number.isFinite(v)) out.set(t, (out.get(t) || 0) + v);
    }
  return out;
};

// Each period's energy (kWh) and amount (in the budget's unit: money, or kWh without a price or a cost), by start.
export const ebRows = (res, src, price) => {
  const kwh = ebSum(res, src.energy);
  const cost = src.cost.length ? ebSum(res, src.cost) : null;
  const starts = [...new Set([...kwh.keys(), ...(cost?.keys() || [])])].sort((a, b) => a - b);
  return starts.map((t) => {
    const e = kwh.has(t) ? kwh.get(t) : null;
    const amount = cost ? (cost.get(t) ?? null) : src.money ? (e == null || price == null ? null : e * price) : e;
    return { t, kwh: e, amount };
  });
};

// The Intl formats, made once per language and options (a render formats many numbers).
export const ebIntlCache = new Map();
export const ebIntl = (Kind, lang, opts) => {
  const key = `${Kind.name}|${lang}|${JSON.stringify(opts)}`;
  if (!ebIntlCache.has(key)) ebIntlCache.set(key, new Kind(lang, opts));
  return ebIntlCache.get(key);
};

// The contract period running now (yearly settlement of monthly installments): `contract_start` (« 2026-03-01 » or
// « 2026-03 », its first month; the day is not read) and `contract_months` (12 by default, 1 to 24) repeated until
// the period holding today. `{ start, end, n, i }`: its first midnight, the next period's, its length in months and
// this month's place in it (1 to n). Null without a start, with a start not read, or before the contract starts.
export const ebContract = (config, now, tz) => {
  const m = /^(\d{4})-(\d{1,2})/.exec(String(config?.contract_start ?? "").trim());
  if (!m) return null;
  const first = Number(m[1]) * 12 + Number(m[2]) - 1;
  const n = Math.min(24, Math.max(1, Math.round(Number(config.contract_months) || 12)));
  const p = rcParts(now, tz);
  const since = p.y * 12 + p.mo - first;
  if (since < 0 || Number(m[2]) < 1 || Number(m[2]) > 12) return null;
  const i = since % n;
  return { start: ebMonth(now, tz, -i).start, end: ebMonth(now, tz, n - i).start, n, i: i + 1 };
};

// How a year's spending spreads over its months, January to December (`contract_profile`), for the months to come that
// no year before tells: `heating` is a home heated with electricity in a temperate climate of the northern hemisphere;
// or twelve numbers of your own (shares, or the amounts expected: only their proportions count). Null when flat.
export const EB_HEATING = [16, 14, 11, 8, 5, 4, 4, 4, 4, 6, 10, 14];
export const ebProfile = (v) => {
  if (v === "heating") return EB_HEATING;
  if (!Array.isArray(v) || v.length !== 12) return null;
  const list = v.map(Number);
  return list.every((x) => Number.isFinite(x) && x >= 0) && list.some((x) => x > 0) ? list : null;
};

// The contract period's figures. `byMonth`: the months' rows by y * 12 + month; `spent` and `projected`: this month's.
// A month gone counts what it cost; this month its projection; a month to come what the same month cost a year
// before, else the average of the months known in the period — or, with a `profile`, its share of the year in proportion
// to what the months known, before the period too, and this one as projected cost for theirs. The period's budget:
// `total` (contract_budget), else the monthly budget times the period's months. `months`: each month of the period,
// `forecast` for those to come.
export const ebContractYear = (period, { now, tz, byMonth, spent, projected, budget, total, profile = null }) => {
  if (!period) return null;
  const key = (m) => m.y * 12 + m.mo;
  // The oldest month known tells nothing of a whole month: the meter may have started in the middle of it.
  const oldest = Math.min(...byMonth.keys());
  const yearBefore = (add) => {
    const k = key(ebMonth(now, tz, add - 12));
    // A year from now (a period over twelve months): this month as projected, not so far.
    if (add === 12) return projected;
    return k > oldest ? (byMonth.get(k)?.amount ?? null) : null;
  };
  const months = Array.from({ length: period.n }, (_, k) => {
    const m = ebMonth(now, tz, k - period.i + 1);
    const mo = m.mo;
    if (k < period.i - 1) return { t: m.start, mo, v: byMonth.get(key(m))?.amount ?? null };
    if (k === period.i - 1) return { t: m.start, mo, v: spent, now: true };
    return { t: m.start, mo, v: yearBefore(k - period.i + 1), forecast: true };
  });
  const known = months.filter((m) => !m.forecast && !m.now && m.v != null).map((m) => m.v);
  const avg = (known.length ? known.reduce((a, b) => a + b, 0) : projected) / (known.length || 1);
  // What a whole year costs, by the profile: from the months known before this one, in the period or not, and this one as
  // projected; not the oldest, unless the period counts it already.
  const today = ebMonth(now, tz);
  const first = key(ebMonth(period.start, tz));
  const real = [...byMonth].filter(([k, r]) => k < key(today) && r.amount != null && (k >= first || k > oldest)).map(([k, r]) => [k % 12, r.amount]);
  real.push([today.mo, projected]);
  const share = profile ? real.reduce((a, [mo]) => a + profile[mo], 0) : 0;
  const unit = share > 0 ? real.reduce((a, [, v]) => a + v, 0) / share : null;
  const guess = (m) => (unit == null ? avg : unit * profile[m.mo]);
  let sofar = 0;
  let proj = 0;
  for (const m of months) {
    if (m.now) {
      sofar += spent;
      proj += projected;
    } else if (m.forecast) {
      m.v ??= guess(m);
      proj += m.v;
    } else {
      sofar += m.v ?? 0;
      proj += m.v ?? guess(m);
    }
  }
  const sum = total != null && total > 0 ? total : budget != null ? budget * period.n : null;
  const state = sum == null ? "no_budget" : sofar > sum ? "exceeded" : proj > sum * 1.005 ? "over_pace" : "on_track";
  return { ...period, months, spent: sofar, projected: proj, budget: sum, state, pct: sum ? Math.round((proj / sum - 1) * 100) : null };
};
