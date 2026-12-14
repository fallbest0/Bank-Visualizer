# Bank-Visualizer

CashCount visualizes US dollars as a collection of bills and coins. Enter an amount up to $999,999.99 or use the quick-add buttons. Choose **Grid** for stacks of cash or **List** for exact subtotals.

The calculator uses integer cents. It takes the largest denomination that fits, starting with $100, $50, $20, $10, $5 and $1 bills, followed by quarters, dimes, nickels and pennies. For example, $273.68 gives seven bills and seven coins. The badges show the full counts even when a stack has more than four bills.

## Run locally

Open `index.html` in a browser. No dependencies, build step or server are required. All calculations run in the browser.

## Assets

- Banknote images from the [U.S. Currency Education Program](https://www.uscurrency.gov/denominations).
- Coin images from the [U.S. Mint circulating coin image library](https://www.usmint.gov/news/image-library/circulating).
- DM Sans is distributed under the [SIL Open Font License](assets/OFL.txt).
