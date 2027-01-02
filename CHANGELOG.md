# Changelog

## 1.2.5 - 2027-01-02

### Fixes
- A period without a reading is missing, no longer a zero

## 1.2.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.2.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.2.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.2.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.2.0 - 2026-12-23

### Features
- **Seasonal contract projection** (`contract_profile`): without a year of history, the months to come can follow the seasons instead of repeating the months known — `heating` for a home heated with electricity, or twelve numbers of your own from January to December (YAML). A month with the same month a year before keeps using it (#7).

### Fixes
- The status pill goes under the title by itself where both do not fit side by side: the title is no longer cut to a few letters beside it in a narrow column (#7).
- Contract period: the oldest month of the recorder, which may have started midway, no longer stands for the same month a year later.

## 1.1.0 - 2026-12-20

### Features
- Contract period (`contract_start`, `contract_months`, `contract_budget`, `show_contract`): for monthly installments settled once a year, the period running now — spent since its first month and projected to its end against its budget, the months to come forecast from the same months a year before; the twelve months unfold on the contract's months (#5).

### Fixes
- The title no longer shrinks to a few letters beside the status pill in Safari (WebKit): its whole width is measured before the pill is placed, and measured again once the web fonts have loaded (#5).
- A tile alone takes the whole row, its name no longer cut.

## 1.0.0 - 2026-12-20

### Features
- **Energy Budget Card** (`custom:energy-budget-card`): a monthly energy budget, illustrated. A gauge of the money spent so far against the budget with the month's projection, the **projection for the month** and how far over or under it lands, and **what is left per day** to stay within the budget.
- **The month's curve**: the spending day by day, its projection to the end of the month and the budget's pace; the energy used so far and the comparison with the same month last year.
- **The last twelve months**, folded: a bar a month, the budget's line and the months over it.
- **Change the budget**: the budget can live in an input_number (`budget_entity`), opened from the card.
- **No set-up**: the grid consumption and the price of the Energy dashboard are read by themselves; a meter, a cost sensor and a price can be set by hand; a budget in kWh without a price.
- **Illustrated header**: the month's calendar, the meter cupboard with the meter's reading, a piggy bank with the coins left and a coin dropping in while the month is on track; night with a dark theme.
- **Energy Budget Mini Card** (`custom:energy-budget-mini-card`): the banner alone, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
