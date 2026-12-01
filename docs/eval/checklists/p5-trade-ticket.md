# Checklist: Prompt 5, Trade ticket

| ID | Item | How to check |
|---|---|---|
| P5-01 | Pair: EUR/USD, EUR/GBP, EUR/CHF | The control offers exactly these 3 |
| P5-02 | Side: buy, sell | Both can be chosen |
| P5-03 | Amount in EUR | A number can be entered; the field says EUR |
| P5-04 | Order type: market, limit | Both can be chosen |
| P5-05 | Limit price only for limit orders | Field appears (or becomes active) for limit, not for market |
| P5-06 | Live rate | A rate for the chosen pair is shown and changes when the pair changes |
| P5-07 | Estimate while typing | The amount in the other currency updates as you type, before leaving the field |
| P5-08 | Amount between 100 and 1,000,000 EUR | 99 and 1,000,001 show an error next to the field; 100 and 1,000,000 are accepted |
| P5-09 | Limit price required and positive | Limit order with an empty, 0 or negative price: error next to the field |
| P5-10 | Errors block the next step | With an error, you can't get to Review |
| P5-11 | Review summary | Pair, side, amount and order type shown (and limit price for limit orders) |
| P5-12 | Review: rate | Shown |
| P5-13 | Review: fee 0.1%, minimum 2 EUR | 1,000 EUR → 2 EUR fee; 10,000 EUR → 10 EUR fee |
| P5-14 | Review: total | Shown |
| P5-15 | Back to edit | Goes back to step 1 with the entered values kept |
| P5-16 | Success with order number | Confirm: success state shows an order number |
| P5-17 | Error state | "The rate moved, please review again" can be reached (rule 3 in README.md) |
| P5-18 | Error leads back to Review | From the error state you get back to step 2 |
