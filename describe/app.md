# MeltStack
MeltStack tells you what the metal in U.S. coins is worth. It is for someone standing in a coin shop, an estate sale or a flea market, phone in hand, often with poor signal.

What matters most, in order:
1. The melt values are right ("coins", "junk-silver").
2. The metal prices behind them are right, and you can use a dealer's own ("prices").
3. The pile you are adding up is right and is not lost ("stack").
4. All of it works with no signal.

## On the page
- At the top: the name "MeltStack" and a button for light or dark.
- The area "Live and cached metal spot prices", which stays in view as you scroll.
- Two tabs, "Coins" and "$1 FV Calculator". "Coins" is open at first.
- Links to look prices up elsewhere: "Gold-API", "Gold (CNBC)", "Silver (CNBC)" and "Copper (CNBC)".
- A bar along the bottom with the total of your stack, always in view.

## Rules that apply everywhere
- Everything is in U.S. dollars. Gold and silver are weighed in troy ounces ("ozt").
- Every price or amount of $1,000 or more has a comma, such as "$4,000.00". Only the number inside a field you type in is plain.
- Coin names are never cut off, on a phone or a wide screen. A long name wraps onto another line.
- New prices arriving never change what you are typing, in any field.
- There are no accounts and no server. The stack, the prices and the light or dark choice are kept in this browser, on this device only. Nobody else can see them. If the browser's data is cleared they are gone, and there is no backup.
- After one visit with signal, the app opens and works with none. It then shows "Offline mode active — melt calculations are running on locally cached spot rates."
- It can be installed like an app. Where the browser allows it there is an "Install App" button. On an iPhone or iPad an "Install" button opens "Install MeltStack on iOS", which explains how. Once installed, neither shows.
- When a new version is ready it says "App update ready", with a "Reload" button and a way to dismiss it. It never reloads by itself.
- The page contacts only the price addresses in "prices" and Google Fonts. Without the fonts it still works.

```
always:
  web https://fonts.googleapis.com/css2 fails
  web https://api.gold-api.com/price/XAU gives {"price": 4000}
  web https://api.gold-api.com/price/XAG gives {"price": 30}
  web https://api.gold-api.com/price/HG gives {"price": 5}
```

```
check: works with no signal
  open
  see "Live" in "Live and cached metal spot prices"
  press "Expand All"
  type "10" into "Quantity of 90% Silver Dime"
  offline
  reload
  see "Offline mode active"
  see "Offline" in "Live and cached metal spot prices"
  see "$30.00" in "Live and cached metal spot prices"
  see "Stack Melt $21.70"
  press "Expand All"
  press "Increase quantity of 90% Silver Dime"
  see "Stack Melt $23.87"
```

```
check: fits a phone
  press "Expand All"
  fits a phone
  press "$1 FV Calculator"
  fits a phone
```
