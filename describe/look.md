# Look
Calm and compact, so prices can be read at a glance at a counter.

- Made for a phone held upright. Coins are in one column on a phone, two on a small tablet, three on a wide screen.
- Buttons and fields are at least 44px high.
- Names are in Outfit, text in Plus Jakarta Sans, and all numbers in JetBrains Mono, so digits line up. Without them, the device's own fonts are used.
- Cards have round corners and thin borders, and grow taller when a name wraps. A coin in your stack has an amber border.
- Each coin has a small round badge with its metal: "Ag", "Au", "Cu", "Zn" or "Ni".
- In "$1 FV Calculator", the "× face" value lines up with its label "Multiplier at $30.00/ozt": both start at the same left edge on a phone, and end at the same right edge on a wide screen.
- Light: page #F8F9FA, cards white, text near black, main buttons near black.
- Dark: page #0B0F14, cards #11151C, text near white, main buttons amber.
- Amber marks gold, your own prices and what is in your stack. Prices that are not current are never green. Green marks live prices and coins worth more than their face value.
- The first time, light or dark follows the device. The button at the top, "Switch to dark theme" or "Switch to light theme", changes it, and the choice is kept.

```
check: switching to dark is kept
  press "Switch to dark theme"
  see "Live" in "Live and cached metal spot prices"
  reload
  press "Switch to light theme"
  see saved meltstack_theme "light"
```

```
picture: the coin list
  open
  see "$2.17" in "U.S. coin melt catalog"
```
