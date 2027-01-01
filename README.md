# ha-energy-budget-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-energy-budget-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-energy-budget-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-energy-budget-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-energy-budget-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-energy-budget-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-energy-budget-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-energy-budget-card)](https://github.com/juju35/ha-energy-budget-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-energy-budget-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/icon.svg" alt="Energy Budget Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-energy-budget-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.home-assistant.io/docs/energy/"><img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/home_assistant.png" alt="Home Assistant Energy" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.shelly.com"><img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/shelly.png" alt="Shelly" height="48"></a>&nbsp;&nbsp;
  <a href="https://tibber.com"><img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/tibber.png" alt="Tibber" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.home-assistant.io/integrations/zha/"><img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/zha.png" alt="ZHA" height="48"></a>
</p>

An illustrated Lovelace card for a **monthly energy budget**: what is spent so far, the projection for the month, what is left per day to stay within it, the month's curve against the budget's pace and the last twelve months.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-energy-budget-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Energy budget](#screenshots) | `custom:energy-budget-card` | A gauge of the month's spending against the budget with its projection, the projection for the month and what is left per day, the month's curve (spent, projected, the budget's pace), the energy used and the comparison with the same month last year, the last twelve months (folded), under a room with the meter cupboard and a piggy bank. |
| [Energy budget mini](#energy-budget-mini) | `custom:energy-budget-mini-card` | The banner alone: the day of the month and the status, with a zoom to the full card. |

| Over its pace | On track |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-over.png" alt="Over its pace" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-ok.png" alt="On track" width="400"> |

## Features

- **Where am I this month?** The gauge answers it at a glance: the money spent so far (green), the projection for the whole month (the lighter arc, amber when it goes over the budget, red once the budget is spent)
- **Projected for the month** and how far over or under the budget it lands, **per day left** to stay within the budget
- **The month's curve**: the spending day by day, its projection to the end of the month (dashed) and the budget's pace from the first day to the last (dashed, grey), today marked
- **Used so far** in kWh and money, and the projection **against the same month last year**
- **The last twelve months**, folded under their title: a bar a month, the budget's line, the months over it in amber and how many there were
- **Change the budget**: with the budget in an input_number (`budget_entity`), one tap opens it
- **Status**: on track, over budget (the projection over it, *+9 %*), budget exceeded (the spending past it), no budget, unavailable
- **Illustrated header**: a wall calendar of the month with the days gone crossed out and today circled, the meter cupboard with its door open and the meter's reading on its screen, a shelf with the piggy bank, the coins left (fewer as the month is spent) and the bill; **a coin drops into the piggy bank** while the month is on track; night with a dark theme, the lamp and the meter's screen lit
- **No set-up**: the card reads the grid consumption and the price of the **Energy dashboard**; a meter, a cost sensor and a price can be set by hand
- **Mini card**: the banner alone, its zoom button opens the full card in place
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

The card reads the recorder's statistics of an energy meter (`state_class: total_increasing`), as the Energy dashboard does: any integration that feeds the Energy dashboard works. Among them:

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/home_assistant.png" alt="Home Assistant Energy" width="16"> | [Energy dashboard](https://www.home-assistant.io/docs/energy/) (built in) | The grid consumption, its cost or its price, read by themselves |
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/shelly.png" alt="Shelly" width="16"> | [Shelly](https://www.home-assistant.io/integrations/shelly/) (built in) | Shelly EM and Pro 3EM energy meters on the main line |
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/tibber.png" alt="Tibber" width="16"> | [Tibber](https://www.home-assistant.io/integrations/tibber/) (built in) | The consumption and its cost (Pulse), the price of the hour |
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/zha.png" alt="ZHA" width="16"> | [ZHA](https://www.home-assistant.io/integrations/zha/) (built in) | Zigbee meter readers (ZLinky on a Linky meter, frient, Develco), also through Zigbee2MQTT |
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/images/home_assistant.png" alt="Input number" width="16"> | [Input number](https://www.home-assistant.io/integrations/input_number/) (built in) | The budget, changed from the card (`budget_entity`) |

## Prerequisites

- Home Assistant 2024.8 or later
- An energy meter kept by the recorder's long-term statistics — the one of the Energy dashboard, or `energy` in the card's config
- For a budget in money: a price in the Energy dashboard, a cost sensor (`cost`) or a price (`price`, `price_entity`); without one, the budget is in kWh

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-energy-budget-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-energy-budget-card` — Type: **Dashboard**
3. Open **Energy Budget Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-energy-budget-card/ha-energy-budget-card.js`.

### Manual

1. Download `ha-energy-budget-card.js` and the `ha-energy-budget-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-energy-budget-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-energy-budget-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor. In YAML:

```yaml
# The Energy dashboard's meter and price, 120 a month (in Home Assistant's currency)
type: custom:energy-budget-card
budget: 120

# The budget in a helper, changed from the card
type: custom:energy-budget-card
budget_entity: input_number.energy_budget

# A meter and its price by hand
type: custom:energy-budget-card
budget: 90
energy: sensor.main_meter_energy
price_entity: sensor.electricity_price

# A budget in kWh (no price, no cost)
type: custom:energy-budget-card
energy: sensor.main_meter_energy
budget: 450

# One banner on a phone dashboard
type: custom:energy-budget-mini-card
budget: 120
```

A helper for the budget, in `configuration.yaml` (or **Settings → Devices & services → Helpers → Number**):

```yaml
input_number:
  energy_budget:
    name: Energy budget
    min: 0
    max: 500
    step: 5
    mode: box
```

| Option | Type | Default | Description |
|---|---|---|---|
| `budget` | number | | Both: the month's budget, in money with a price or a cost, else in kWh |
| `budget_entity` | string | | Both: an input_number (or a number) holding the budget, which *Change the budget* opens; it wins over `budget` |
| `energy` | string | the Energy dashboard's | Both: the energy meter (kWh), read through its statistics |
| `cost` | string | the Energy dashboard's | Both: a cost sensor (money spent), read through its statistics |
| `price` | number | the Energy dashboard's | Both: the price of a kWh, when there is no cost sensor |
| `price_entity` | string | | Both: a sensor or an input_number with the price of a kWh; it wins over `price` |
| `contract_start` | string | | Both: the first month of a contract period (`2026-03-01` or `2026-03`, the day is not read) — for monthly installments settled once a year: the card follows the period running now, repeated every `contract_months` |
| `contract_months` | number | `12` | Both: the contract period's length, in months (1 to 24) |
| `contract_budget` | number or string | the monthly budget × `contract_months` | Both: the whole period's budget (the installments' total), or an entity holding it |
| `contract_profile` | string or list | `flat` | Both: how the year's spending spreads over the months, for the months to come without the same month a year before: `flat` (the average of the months known), `heating` (electric heating, northern hemisphere: winter months weigh more) or, in YAML only, twelve numbers from January to December |
| `show_contract` | boolean | `true` | Both: the contract period, when `contract_start` is set (the twelve months then show the contract's months) |
| `title` | string | `Energy budget` | Card title |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: the day of the month under the title |
| `show_chart` | boolean | `true` | Both: the month's curve |
| `show_months` | boolean | `true` | Both: the last twelve months |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the coin dropping into the piggy bank. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

## Screenshots

| Over its pace | On track | Budget exceeded |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-over.png" alt="Over its pace" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-ok.png" alt="On track" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-exceeded.png" alt="Budget exceeded" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-over-dark.png" alt="Over its pace, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-ok-dark.png" alt="On track, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-exceeded-dark.png" alt="Budget exceeded, dark" width="400"> |

| The last twelve months | Narrow |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-months.png" alt="The last twelve months" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-months-dark.png" alt="The last twelve months, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-narrow-dark.png" alt="Narrow, dark" width="300"> |

**Contract period** (`contract_start`): the installments' period running now — spent since its first month, projected to its end (each month gone as it cost, this month as projected, the months to come as they cost a year before), against its budget; the twelve months unfold on the contract's months, those to come hatched.

```yaml
type: custom:energy-budget-card
budget: 80           # the monthly installment
contract_start: 2026-03-01
contract_months: 12  # contract_budget: 960 by default (80 × 12)
```

With **less than a year of history**, the months to come have no month of last year to go by. `contract_profile: heating` then weighs them by season instead of repeating the months known, so that a December does not count twelve times. The profile gives each month's share of the year, in %: 16, 14, 11, 8, 5, 4, 4, 4, 4, 6, 10, 14 from January to December. Your own, from an old bill or an expected schedule (only the proportions count), is a list:

```yaml
type: custom:energy-budget-card
budget: 60
contract_start: 2026-12-01
contract_profile: [120, 110, 85, 55, 40, 35, 35, 35, 40, 55, 80, 105]  # January to December
```

The year is worked out from this month as projected and the months already in the recorder, those before the contract too (but for the oldest, which may have started midway). A month with the same month a year before keeps using it, whatever the profile. A list that is not twelve numbers is ignored (`flat`), with a warning in the browser's console.

| Contract period | Contract months |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-contract.png" alt="Contract period" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-contract-months.png" alt="Contract months" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-contract-dark.png" alt="Contract period, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-contract-months-dark.png" alt="Contract months, dark" width="400"> |

### Animations

**Coin**: while the month is on track, a coin drops into the piggy bank, once every three seconds (still with `animations: false`, or when the system asks for reduced motion; over the budget nothing moves).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-coin.gif" alt="Coin animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-coin-dark.gif" alt="Coin animation, dark" width="400"> |

### Energy budget mini

| Over its pace | On track | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-mini-over.png" alt="Mini, over its pace" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-mini-ok.png" alt="Mini, on track" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-mini-zoom.png" alt="Mini, zoomed in" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-mini-over-dark.png" alt="Mini, over its pace, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-mini-ok-dark.png" alt="Mini, on track, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-energy-budget-card/main/screenshots/energy-budget-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="400"> |

## How it works

- **Meters**: `energy` and `cost` from the config; else the grid consumption of the Energy dashboard (`energy/get_prefs`: every *grid consumption* meter, their costs when each has one, else the dashboard's price); else the home's first `total_increasing` energy sensor
- **Amounts**: the cost statistics when there are some, else the energy times the price (`price_entity`, `price` or the dashboard's, at its current value), in Home Assistant's currency; without either, everything is in kWh
- **The month**: the recorder's daily changes since the first of the month and its monthly changes for the last twelve months and the same month a year ago (`recorder/statistics_during_period`, `change`, in kWh), fetched at first, every 15 minutes and on a new day; days and months are those of Home Assistant's time zone. The statistics are compiled every hour, so the spending lags behind the meter by up to an hour
- **Projection**: the spending so far over the share of the month gone by; *over budget* once it passes the budget, *budget exceeded* once the spending does
- **Per day left**: what is left of the budget over the days left, today included
- **Refresh**: the card redraws on each change of its entities; the statistics are fetched again every 15 minutes and on a new day

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-energy-budget-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock home into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/energy-budget-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-energy-budget-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-energy-budget-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-energy-budget-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
