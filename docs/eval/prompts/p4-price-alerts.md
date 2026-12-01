Build a "Price alerts" screen for Euro Desk, our FX monitoring app. Make it a new prototype in this repo.

Users get notified when a euro exchange rate crosses a level:
- A form to create an alert: currency (USD, GBP, CHF, JPY), condition (rises above / falls below), the level, and how to notify (email, push).
- A list of existing alerts with pair, condition, level, current rate and status (active, triggered, paused). Each alert can be paused, resumed or deleted.
- Deleting an alert asks for confirmation in a dialog first.
- When there are no alerts, explain how alerts work.

Use mock data: 6 alerts, 2 triggered, 1 paused.
