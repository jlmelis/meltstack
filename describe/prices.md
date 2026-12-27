# Prices
Every value in the app comes from five metal prices: gold and silver per troy ounce, copper, nickel and zinc per pound.

## Where they come from
- Gold, silver and copper come from Gold-API: `https://api.gold-api.com/price/XAU`, `/XAG` and `/HG`.
- If gold or silver cannot be had there, both come from a daily exchange-rate list instead: first `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json`, then `https://latest.currency-api.pages.dev/v1/currencies/usd.json`. These say how much gold ("xau") and silver ("xag") one dollar buys. Copper then stays as it was.
- Nickel and zinc have no live price. They stay at the starting price unless you set your own, and are labeled as fixed, not live.
- Starting prices, used until a real one arrives: gold $2,740.00, silver $32.50, copper $4.35, nickel $7.40, zinc $1.38.
- The starting prices are built in and may be long out of date, so they are never shown as if they were current (see "What you see").
- Prices are fetched when the app opens, when signal returns, every minute while it is on screen, and when you come back to it after 30 seconds or more. "Refresh live spot prices" fetches at once. It can't be pressed with no signal.
- The last prices fetched are kept on this device and used if new ones cannot be had.

## What you see
"Live and cached metal spot prices" shows gold as "Au" and silver as "Ag", and how far to trust them:
- "Live" only if the latest update of gold and silver worked, from any of the three sources.
- If the latest update failed, or none has finished since the app opened, it shows how old the prices are instead, such as "Just now", "5m ago" or "3h ago". This shows on phones too. The next update that works brings "Live" back.
- "Offline" with no signal, and "Custom" if you set any price yourself, take the place of "Live". If the latest update did not work, the age is shown beside them.
- If no price has ever been fetched, there is no age. It says "Not current" instead, and under the prices "Built-in prices, not current. Refresh when you have signal, or set your own." That line stays until gold and silver are both fetched or your own.
- On wide screens the age is always shown, also beside "Live".

## Your own prices
"Edit custom spot overrides", or pressing a price, opens "Spot Price Overrides".
- It has the fields "Gold (Au)" and "Silver (Ag)". "Base Metal Rates (Cu / Ni / Zn per lb)" shows "Copper (Cu)", "Nickel (Ni)" and "Zinc (Zn)".
- Under each is the price it would have otherwise, such as "Feed: $30.00 /ozt". One that has never been fetched says "Built-in: $2,740.00 /ozt, not current" instead.
- Nickel and zinc say "Fixed: $7.40 /lb, not live" and "Fixed: $1.38 /lb, not live". Their buttons to put them back are "Reset Nickel to fixed rate" and "Reset Zinc to fixed rate".
- If new prices arrive while it is open, what you typed stays. The price under each field, and any field you have not changed, follow the new prices. A field you did not change never becomes your own price.
- A changed one also says "Custom" and gets a button to put it back, such as "Reset Silver to feed rate".
- "Apply Spot Rates" uses them everywhere at once. They are kept until you change them, and new live prices do not replace them.
- An empty field means the usual price. A price below zero is not accepted.
- "Reset All to Live" removes all of your own prices. "Close spot editor" changes nothing.

```
check: live prices are used
  open
  see "Au $4,000.00" in "Live and cached metal spot prices"
  see "Ag $30.00" in "Live and cached metal spot prices"
  see "Live" in "Live and cached metal spot prices"
```

```
check: prices update every minute
  open
  see "$30.00" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAG gives {"price": 31}
  later 1 minute
  see "$31.00" in "Live and cached metal spot prices"
```

```
check: refresh fetches at once
  open
  see "$30.00" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAG gives {"price": 29.5}
  press "Refresh live spot prices"
  see "$29.50" in "Live and cached metal spot prices"
```

```
check: "Live" goes away when an update fails
  open
  see "Live" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAU fails
  web https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json fails
  web https://latest.currency-api.pages.dev/v1/currencies/usd.json fails
  later 5 minutes
  see "5m ago" in "Live and cached metal spot prices"
  see no "Live" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAU gives {"price": 4000}
  press "Refresh live spot prices"
  see "Live" in "Live and cached metal spot prices"
```

```
check: built-in prices are marked as not current
  web https://api.gold-api.com/price/XAU fails
  web https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json fails
  web https://latest.currency-api.pages.dev/v1/currencies/usd.json fails
  open
  see "$2,740.00" in "Live and cached metal spot prices"
  see "Not current" in "Live and cached metal spot prices"
  see no "Live" in "Live and cached metal spot prices"
  see "Built-in prices, not current."
  press "Edit custom spot overrides"
  see "Built-in: $2,740.00 /ozt, not current" in "Spot Price Overrides"
  press "Close spot editor"
  web https://api.gold-api.com/price/XAU gives {"price": 4000}
  press "Refresh live spot prices"
  see "Live" in "Live and cached metal spot prices"
  see no "Built-in prices, not current."
```

```
check: nickel and zinc are fixed, not live
  open
  see "Live" in "Live and cached metal spot prices"
  press "Edit custom spot overrides"
  press "Base Metal Rates (Cu / Ni / Zn per lb)"
  see "Feed: $5.00 /lb" in "Spot Price Overrides"
  see "Fixed: $7.40 /lb, not live" in "Spot Price Overrides"
  see "Fixed: $1.38 /lb, not live" in "Spot Price Overrides"
```

```
check: an update leaves what you are typing alone
  open
  see "$30.00" in "Live and cached metal spot prices"
  press "Edit custom spot overrides"
  type "28" into "Silver (Ag)"
  web https://api.gold-api.com/price/XAU gives {"price": 4100}
  web https://api.gold-api.com/price/XAG gives {"price": 31}
  later 1 minute
  see "Feed: $31.00 /ozt" in "Spot Price Overrides"
  see "28" in "Spot Price Overrides"
  press "Apply Spot Rates"
  see "$28.00" in "Live and cached metal spot prices"
  see "$4,100.00" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAU gives {"price": 4200}
  later 1 minute
  see "$4,200.00" in "Live and cached metal spot prices"
  see "$28.00" in "Live and cached metal spot prices"
```

```
check: large prices have a comma
  web https://api.gold-api.com/price/XAG gives {"price": 1250}
  open
  see "$1,250.00" in "Live and cached metal spot prices"
  press "$1 FV Calculator"
  see "Multiplier at $1,250.00/ozt" in "Junk silver face value calculator"
  press "Edit custom spot overrides"
  see "Feed: $4,000.00 /ozt" in "Spot Price Overrides"
  see "Feed: $1,250.00 /ozt" in "Spot Price Overrides"
```

```
check: no refresh without signal
  open
  see "Live" in "Live and cached metal spot prices"
  offline
  can't press "Refresh live spot prices"
```

```
check: the second source is used when the first fails
  web https://api.gold-api.com/price/XAU fails
  web https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json gives {"usd": {"xau": 0.0002, "xag": 0.025}}
  open
  see "$5,000.00" in "Live and cached metal spot prices"
  see "$40.00" in "Live and cached metal spot prices"
```

```
check: the third source is used when two fail
  web https://api.gold-api.com/price/XAG fails
  web https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json fails
  web https://latest.currency-api.pages.dev/v1/currencies/usd.json gives {"usd": {"xau": 0.0002, "xag": 0.025}}
  open
  see "$5,000.00" in "Live and cached metal spot prices"
  see "$40.00" in "Live and cached metal spot prices"
```

```
check: the last prices are kept when every source fails
  open
  see "$30.00" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAU fails
  web https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json fails
  web https://latest.currency-api.pages.dev/v1/currencies/usd.json fails
  reload
  see "$4,000.00" in "Live and cached metal spot prices"
  see "$30.00" in "Live and cached metal spot prices"
```

```
check: a dealer's silver price is used and kept
  press "Edit custom spot overrides"
  type "28" into "Silver (Ag)"
  press "Apply Spot Rates"
  see "$28.00" in "Live and cached metal spot prices"
  see "Custom" in "Live and cached metal spot prices"
  type "American Silver Eagle (1 oz)" into "Search U.S. coins"
  see "American Silver Eagle (1 oz)" in "U.S. coin melt catalog"
  see "$28.00" in "U.S. coin melt catalog"
  see "$4,000.00" in "Live and cached metal spot prices"
  reload
  see "$28.00" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAU gives {"price": 4100}
  later 1 minute
  see "$4,100.00" in "Live and cached metal spot prices"
  see "$28.00" in "Live and cached metal spot prices"
```

```
check: going back to live prices
  press "Edit custom spot overrides"
  type "28" into "Silver (Ag)"
  press "Apply Spot Rates"
  see "$28.00" in "Live and cached metal spot prices"
  press "Edit custom spot overrides"
  press "Reset All to Live"
  see "$30.00" in "Live and cached metal spot prices"
  see no "Custom" in "Live and cached metal spot prices"
```

```
check: a price below zero is not accepted
  open
  see "$30.00" in "Live and cached metal spot prices"
  press "Edit custom spot overrides"
  type "-5" into "Silver (Ag)"
  press "Apply Spot Rates"
  see "Spot Price Overrides"
  press "Close spot editor"
  see "$30.00" in "Live and cached metal spot prices"
```

```
check: your own copper price
  press "Edit custom spot overrides"
  press "Base Metal Rates (Cu / Ni / Zn per lb)"
  type "10" into "Copper (Cu)"
  press "Apply Spot Rates"
  type "copper lincoln" into "Search U.S. coins"
  see "$0.0656" in "U.S. coin melt catalog"
```

```
picture: your own prices
  press "Edit custom spot overrides"
```
