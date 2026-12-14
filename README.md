# Bank-Visualizer

[Open CashCount](https://fallbest0.github.io/Bank-Visualizer/) to visualize US dollars as bills and coins. Type an amount up to $999,999.99 or use the quick-add buttons.

- **Hand** fans out up to 12 bills and shows the coins in the other palm.
- **Grid** groups denominations in stacks of up to four.
- **List** shows the quantity and subtotal for each denomination.

The labels always show the exact counts. The calculator works in integer cents and uses the largest denomination that fits, starting with $100, $50, $20, $10, $5 and $1 bills, then quarters, dimes, nickels and pennies.

Use the moon or sun button in the header to switch between light and dark mode. CashCount follows the device theme until you choose one. It saves your preference in this browser when local storage is available. Animations respect the device’s reduced-motion setting.

## Run locally

Open `index.html` in a browser. All calculations run locally. No build step or external dependencies are required.

## Assets

- Banknote images from the [U.S. Currency Education Program](https://www.uscurrency.gov/denominations).
- Coin images from the [U.S. Mint circulating coin image library](https://www.usmint.gov/news/image-library/circulating).
- The hand image was generated for CashCount.
- DM Sans is distributed under the [SIL Open Font License](assets/OFL.txt).
