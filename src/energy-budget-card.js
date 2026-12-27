/**
 * energy-budget-card / energy-budget-mini-card: a monthly energy budget, illustrated. What is spent so far, the
 * projection for the month and what is left per day, the month's curve against the budget's pace, and the last twelve
 * months.
 * https://github.com/juju35/ha-energy-budget-card
 */

// The statistics are fetched again every 15 minutes (the recorder compiles them every hour, at 5 past and so on).
const EB_REFRESH = 15 * 60 * 1000;
// One loop of the coin dropping into the piggy bank (s).
const EB_LOOP = 3;

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 230 × 80, drawn to the banner's right edge, in a room. A wall calendar of the month
// (the days gone crossed out, today circled), the meter cupboard with its door open (the electricity meter, its
// screen showing the meter's reading, the breakers), a shelf with the piggy bank, the coins left (fewer as the month
// is spent) and the bill, a pendant lamp. While the month is on track a coin drops into the piggy bank (animated). By
// night (the dark theme) the room is dimmed, the lamp and the meter's screen lit.
const ebScene = ({ night, day, days, reading, left, state, animate, uid }) => {
  const g = (id, a, b) => `<linearGradient id="eb${uid}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const cells = Array.from({ length: days }, (_, i) => {
    const x = (13 + (i % 7) * 5.1).toFixed(1);
    const y = 27 + Math.floor(i / 7) * 5.2;
    const past = i < day - 1;
    return `<rect x="${x}" y="${y}" width="3.4" height="3.4" rx=".5" fill="${i < day ? "#e4ece6" : "#f3f4f5"}"/>${past ? `<path d="M${x} ${y} l3.4 3.4" stroke="#9aa79f" stroke-width=".5"/>` : ""}`;
  }).join("");
  const ti = Math.max(0, Math.min(days, day) - 1);
  const today = `<circle cx="${(13 + (ti % 7) * 5.1 + 1.7).toFixed(1)}" cy="${(27 + Math.floor(ti / 7) * 5.2 + 1.7).toFixed(1)}" r="3.1" fill="none" stroke="#d64545" stroke-width=".8"/>`;
  const breakers = [69, 74, 79, 84, 89, 94, 99, 104, 109]
    .map((x, k) => `<rect x="${x}" y="48" width="4.6" height="13" rx=".6" fill="#f7f7f5" stroke="#b3bac3" stroke-width=".5"/><rect x="${x + 1.3}" y="${k % 3 ? 51 : 54}" width="2" height="3" rx=".4" fill="${k === 0 ? "#2f6fc4" : "#5d6472"}"/>`)
    .join("");
  const coins = [
    [190, 5],
    [198, 3],
    [205, 4],
  ]
    .map(([x, n], i) =>
      Array.from({ length: Math.round(n * left) }, (_, k) => `<ellipse cx="${x}" cy="${(55.2 - k * 1.5).toFixed(1)}" rx="3.2" ry="1" fill="${(k + i) % 2 ? "#e9b949" : "#d9a93a"}" stroke="#b88a22" stroke-width=".3"/>`).join(""),
    )
    .join("");
  const led = (x, c) => `<circle cx="${x}" cy="35" r=".7" fill="${c}"/>`;
  const leds = led(101, state === "exceeded" ? "#e0453a" : "#35c759") + led(97, "#f2c230");
  const screen = `<text x="102.5" y="29.4" text-anchor="end" font-family="ui-monospace,Menlo,monospace" font-size="5.4" fill="#2d4a2d">${rcEsc(reading)}</text>`;
  const base = `<defs>${g("w", "#c69a6a", "#a07a52")}${g("p", "#f6b8c8", "#e88fa8")}${g("l", "#c9e6c9", "#a9d1a9")}</defs>
    <rect x="10" y="14" width="40" height="${Math.ceil(days / 7) * 5.2 + 15}" rx="1.4" fill="#fff" stroke="#c9bfae" stroke-width=".7"/><rect x="10" y="14" width="40" height="9" rx="1.4" fill="#2b8a52"/>
    <path d="M18 12 V17 M42 12 V17" stroke="#6b6255" stroke-width="1.4" stroke-linecap="round"/>${cells}${today}
    <rect x="62" y="12" width="56" height="58" rx="1.4" fill="#e9e5de" stroke="#bdb3a4" stroke-width=".8"/><rect x="65" y="15" width="50" height="52" fill="#d9d4cb"/>
    <path d="M118 12 L130 16 V66 L118 70 Z" fill="#f2efea" stroke="#bdb3a4" stroke-width=".7"/><circle cx="127" cy="41" r=".9" fill="#9aa1ab"/>
    <rect x="72" y="19" width="36" height="24" rx="2" fill="#f6f6f3" stroke="#a9b0b8" stroke-width=".7"/><rect x="76" y="23" width="28" height="8" rx="1" fill="url(#eb${uid}l)"/>${screen}
    <rect x="78" y="34" width="6" height="2" rx=".5" fill="#c9ced5"/><rect x="86" y="34" width="6" height="2" rx=".5" fill="#c9ced5"/>${leds}${breakers}
    <rect x="140" y="56" width="74" height="3" rx=".8" fill="url(#eb${uid}w)"/><path d="M146 59 L148 64 M208 59 L206 64" stroke="#8a6a46" stroke-width="1.4"/>
    <ellipse cx="164" cy="48" rx="13" ry="8.6" fill="url(#eb${uid}p)"/><circle cx="176" cy="46.6" r="4.6" fill="#f2a9bd"/><ellipse cx="179.6" cy="47.6" rx="1.8" ry="1.4" fill="#e88fa8"/>
    <circle cx="179" cy="47.6" r=".35" fill="#a0506a"/><circle cx="180.3" cy="47.6" r=".35" fill="#a0506a"/><path d="M171 41 l2 -3 l1.6 3.4 Z" fill="#e88fa8"/>
    <circle cx="174" cy="44.6" r=".7" fill="#3a2a2a"/><rect x="160" y="39.6" width="7" height="1.2" rx=".6" fill="#a0506a"/>
    <path d="M153 50 q-3 -1 -2.4 -3.4" stroke="#e88fa8" stroke-width="1" fill="none"/><path d="M156 55 v1.4 M162 56 v1 M168 56 v1 M172 55 v1.4" stroke="#d27d96" stroke-width="2" stroke-linecap="round"/>
    ${coins}<path d="M141 56 L139 43 L152 41 L154 56 Z" fill="#fff" stroke="#c9bfae" stroke-width=".5"/>
    <path d="M142 45 H150 M142 47.4 H150 M142 49.8 H150 M142 52.2 H150" stroke="#b9c2cc" stroke-width=".5"/><path d="M145 54 H151" stroke="${state === "exceeded" ? "#d64545" : "#2b8a52"}" stroke-width="1"/>
    <path d="M190 0 V18" stroke="#5d6472" stroke-width=".6"/><path d="M183 26 Q190 16 197 26 Z" fill="#2e3440"/><circle cx="190" cy="27" r="2" fill="#fff3c4"/>`;
  // The coin: it drops into the slot and goes in, once a loop.
  const coin =
    state === "on_track"
      ? `<g class="coin"><ellipse cx="163.5" cy="30" rx="1.2" ry="3" fill="#e9b949" stroke="#b88a22" stroke-width=".35">${
          animate
            ? `<animate attributeName="cy" values="22;22;39;39" keyTimes="0;.35;.8;1" dur="${EB_LOOP}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.35;.8;.9" dur="${EB_LOOP}s" repeatCount="indefinite"/>`
            : ""
        }</ellipse></g>`
      : "";
  const lit = `<defs><radialGradient id="eb${uid}g"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".3"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></radialGradient></defs>
    <circle cx="190" cy="30" r="9" fill="url(#eb${uid}g)"/><circle cx="190" cy="27" r="2" fill="#fff6d6"/><rect x="76" y="23" width="28" height="8" rx="1" fill="#c9f2c9" opacity=".35"/>${screen}${leds}`;
  // By night the room is dimmed by a filter, the lamp, the meter's screen and the coin drawn over it.
  const dim = `<filter id="eb${uid}n"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope=".52"/>`).join("")}</feComponentTransfer></filter>`;
  const room = `<g transform="translate(30 13.88) scale(.87)">`;
  return night ? `<defs>${dim}</defs><g filter="url(#eb${uid}n)">${room}${base}</g></g>${room}${lit}${coin}</g>` : `${room}${base}${coin}</g>`;
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
// The text's natural width first: the element let out of its flex box for one measure (WebKit reports a cut title's
// range and scrollWidth at its cut width, so the title seemed to fit beside the pill).
const ebNatural = (el) => {
  const css = el.style.cssText;
  el.style.cssText = `${css};flex:none;width:max-content;max-width:none;min-width:0;overflow:visible`;
  const w = el.getBoundingClientRect().width;
  el.style.cssText = css;
  return w;
};
const ebTextWidth = (el) => {
  let w = ebNatural(el);
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = Math.max(w, range.getBoundingClientRect().width);
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const ebPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? ebTextWidth(name) + gap : 0;
  // Room for both by the measures, and really side by side (a rounding may have wrapped the pill under the title).
  const beside = !name || pill.getBoundingClientRect().top < name.getBoundingClientRect().bottom - 1;
  if (beside && title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (ebTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// The states' tones: the gauge's, the pill's and the tiles' colours.
const EB_TONE = { on_track: "green", over_pace: "amber", exceeded: "red" };

// ── Card ─────────────────────────────────────────────────────────────────────
class EnergyBudgetCard extends RcCard {
  static tag = "energy-budget-card";
  static i18n = EB_I18N;
  static defaults = {
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    show_chart: true,
    show_months: true,
    show_contract: true,
    contract_profile: "flat",
    animations: true,
  };

  setConfig(config) {
    super.setConfig(config);
    const p = config.contract_profile;
    if (p != null && p !== "flat" && !ebProfile(p)) console.warn("energy-budget-card: contract_profile must be flat, heating or a list of twelve numbers (January to December); flat is used");
  }

  // The Energy dashboard's meters, a budget to start with.
  static getStubConfig() {
    return { budget: 100 };
  }

  getCardSize() {
    return 6;
  }

  constructor() {
    super();
    // A click anywhere else folds the twelve months back.
    this._onFold = (ev) => {
      if (this._monthsOpen && rcOutside(this, ev)) this._fold(false);
    };
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._timer ??= setInterval(() => this._fetch(), EB_REFRESH);
    this._folder ??= watchOutside(this, this._onFold);
    this._folder.on();
    // The web fonts loaded after the first measure: the title and the pill are measured again with them.
    this._onFonts ??= () => this._fitPill();
    document.fonts?.addEventListener?.("loadingdone", this._onFonts);
    document.fonts?.ready?.then?.(this._onFonts);
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    this._folder?.off();
    document.fonts?.removeEventListener?.("loadingdone", this._onFonts);
    // Shown again later: the section comes back folded.
    this._monthsOpen = false;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  _fold(open) {
    this._monthsOpen = open;
    this._sig = null;
    this._render();
  }

  // The statistics read, worked out again only when the config, the Energy dashboard's settings or the registry change.
  _sources() {
    const h = this._hass;
    const c = this._config;
    // Until the Energy dashboard's settings have come, nothing is read (not a meter found by itself in between).
    if (!c.energy && !c.cost && h.callWS && !this._prefsDone) return { energy: [], cost: [], price: null, money: false };
    return rcMemo((this._memo ||= {}), "src", [c, this._prefs, h.entities], () => ebSources(h, c, this._prefs));
  }

  // The Energy dashboard's settings, once (only when the config names no meter).
  async _loadPrefs() {
    const h = this._hass;
    if (this._prefsAsked || !h?.callWS) return;
    this._prefsAsked = true;
    this._prefs = (await Promise.resolve(h.callWS({ type: "energy/get_prefs" })).catch(() => null)) || null;
    this._prefsDone = true;
    this._ws = null;
    this._sig = null;
    this._render();
  }

  // The month's days and the thirteen months up to this one (this month a year ago, for the comparison).
  async _fetch() {
    const h = this._hass;
    const src = this._sources();
    const ids = [...src.energy, ...src.cost];
    if (!h?.callWS || !ids.length || this._busy) return;
    this._busy = true;
    const now = Date.now();
    const tz = rcZone(h);
    const month = ebMonth(now, tz);
    const ask = (start, period) =>
      Promise.resolve(
        h.callWS({ type: "recorder/statistics_during_period", start_time: new Date(start).toISOString(), end_time: new Date(now).toISOString(), statistic_ids: ids, period, types: ["change"], units: { energy: "kWh" } }),
      ).catch(() => null);
    try {
      const back = Math.max(12, (ebContract(this._config, now, tz)?.n ?? 0) - 1);
      const [days, months] = await Promise.all([ask(month.start, "day"), ask(ebMonth(now, tz, -back).start, "month")]);
      this._ws = { key: ids.join(","), days, months, failed: !days && !months, day: rcDayStart(now, tz) };
    } finally {
      this._busy = false;
    }
    this._sig = null;
    this._render();
  }

  _fmt(v, digits = 0) {
    try {
      return ebIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  // An amount in the budget's unit: money in Home Assistant's currency, else kWh.
  _amount(v, money, digits = 0) {
    if (v == null) return "—";
    if (!money) return `${this._fmt(v, digits)} kWh`;
    try {
      return ebIntl(Intl.NumberFormat, this._lang(), { style: "currency", currency: this._hass.config?.currency || "EUR", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return this._fmt(v, digits);
    }
  }

  // A month's name: long (« December »), short or narrow (the bars' labels).
  _monthName(t, month = "long") {
    try {
      return ebIntl(Intl.DateTimeFormat, this._lang(), { month, timeZone: rcZone(this._hass) }).format(new Date(t));
    } catch {
      return String(rcParts(t, rcZone(this._hass)).mo + 1);
    }
  }

  // « Mar 2026 ».
  _monthYear(t) {
    try {
      return ebIntl(Intl.DateTimeFormat, this._lang(), { month: "short", year: "numeric", timeZone: rcZone(this._hass) }).format(new Date(t));
    } catch {
      const p = rcParts(t, rcZone(this._hass));
      return `${p.mo + 1}/${p.y}`;
    }
  }

  // « 1 Dec », « 31 Dec ».
  _dayMonth(t) {
    try {
      return ebIntl(Intl.DateTimeFormat, this._lang(), { day: "numeric", month: "short", timeZone: rcZone(this._hass) }).format(new Date(t));
    } catch {
      return "";
    }
  }

  // The month so far, its projection and the last twelve months.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const src = this._sources();
    const ids = [...src.energy, ...src.cost];
    const now = Date.now();
    const tz = rcZone(h);
    if (!c.energy && !c.cost && !this._prefsAsked && h.callWS) this._loadPrefs();
    const ws = this._ws;
    // Fetched at first, every EB_REFRESH, and on a new day or new meters.
    if (ids.length && h.callWS && !this._busy && (!ws || ws.key !== ids.join(",") || ws.day !== rcDayStart(now, tz))) this._fetch();
    const month = ebMonth(now, tz);
    const day = rcParts(now, tz).d;
    const budget = ebBudget(h, c);
    const price = ebValue(h, src.price);
    const meter = src.energy.find((id) => h.states[id]);
    const reading = ebNum(h.states[meter]);
    const base = { roles: src, name: c.title || this._t("title"), budget, money: src.money, month, day, now, reading, id: meter || src.cost.find((id) => h.states[id]) };
    const waiting = !this._prefsDone && !c.energy && !c.cost && !!h.callWS;
    if (!ids.length) return { ...base, state: waiting ? "loading" : "none" };
    const fresh = ws && ws.key === ids.join(",");
    if (!fresh) return { ...base, state: h.callWS ? "loading" : "offline" };
    if (ws.failed) return { ...base, state: "offline" };
    // Day by day: the cumulative spending at the end of each day so far.
    const rows = ebRows(ws.days, src, price).filter((r) => r.t >= month.start && r.t < month.end);
    let spent = 0;
    let kwh = 0;
    const curve = [];
    for (const r of rows) {
      spent += r.amount || 0;
      kwh += r.kwh || 0;
      curve.push({ x: Math.min(month.days, rcParts(r.t, tz).d), v: spent });
    }
    // The recorder's statistics end at the last hour compiled (a few minutes after each hour): the month's part is
    // counted up to there, so the projection does not run low.
    const counted = Math.floor((now - 12 * 6e4) / 36e5) * 36e5;
    const elapsed = Math.min(1, Math.max(1 / month.days, (counted - month.start) / (month.end - month.start)));
    const projected = spent / elapsed;
    const left = month.days - day + 1;
    // The months: this one and the eleven before, and this month a year ago.
    const byMonth = new Map(ebRows(ws.months, src, price).map((r) => [(({ y, mo }) => y * 12 + mo)(rcParts(r.t, tz)), r]));
    const key = (m) => m.y * 12 + m.mo;
    const months = Array.from({ length: EB_MONTHS }, (_, i) => {
      const m = ebMonth(now, tz, i - EB_MONTHS + 1);
      return { t: m.start, v: i === EB_MONTHS - 1 ? spent : (byMonth.get(key(m))?.amount ?? null), now: i === EB_MONTHS - 1 };
    });
    const lastYear = byMonth.get(key(ebMonth(now, tz, -12)))?.amount ?? null;
    let state = "no_budget";
    if (budget != null) state = spent > budget ? "exceeded" : projected > budget * 1.005 ? "over_pace" : "on_track";
    const contract = ebContractYear(ebContract(c, now, tz), { now, tz, byMonth, spent, projected, budget, total: ebValue(h, c.contract_budget), profile: ebProfile(c.contract_profile) });
    return {
      ...base,
      contract,
      state,
      spent,
      kwh: src.energy.length ? kwh : null,
      projected,
      perDay: budget != null ? (budget - spent) / left : null,
      curve,
      months,
      over: budget != null ? months.filter((m) => !m.now && m.v != null && m.v > budget).length : 0,
      vsLast: lastYear > 0 ? projected / lastYear - 1 : null,
      pct: budget != null ? Math.round(((state === "exceeded" ? spent : projected) / budget - 1) * 100) : null,
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // Unique per card: the SVG ids of several cards on one page never clash.
  _id() {
    this._uid ||= Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  // The illustrated header: the badge (the piggy bank, in the state's colour), the title and `sub` at the left, the
  // room at the right, a 10 px parquet strip edge to edge.
  _banner(m, sub, pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._night();
    const left = m.budget && m.spent != null ? Math.max(0, 1 - m.spent / m.budget) : 1;
    const reading = m.reading == null ? "-----" : this._fmt(Math.floor(m.reading), 0);
    const scene = ebScene({ night, day: m.day, days: m.month.days, reading, left, state: m.state, animate: this._animate(), uid: this._id() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge"><ha-icon icon="mdi:piggy-bank-outline"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="0 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see ebPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      ebPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  _status(m) {
    if (["none", "loading"].includes(m.state)) return "";
    return this._t(`st_${m.state}`, { p: this._fmt(Math.max(0, m.pct ?? 0)) });
  }

  // « Day 20 of 31 ».
  _sub(m) {
    return ["none", "offline"].includes(m.state) ? "" : rcEsc(this._t("day_of", { d: this._fmt(m.day), n: this._fmt(m.month.days) }));
  }

  _stat(label, value, sub, tone = "") {
    return `<div class="sb${tone ? ` t-${tone}` : ""}"><span class="sl">${rcEsc(label)}</span><span class="sv">${rcEsc(value)}</span>${sub ? `<span class="ss">${rcEsc(sub)}</span>` : ""}</div>`;
  }

  // The gauge: the budget's track, the projection's arc (light) and the spending's arc, the spending in the middle.
  _gauge(m) {
    const tone = EB_TONE[m.state] || "grey";
    const L = 2 * Math.PI * 46;
    const arc = (f, cls) => (f > 0 ? `<circle class="${cls}" cx="60" cy="60" r="46" stroke-dasharray="${(L * Math.min(1, f)).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 60 60)"/>` : "");
    const b = m.budget;
    const ring = `<svg class="gauge" viewBox="0 0 120 120" aria-hidden="true"><circle class="trk" cx="60" cy="60" r="46"/>${b ? arc(m.projected / b, `pj t-${m.state === "on_track" ? "green" : m.state === "exceeded" ? "red" : "amber"}`) + arc(m.spent / b, `sp t-${tone === "amber" ? "green" : tone}`) : ""}</svg>`;
    const center = `<div class="gc"><span class="gv">${rcEsc(this._amount(m.spent, m.money))}</span>${b ? `<span class="gs">${rcEsc(this._t("of_budget", { b: this._amount(b, m.money) }))}</span>` : ""}</div>`;
    const month = this._monthName(m.month.start);
    const diff = b != null ? m.projected - b : null;
    const stats = [
      this._stat(
        this._t("projected_for", { m: month }),
        this._amount(m.projected, m.money),
        diff == null ? "" : diff > 0 ? this._t("over_by", { v: this._amount(diff, m.money) }) : this._t("under_by", { v: this._amount(-diff, m.money) }),
        b == null ? "" : diff > 0 ? (m.state === "exceeded" ? "red" : "amber") : "green",
      ),
      b != null &&
        (m.perDay > 0
          ? this._stat(this._t("per_day_left"), this._amount(m.perDay, m.money, 2), this._t("stay_within", { b: this._amount(b, m.money) }))
          : this._stat(this._t("per_day_left"), this._amount(0, m.money, 2), this._t("used_up"), "red")),
    ]
      .filter(Boolean)
      .join("");
    return `<div class="gr"><div class="gw">${ring}${center}</div><div class="gst">${stats}</div></div>`;
  }

  // The month so far: the spending day by day (filled), its projection to the end of the month (dashed) and the
  // budget's pace (dashed, grey), today marked.
  _chart(m) {
    if (this._config.show_chart === false || !m.curve.length) return "";
    const W = 300;
    const H = 64;
    const n = m.month.days;
    const hi = Math.max(m.budget || 0, m.projected, m.spent, 1) * 1.08;
    const X = (x) => ((x / n) * W).toFixed(1);
    const Y = (v) => (H - 2 - (v / hi) * (H - 6)).toFixed(1);
    const pts = [[0, 0], ...m.curve.map((p) => [p.x, p.v])];
    const line = pts.map(([x, v], i) => `${i ? "L" : "M"}${X(x)} ${Y(v)}`).join(" ");
    const [lx, lv] = pts.at(-1);
    const tone = m.state === "on_track" || m.state === "no_budget" ? "green" : m.state === "exceeded" ? "red" : "amber";
    const pace = m.budget ? `<path class="pace" d="M0 ${Y(0)} L${W} ${Y(m.budget)}"/><path class="bl" d="M0 ${Y(m.budget)} H${W}"/>` : "";
    const proj = lx < n ? `<path class="pj t-${tone}" d="M${X(lx)} ${Y(lv)} L${W} ${Y(m.projected)}"/>` : "";
    const svg = `<svg class="ch" viewBox="0 0 ${W} ${H}" aria-hidden="true">${pace}<path class="area" d="${line} L${X(lx)} ${Y(0)} L0 ${Y(0)} Z"/><path class="ln" d="${line}"/>${proj}<circle class="dot" cx="${X(lx)}" cy="${Y(lv)}" r="3"/></svg>`;
    const end = ebMonth(m.now, rcZone(this._hass)).end - EB_DAY / 2;
    const axis = `<div class="ax"><span>${rcEsc(this._dayMonth(m.month.start))}</span><span>${rcEsc(this._t("today"))}</span><span>${rcEsc(this._dayMonth(end))}</span></div>`;
    const right = m.budget && m.pct != null ? `<span class="rt t-${m.pct > 0 ? tone : "green"}">${rcEsc(`${m.pct > 0 ? "+" : m.pct < 0 ? "−" : ""}${this._fmt(Math.abs(m.pct))} %`)}</span>` : "";
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("so_far", { m: this._monthName(m.month.start) }))}</span>${right}</div><div class="box">${svg}${axis}</div></div>`;
  }

  // The contract period (`contract_start`): its months so far and its projection against the period's budget, on a
  // bar (spent, projected light, the budget's mark), and the two figures.
  _contract(m) {
    const k = m.contract;
    if (!k || this._config.show_contract === false) return "";
    const tone = EB_TONE[k.state] || "green";
    const b = k.budget;
    const hi = Math.max(b || 0, k.projected, k.spent, 1) * 1.04;
    const w = (v) => (Math.min(1, Math.max(0, v) / hi) * 100).toFixed(1);
    const bar = `<div class="cb t-${tone}" aria-hidden="true"><span class="cbp" style="width:${w(k.projected)}%"></span><span class="cbs" style="width:${w(k.spent)}%"></span>${b ? `<span class="cbb" style="left:${w(b)}%"></span>` : ""}</div>`;
    const range = this._t("contract_range", { a: this._monthYear(k.start), b: this._monthYear(k.months.at(-1).t), i: this._fmt(k.i), n: this._fmt(k.n) });
    const diff = b != null ? k.projected - b : null;
    const stats = [
      this._stat(this._t("spent_since", { d: this._dayMonth(k.start) }), this._amount(k.spent, m.money), b != null ? this._t("of_budget", { b: this._amount(b, m.money) }) : ""),
      this._stat(
        this._t("projected_contract"),
        this._amount(k.projected, m.money),
        diff == null ? "" : diff > 0 ? this._t("over_by", { v: this._amount(diff, m.money) }) : this._t("under_by", { v: this._amount(-diff, m.money) }),
        b == null ? "" : diff > 0 ? (k.state === "exceeded" ? "red" : "amber") : "green",
      ),
    ].join("");
    const right = b && k.pct != null ? `<span class="rt t-${k.pct > 0 ? tone : "green"}">${rcEsc(`${k.pct > 0 ? "+" : k.pct < 0 ? "−" : ""}${this._fmt(Math.abs(k.pct))} %`)}</span>` : "";
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("contract"))}</span>${right}</div><div class="box"><div class="cr">${rcEsc(range)}</div>${bar}<div class="cst">${stats}</div></div></div>`;
  }

  // One tile: a tinted pastille, the name in bold, the state line in its colour and the badge-dot top right.
  _tile(icon, name, state, tone, id) {
    return `<button class="ct t-${tone}"${id ? ` data-id="${rcEsc(id)}"` : ""}><span class="ci"><ha-icon icon="${icon}"></ha-icon></span><span class="cx"><span class="cn">${rcEsc(name)}</span><span class="cs">${rcEsc(state)}</span></span><span class="cd"></span></button>`;
  }

  _tileGrid(m) {
    const tone = EB_TONE[m.state] || "grey";
    const used = [m.kwh != null && `${this._fmt(m.kwh)} kWh`, m.money && this._amount(m.spent, true)].filter(Boolean).join(" · ");
    const out = [this._tile("mdi:lightning-bolt", this._t("t_used"), used, tone === "red" ? "red" : "green", m.id)];
    if (m.vsLast != null) {
      const p = Math.round(m.vsLast * 100);
      const last = this._monthName(ebMonth(m.now, rcZone(this._hass), -12).start);
      out.push(this._tile(p > 0 ? "mdi:trending-up" : "mdi:trending-down", this._t("t_vs_last", { m: last }), `${p > 0 ? "+" : p < 0 ? "−" : ""}${this._fmt(Math.abs(p))} %`, p > 0 ? "amber" : "green", m.id));
    }
    return `<div class="cg">${out.join("")}</div>`;
  }

  // The last twelve months, folded under its title until opened: a bar a month (this one so far), the budget's line.
  _months(m) {
    const k = this._config.show_contract !== false ? m.contract : null;
    const list = k ? k.months : m.months;
    if (this._config.show_months === false || !list.some((x) => !x.now && !x.forecast && x.v != null)) return "";
    const open = !!this._monthsOpen;
    const over = k ? list.filter((x) => !x.now && !x.forecast && x.v != null && m.budget && x.v > m.budget).length : m.over;
    const right = m.budget ? (over ? this._tn("over", over, { n: this._fmt(over) }) : this._t("all_within")) : "";
    let body = "";
    if (open) {
      const hi = Math.max(m.budget || 0, ...list.map((x) => x.v || 0), 1) * 1.08;
      const bars = list
        .map((x) => {
          const cls = x.v == null ? " na" : x.forecast ? " fc" : m.budget && x.v > m.budget ? " over" : "";
          const value = x.v == null ? "—" : x.forecast ? this._t("forecast", { v: this._amount(x.v, m.money) }) : this._amount(x.v, m.money);
          const tip = `${this._monthName(x.t)} · ${value}`;
          return `<span class="mb${cls}${x.now ? " now" : ""}" title="${rcEsc(tip)}"><span class="mv"><span style="height:${x.v == null ? 0 : Math.max(4, Math.round((x.v / hi) * 100))}%"></span></span><span class="ml">${rcEsc(this._monthName(x.t, "narrow"))}</span></span>`;
        })
        .join("");
      const line = m.budget ? `<span class="mbl" style="bottom:calc(16px + ${((m.budget / hi) * 44).toFixed(1)}px)"></span>` : "";
      body = `<div class="mbs">${line}${bars}</div>`;
    }
    return `<div class="fold${open ? " open" : ""}">
      <button class="fh" aria-expanded="${open}"><ha-icon icon="${open ? "mdi:chevron-down" : "mdi:chevron-right"}"></ha-icon><span class="st">${rcEsc(this._t(k ? "contract_months" : "months"))}</span><span class="tot${over ? " t-amber" : ""}">${rcEsc(right)}</span></button>
      ${body}
    </div>`;
  }

  // « Change the budget »: the budget's entity, opened (an input_number or a number).
  _actions() {
    const id = this._config.budget_entity;
    return id && this._hass.states[id] ? `<div class="acts"><button class="btn" data-id="${rcEsc(id)}"><ha-icon icon="mdi:piggy-bank-outline"></ha-icon><span>${rcEsc(this._t("change_budget"))}</span></button></div>` : "";
  }

  _draw(m) {
    const c = this._config;
    const status = this._status(m);
    const parts = [m.state, m.spent, m.projected, m.kwh, m.budget, m.reading, m.day, m.months, m.vsLast, m.contract, this._monthsOpen, this._night(), this._dark()];
    if (!this._changed(parts)) return;
    const sub = this._sub(m);
    const subHtml = c.show_subtitle !== false && sub ? `<div class="subt">${sub}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="mdi:piggy-bank-outline"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${status ? `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>` : ""}</div>${subHtml}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    const hint = { none: "no_energy", offline: "st_offline", loading: "loading" }[m.state];
    if (hint) {
      if (this._paint(m.state, `${head}<div class="hint">${rcEsc(this._t(hint))}</div>`, "", dk)) this._fitPill();
      return;
    }
    const body = m.budget == null ? `<div class="hint">${rcEsc(this._t("no_budget_hint"))}</div>${this._contract(m)}${this._tileGrid(m)}` : this._gauge(m) + this._chart(m) + this._contract(m) + this._tileGrid(m);
    if (this._paint(m.state, head + body + this._months(m) + this._actions(), "", dk)) this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll("[data-id]") || []) b.addEventListener("click", () => rcMoreInfo(this, b.dataset.id));
    root.querySelector(".fh")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._fold(!this._monthsOpen);
    });
  }

  static styles = `
    ha-card.lvl-on_track { --c: #2f9e44; }
    ha-card.lvl-over_pace { --c: #e67700; }
    ha-card.lvl-exceeded { --c: var(--rc-alert); }
    ha-card.lvl-no_budget, ha-card.lvl-offline, ha-card.lvl-none, ha-card.lvl-loading { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .hint { margin-top: 10px; border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--secondary-text-color); background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .t-green { --t: #2f9e44; } .t-amber { --t: #e67700; } .t-red { --t: var(--rc-alert); } .t-grey { --t: var(--rc-idle); }
    /* The gauge and its two figures. */
    .gr { display: flex; align-items: center; gap: 16px; margin-top: 12px; }
    .gw { position: relative; flex: none; width: 120px; height: 120px; }
    .gauge { width: 120px; height: 120px; display: block; }
    .gauge circle { fill: none; stroke-width: 11; }
    .gauge .trk { stroke: color-mix(in srgb, var(--primary-text-color) 10%, transparent); }
    .gauge .sp, .gauge .pj { stroke: var(--t); stroke-linecap: round; }
    .gauge .pj { opacity: .35; }
    .gc { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 22px; }
    .gv { font-size: 20px; font-weight: 800; color: var(--primary-text-color); line-height: 1.15; }
    .gs { font-size: 11px; color: var(--secondary-text-color); }
    .gst { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
    .sb { display: flex; flex-direction: column; min-width: 0; padding: 8px 10px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .sl { font-size: 11px; color: var(--secondary-text-color); overflow-wrap: anywhere; }
    .sv { font-size: 16px; font-weight: 700; color: var(--primary-text-color); }
    .sb[class*="t-"] .sv { color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)); }
    .ss { font-size: 11px; color: var(--secondary-text-color); overflow-wrap: anywhere; }
    /* The month's curve. */
    .sec { margin-top: 12px; }
    .sh { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 0 2px 8px; }
    .st { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); }
    .rt { font-size: 12px; font-weight: 700; color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)); }
    .box { padding: 10px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .ch { display: block; width: 100%; height: auto; overflow: visible; }
    .ch path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
    .ch .pace { stroke: #9aa3ad; stroke-width: 1.5; stroke-dasharray: 4 4; }
    .ch .bl { stroke: #9aa3ad; stroke-width: 1; opacity: .4; }
    .ch .area { fill: #2f9e44; opacity: .14; }
    .ch .ln { stroke: #2f9e44; stroke-width: 2; }
    .ch .pj { stroke: var(--t); stroke-width: 2; stroke-dasharray: 5 4; }
    .ch .dot { fill: #2f9e44; stroke: var(--card-background-color, #fff); stroke-width: 1.5; }
    .ax { display: flex; justify-content: space-between; margin-top: 4px; font-size: 11px; color: var(--secondary-text-color); }
    /* The contract period: its range, a bar (spent, projected light, the budget's mark) and two figures. */
    .cr { font-size: 12px; color: var(--secondary-text-color); margin: 0 2px 8px; }
    .cb { position: relative; height: 10px; border-radius: 5px; background: color-mix(in srgb, var(--primary-text-color) 10%, transparent); }
    .cb .cbp, .cb .cbs { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 5px; background: var(--t); }
    .cb .cbp { opacity: .35; }
    .cb.t-amber .cbs { background: #2f9e44; }
    .cb .cbb { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; border-radius: 1px; background: var(--primary-text-color); opacity: .55; }
    .cst { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
    .cst .sb { background: var(--card-background-color, rgba(255,255,255,.6)); }
    /* Tiles: calm, 10 px, a tinted pastille, the name in bold, the state line in its colour, a status dot. */
    .cg { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
    .cg > .ct:only-child { grid-column: 1 / -1; }
    .ct { all: unset; position: relative; cursor: pointer; min-width: 0; box-sizing: border-box; display: flex; align-items: center; gap: 10px;
          padding: 10px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .ct:not([data-id]) { cursor: default; }
    .ct:focus-visible, .btn:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .ci { flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; color: var(--t); background: color-mix(in srgb, var(--t) 16%, transparent); }
    .ci ha-icon { --mdc-icon-size: 18px; }
    .cx { display: flex; flex-direction: column; min-width: 0; padding-right: 8px; }
    .cn { font-size: 13px; font-weight: 600; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cs { font-size: 12px; font-weight: 500; margin-top: 1px; color: color-mix(in srgb, var(--t) 70%, var(--primary-text-color)); overflow-wrap: anywhere; }
    .cd { position: absolute; top: 8px; right: 8px; width: 8px; height: 8px; border-radius: 50%; background: var(--t); }
    /* The twelve months, folded: chevron right folded, down unfolded. */
    .fold { margin-top: 12px; }
    .fh { all: unset; cursor: pointer; display: flex; align-items: center; gap: 4px; width: 100%; box-sizing: border-box; padding: 2px 0; }
    .fh:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; border-radius: 4px; }
    .fh ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
    .tot { margin-left: auto; font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tot.t-amber { font-weight: 600; color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)); }
    .mbs { position: relative; display: flex; gap: 4px; margin-top: 8px; padding: 0 2px; }
    .mbl { position: absolute; left: 0; right: 0; border-top: 1px dashed #9aa3ad; pointer-events: none; }
    .mb { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .mv { width: 100%; height: 44px; display: flex; align-items: flex-end; }
    .mv span { width: 100%; border-radius: 3px 3px 1px 1px; background: #2f9e44; opacity: .75; }
    .mb.over .mv span { background: #e67700; }
    .mb.fc .mv span { opacity: .3; background: repeating-linear-gradient(135deg, #2f9e44 0 3px, transparent 3px 6px); box-shadow: inset 0 0 0 1px #2f9e44; }
    .mb.now .mv span { opacity: 1; background: var(--c); }
    .ml { height: 12px; font-size: 10px; line-height: 12px; color: var(--secondary-text-color); }
    .mb.now .ml { color: var(--primary-text-color); font-weight: 700; }
    /* Actions: outlined, never filled. */
    .acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .btn { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; box-sizing: border-box; border-radius: 999px;
           font-size: 12px; font-weight: 500; color: var(--primary-text-color); background: transparent;
           border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
    .btn:hover { background: color-mix(in srgb, var(--c) 8%, transparent); }
    .btn ha-icon { --mdc-icon-size: 16px; color: var(--c); }
    @container (max-width: 300px) { .cg, .cst { grid-template-columns: minmax(0, 1fr); } .gr { flex-direction: column; align-items: stretch; } .gw { align-self: center; } }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the wall at the left, the room at the right, a
       10 px parquet strip at the bottom. The badge's icon is in the state's colour, grey when idle. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden; background: linear-gradient(#efe8de, #e4dace);
              --bt: #2a2118; --bs: #6b5a48; --ic: color-mix(in srgb, var(--c) 85%, #2a2118); --sw: min(230px, 60%); }
    .banner.night { background: linear-gradient(#2a2f3a, #232833); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-offline .banner, .lvl-none .banner, .lvl-loading .banner, .lvl-no_budget .banner { --ic: #6b7680; }
    .lvl-offline .banner.night, .lvl-none .banner.night, .lvl-loading .banner.night, .lvl-no_budget .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.72); box-shadow: 0 1px 2px rgba(60,40,20,.12); }
    .banner.night .badge { background: rgba(255,255,255,.1); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: repeating-linear-gradient(90deg, #b98f63 0 37px, #a07a52 37px 38px); box-shadow: inset 0 2px 0 #d2c6b6; }
    .banner.night .ground { background: repeating-linear-gradient(90deg, #4a3a2c 0 37px, #3b2e23 37px 38px); box-shadow: inset 0 2px 0 #363b47; }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #4a3a2a;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #4a3a2a; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see ebPlacePill). */
    /* The pill goes under the title by itself where both do not fit whole (the title is never cut beside it), whatever
       the measures say; ebPlacePill then moves it under the subtitle, or keeps its dot alone, on the title's line. */
    .trow { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #2a2118); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-dot] .trow { flex-wrap: nowrap; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .trow { flex-wrap: nowrap; }
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(230px, 50%); }
    /* Narrower cards: the scene is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 172px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 129px; --sk: .62; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 80px; --sk: .5; } }
    @media (prefers-reduced-motion: reduce) { .fh, .btn { transition: none; } }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const ebSchema = (booleans) => (lang, _hass, config) => [
  { name: "budget", selector: { number: { min: 0, step: 1, mode: "box" } } },
  { name: "budget_entity", selector: { entity: { domain: ["input_number", "number"] } } },
  { name: "energy", selector: { entity: { domain: "sensor", device_class: "energy" } } },
  { name: "cost", selector: { entity: { domain: "sensor", device_class: "monetary" } } },
  { name: "price", selector: { number: { min: 0, step: 0.0001, mode: "box" } } },
  { name: "price_entity", selector: { entity: { domain: ["sensor", "input_number", "number"] } } },
  { name: "contract_start", selector: { date: {} } },
  { name: "contract_months", selector: { number: { min: 1, max: 24, step: 1, mode: "box" } } },
  { name: "contract_budget", selector: { number: { min: 0, step: 1, mode: "box" } } },
  // Twelve shares of your own are written in YAML: the form leaves them alone.
  ...(Array.isArray(config?.contract_profile)
    ? []
    : [{ name: "contract_profile", selector: { select: { mode: "dropdown", options: ["flat", "heating"].map((value) => ({ value, label: rcT(EB_I18N, lang, `ed_profile_${value}`) })) } } }]),
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(EB_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(EB_I18N, lang, "language"),
];

const EB_HELPERS = ["budget", "budget_entity", "energy", "cost", "price", "price_entity", "contract_start", "contract_months", "contract_budget", "contract_profile", "zoom", "language"];

const EnergyBudgetCardEditor = rcEditor({
  card: EnergyBudgetCard,
  helpers: EB_HELPERS,
  schema: ebSchema(["show_title", "show_subtitle", "illustration", "show_chart", "show_months", "show_contract", "animations"]),
});

rcRegister(EnergyBudgetCard, EnergyBudgetCardEditor, "Energy Budget Card", "A monthly energy budget, illustrated: what is spent so far, the projection for the month, what is left per day and the last twelve months");

// ── Mini card ────────────────────────────────────────────────────────────────
// The budget on one banner: the room, the title, the day of the month and the status pill; the zoom button opens the
// full card in place.
class EnergyBudgetMiniCard extends rcMini(EnergyBudgetCard, "energy-budget-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._night();
    if (!this._changed(["mini", m.state, m.pct, m.reading, m.day, night, this._dark()])) return;
    const status = this._status(m);
    const c = this._config;
    const sub = this._sub(m);
    const subHtml = c.show_subtitle !== false && sub ? `<div class="subt">${sub}</div>` : "";
    // `illustration: false`: the plain mini card, its status and the day as a chip.
    const drawn = c.illustration !== false
      ? this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, subHtml, status))
      : this._paintMini({ level: m.state, icon: "mdi:piggy-bank-outline", status, chips: sub ? `<span class="r"><span>${sub}</span></span>` : "", cls: this._dark() ? " dk" : "", title: m.name });
    if (!drawn) return;
    if (c.illustration !== false && c.navigation_path) rcBindNav(this.shadowRoot.querySelector(".head"), c.navigation_path);
    this._fitPill();
  }
}

const EnergyBudgetMiniCardEditor = rcEditor({
  card: EnergyBudgetMiniCard,
  helpers: EB_HELPERS,
  schema: ebSchema(["show_title", "show_subtitle", "illustration", "show_chart", "show_months", "show_contract", "animations", "zoom"]),
});

rcRegister(EnergyBudgetMiniCard, EnergyBudgetMiniCardEditor, "Energy Budget Mini Card", "The energy budget on one banner: the day of the month and the status, with a zoom to the full card");
