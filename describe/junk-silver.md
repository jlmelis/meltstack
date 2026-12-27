# Junk silver
Dealers often buy old silver coins by the face value of the whole bag. The tab "$1 FV Calculator" says what a bag is worth without counting coins.

- "Total Face Value (USD)" starts at 10. The buttons "$1", "$5", "$10", "$25", "$50" and "$100" fill it in.
- You choose how much silver a dollar of face value holds:
  - "90% Circulated 0.715 ozt/$1": worn dimes, quarters and halves. Chosen at first.
  - "90% Exact Mint 0.7234 ozt/$1": as new. Worked out with 0.72339.
  - "40% Halves 0.2958 ozt/$1": 1965–1970 Kennedy halves. Worked out with 0.29579.
- It shows "Total Melt Value", "Silver Content (ASW)", and how many times face value that is, such as "21.45× face".
- The button to add it to the stack says the amount: "Add $10.00 FV to Stack". It says "Added to Stack" for a moment. With nothing or zero typed it can't be pressed.
- Adding the same kind again adds to the one already in the stack.

```
check: ten dollars of worn silver
  press "$1 FV Calculator"
  see "$214.50" in "Junk silver face value calculator"
  see "7.1500 ozt" in "Junk silver face value calculator"
  see "21.45× face" in "Junk silver face value calculator"
```

```
check: the other two weights
  press "$1 FV Calculator"
  press "$100"
  press "90% Exact Mint 0.7234 ozt/$1"
  see "$2,170.17" in "Junk silver face value calculator"
  press "40% Halves 0.2958 ozt/$1"
  see "$887.37" in "Junk silver face value calculator"
```

```
check: adding the same kind twice makes one line
  press "$1 FV Calculator"
  press "Add $10.00 FV to Stack"
  see "Added to Stack"
  later 2 seconds
  type "5" into "Total Face Value (USD)"
  press "Add $5.00 FV to Stack"
  press "Stack Melt $321.75 Face $15.00 · 10.725 ozt Ag Breakdown (1)"
  see "90% Junk Silver (Circulated)" in "Stack Breakdown"
  see "$15.00 face" in "Stack Breakdown"
  see "10.725 ozt Ag" in "Stack Breakdown"
```

```
check: nothing typed cannot be added
  press "$1 FV Calculator"
  type "" into "Total Face Value (USD)"
  can't press "Add $0.00 FV to Stack"
```

```
picture: junk silver
  press "$1 FV Calculator"
```
