# Prices
Every value in the app comes from five metal prices: gold and silver per troy ounce, copper, nickel and zinc per pound.

## Where they come from
- Gold, silver and copper come from Gold-API: `https://api.gold-api.com/price/XAU`, `/XAG` and `/HG`.
- If gold or silver cannot be had there, both come from a daily exchange-rate list instead: first `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json`, then `https://latest.currency-api.pages.dev/v1/currencies/usd.json`. These say how much gold ("xau") and silver ("xag") one dollar buys. Copper then stays as it was.
- Nickel and zinc have no live price. They stay at the starting price unless you set your own.
- Starting prices, used until a real one arrives: gold $2,740.00, silver $32.50, copper $4.35, nickel $7.40, zinc $1.38.
- Prices are fetched when the app opens, when signal returns, every minute while it is on screen, and when you come back to it after 30 seconds or more. "Refresh live spot prices" fetches at once. It can't be pressed with no signal.
- The last prices fetched are kept on this device and used if new ones cannot be had.

## What you see
"Live and cached metal spot prices" shows gold as "Au" and silver as "Ag", and one word: "Live" after a fetch, "Offline" with no signal, or "Custom" if you set any price yourself. On wide screens it also shows how old the prices are, such as "Just now" or "5m ago".

## Your own prices
"Edit custom spot overrides", or pressing a price, opens "Spot Price Overrides".
- It has the fields "Gold (Au)" and "Silver (Ag)". "Base Metal Rates (Cu / Ni / Zn per lb)" shows "Copper (Cu)", "Nickel (Ni)" and "Zinc (Zn)".
- Under each is the price it would have otherwise, such as "Feed: $30.00 /ozt". A changed one also says "Custom" and gets a button to put it back, such as "Reset Silver to feed rate".
- "Apply Spot Rates" uses them everywhere at once. They are kept until you change them, and new live prices do not replace them.
- An empty field means the usual price. A price below zero is not accepted.
- "Reset All to Live" removes all of your own prices. "Close spot editor" changes nothing.

check: live prices are used
  open
  see "Au $4,000.00" in "Live and cached metal spot prices"
  see "Ag $30.00" in "Live and cached metal spot prices"
  see "Live" in "Live and cached metal spot prices"

check: prices update every minute
  open
  see "$30.00" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAG gives {"price": 31}
  later 1 minute
  see "$31.00" in "Live and cached metal spot prices"

check: refresh fetches at once
  open
  see "$30.00" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAG gives {"price": 29.5}
  press "Refresh live spot prices"
  see "$29.50" in "Live and cached metal spot prices"

check: no refresh without signal
  open
  see "Live" in "Live and cached metal spot prices"
  offline
  can't press "Refresh live spot prices"

check: the second source is used when the first fails
  web https://api.gold-api.com/price/XAU fails
  web https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json gives {"usd": {"xau": 0.0002, "xag": 0.025}}
  open
  see "$5,000.00" in "Live and cached metal spot prices"
  see "$40.00" in "Live and cached metal spot prices"

check: the third source is used when two fail
  web https://api.gold-api.com/price/XAG fails
  web https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json fails
  web https://latest.currency-api.pages.dev/v1/currencies/usd.json gives {"usd": {"xau": 0.0002, "xag": 0.025}}
  open
  see "$5,000.00" in "Live and cached metal spot prices"
  see "$40.00" in "Live and cached metal spot prices"

check: the last prices are kept when every source fails
  open
  see "$30.00" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAU fails
  web https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json fails
  web https://latest.currency-api.pages.dev/v1/currencies/usd.json fails
  reload
  see "$4,000.00" in "Live and cached metal spot prices"
  see "$30.00" in "Live and cached metal spot prices"

check: a dealer's silver price is used and kept
  press "Edit custom spot overrides"
  type "28" into "Silver (Ag)"
  press "Apply Spot Rates"
  see "$28.00" in "Live and cached metal spot prices"
  see "Custom" in "Live and cached metal spot prices"
  type "eagle (1 oz)" into "Search U.S. coins"
  see "American Silver Eagle (1 oz) 1986–Present · .999 Ag $28.00" in "U.S. coin melt catalog"
  see "$4,000.00" in "Live and cached metal spot prices"
  reload
  see "$28.00" in "Live and cached metal spot prices"
  web https://api.gold-api.com/price/XAU gives {"price": 4100}
  later 1 minute
  see "$4,100.00" in "Live and cached metal spot prices"
  see "$28.00" in "Live and cached metal spot prices"

check: going back to live prices
  press "Edit custom spot overrides"
  type "28" into "Silver (Ag)"
  press "Apply Spot Rates"
  see "$28.00" in "Live and cached metal spot prices"
  press "Edit custom spot overrides"
  press "Reset All to Live"
  see "$30.00" in "Live and cached metal spot prices"
  see no "Custom" in "Live and cached metal spot prices"

check: a price below zero is not accepted
  open
  see "$30.00" in "Live and cached metal spot prices"
  press "Edit custom spot overrides"
  type "-5" into "Silver (Ag)"
  press "Apply Spot Rates"
  see "Spot Price Overrides"
  press "Close spot editor"
  see "$30.00" in "Live and cached metal spot prices"

check: your own copper price
  press "Edit custom spot overrides"
  press "Base Metal Rates (Cu / Ni / Zn per lb)"
  type "10" into "Copper (Cu)"
  press "Apply Spot Rates"
  type "copper lincoln" into "Search U.S. coins"
  see "$0.0656" in "U.S. coin melt catalog"

picture: your own prices
  press "Edit custom spot overrides"
