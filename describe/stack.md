# The stack
The stack is the pile you are adding up: coins you counted, and junk silver by face value.

- The bar at the bottom always shows the total: "Stack Melt", the face value, the ounces of silver ("Ag") and gold ("Au"), and "Breakdown" with the number of lines.
- The whole bar is one button, and its name is everything written on it. It opens "Stack Breakdown".
- "Stack Breakdown" shows "Total Melt", "Total Face", "Silver (ASW)" and "Gold (AGW)", then a line for each kind of coin and each kind of junk silver, with its face value, ounces and worth.
- Under its title it counts what is there: "1 line item · 1 coin", or "2 line items · 12 coins". Junk silver is not counted as coins.
- Every name in it can be read whole on a phone, so two sizes of the same coin can be told apart.
- Each coin line has buttons for one fewer, one more, and removing it, such as "Decrease 90% Silver Dime", "Increase 90% Silver Dime" and "Remove 90% Silver Dime". One fewer than one removes it.
- Each junk silver line can have a dollar of face value added or taken away, such as "Add $1 face to 90% Junk Silver (Circulated)" and "Subtract $1 face from 90% Junk Silver (Circulated)", and can be removed. At $1 or less, subtracting can't be pressed.
- Between those two buttons is the exact face value with cents, such as "$2.40", never rounded to a dollar.
- "Clear Lot" asks first. It opens "Clear your whole stack?", which says "This can't be undone." "Keep Stack" changes nothing and goes back to "Stack Breakdown". "Yes, Clear It" empties the stack and closes both.
- "Collapse stack drawer", or pressing outside it, closes it.
- When empty it says "Your lot is currently empty."
- When prices change, every total changes with them.
- The stack is kept on this device until you clear it. Stacks people already have must keep working: they are saved as in the check "a stack saved earlier still opens", using the "saved as" names in "coins".

```
check: coins and gold add up
  press "Expand All"
  type "10" into "Quantity of 90% Silver Dime"
  type "2" into "Quantity of American Gold Eagle (1/10 oz)"
  see "Stack Melt $821.70"
  see "Face $11.00"
  see "0.7234 ozt Ag"
  see "0.2000 ozt Au"
  press "Stack Melt $821.70 Face $11.00 · 0.7234 ozt Ag · 0.2000 ozt Au Breakdown (2)"
  see "Total Melt $821.70" in "Stack Breakdown"
  see "Total Face $11.00" in "Stack Breakdown"
  see "90% Silver Dime" in "Stack Breakdown"
  see "$1.00 face" in "Stack Breakdown"
  see "0.7234 ozt Ag" in "Stack Breakdown"
  see "10 $21.70" in "Stack Breakdown"
  see "American Gold Eagle (1/10 oz)" in "Stack Breakdown"
  see "$10.00 face" in "Stack Breakdown"
  see "0.2000 ozt Au" in "Stack Breakdown"
  see "2 $800.00" in "Stack Breakdown"
```

```
check: changing and removing a line
  press "Expand All"
  type "2" into "Quantity of American Silver Eagle (1 oz)"
  type "1" into "Quantity of 90% Silver Dime"
  press "Stack Melt $62.17 Face $2.10 · 2.0723 ozt Ag Breakdown (2)"
  press "Increase American Silver Eagle (1 oz)"
  see "Total Melt $92.17" in "Stack Breakdown"
  press "Decrease 90% Silver Dime"
  see no "90% Silver Dime" in "Stack Breakdown"
  see "Total Melt $90.00" in "Stack Breakdown"
  press "Remove American Silver Eagle (1 oz)"
  see "Your lot is currently empty." in "Stack Breakdown"
```

```
check: clearing the stack
  press "Expand All"
  type "2" into "Quantity of American Silver Eagle (1 oz)"
  press "Stack Melt $60.00 Face $2.00 · 2.0000 ozt Ag Breakdown (1)"
  press "Clear Lot"
  see "This can't be undone." in "Clear your whole stack?"
  press "Yes, Clear It"
  see "Stack Melt $0.00"
  reload
  see "Stack Melt $0.00"
```

```
check: changing your mind about clearing
  press "Expand All"
  type "2" into "Quantity of American Silver Eagle (1 oz)"
  press "Stack Melt $60.00 Face $2.00 · 2.0000 ozt Ag Breakdown (1)"
  press "Clear Lot"
  press "Keep Stack"
  see "Total Melt $60.00" in "Stack Breakdown"
  reload
  see "Stack Melt $60.00"
```

```
check: the stack survives closing the app
  press "Expand All"
  type "2" into "Quantity of American Silver Eagle (1 oz)"
  see "Stack Melt $60.00"
  reload
  see "Stack Melt $60.00"
```

```
check: the total follows the price
  press "Expand All"
  type "2" into "Quantity of American Silver Eagle (1 oz)"
  see "Stack Melt $60.00"
  web https://api.gold-api.com/price/XAG gives {"price": 31}
  later 1 minute
  see "Stack Melt $62.00"
```

```
check: a dollar more of junk silver
  press "$1 FV Calculator"
  press "Add $10.00 FV to Stack"
  press "Stack Melt $214.50 Face $10.00 · 7.1500 ozt Ag Breakdown (1)"
  press "Add $1 face to 90% Junk Silver (Circulated)"
  see "Total Melt $235.95" in "Stack Breakdown"
```

```
check: a dollar less of junk silver
  press "$1 FV Calculator"
  press "Add $10.00 FV to Stack"
  press "Stack Melt $214.50 Face $10.00 · 7.1500 ozt Ag Breakdown (1)"
  press "Subtract $1 face from 90% Junk Silver (Circulated)"
  see "Total Melt $193.05" in "Stack Breakdown"
  see "Total Face $9.00" in "Stack Breakdown"
  press "Subtract $1 face from 90% Junk Silver (Circulated)" 8 times
  see "Total Melt $21.45" in "Stack Breakdown"
  see "Total Face $1.00" in "Stack Breakdown"
  can't press "Subtract $1 face from 90% Junk Silver (Circulated)"
```

```
check: junk silver amounts are not rounded
  press "$1 FV Calculator"
  type "2.4" into "Total Face Value (USD)"
  press "Add $2.40 FV to Stack"
  press "Stack Melt $51.48 Face $2.40 · 1.7160 ozt Ag Breakdown (1)"
  see "90% Junk Silver (Circulated)" in "Stack Breakdown"
  see "$2.40 face" in "Stack Breakdown"
  see "1.7160 ozt Ag" in "Stack Breakdown"
  see "$2.40 $51.48" in "Stack Breakdown"
```

```
check: one coin is not "coins"
  press "Expand All"
  type "1" into "Quantity of American Silver Eagle (1 oz)"
  press "Stack Melt $30.00 Face $1.00 · 1.0000 ozt Ag Breakdown (1)"
  see "1 line item · 1 coin" in "Stack Breakdown"
  press "Increase American Silver Eagle (1 oz)"
  see "1 line item · 2 coins" in "Stack Breakdown"
```

```
check: the breakdown fits a phone
  press "Expand All"
  type "10" into "Quantity of 90% Silver Dime"
  type "2" into "Quantity of American Gold Eagle (1/10 oz)"
  press "Stack Melt $821.70 Face $11.00 · 0.7234 ozt Ag · 0.2000 ozt Au Breakdown (2)"
  see "American Gold Eagle (1/10 oz)" in "Stack Breakdown"
  fits a phone
```

```
check: a stack saved earlier still opens
  saved meltstack_lot_v1 {"quantities": {"silver-90-dime": 10}, "junkLots": [{"id": "junk-circulated-90", "faceValue": 5, "standard": "circulated-90"}, {"id": "junk-exact-90", "faceValue": 1, "standard": "exact-90"}, {"id": "junk-kennedy-40", "faceValue": 1, "standard": "kennedy-40"}]}
  open
  see "Stack Melt $159.53"
  see "Face $8.00"
  see "5.3176 ozt Ag"
```

```
picture: a stack
  press "Expand All"
  type "10" into "Quantity of 90% Silver Dime"
  type "2" into "Quantity of American Gold Eagle (1/10 oz)"
  press "Stack Melt $821.70 Face $11.00 · 0.7234 ozt Ag · 0.2000 ozt Au Breakdown (2)"
```
