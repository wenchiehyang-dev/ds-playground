Build a "Trade ticket" screen for Euro Desk, our FX trading app. Make it a new prototype in this repo.

Users place a currency order in three steps:
1. Enter: pair (EUR/USD, EUR/GBP, EUR/CHF), side (buy or sell), amount in EUR, order type (market or limit). A limit order also needs a limit price. Show the live rate and the estimated amount in the other currency while the user types.
2. Review: a summary of the order with the rate, the fee (0.1%, minimum 2 EUR) and the total. The user can go back and edit, or confirm.
3. Result: a success state with an order number, or an error state ("The rate moved, please review again") that leads back to step 2.

Validate the form: amount between 100 and 1,000,000 EUR; limit price required and positive for limit orders. Show errors next to the fields.

Use mock data.
