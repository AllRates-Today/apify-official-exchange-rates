# Central Bank Exchange Rates

This Actor returns the latest **official exchange rates** set by central banks, tax offices and customs authorities, as one clean table. Each row carries the date the rate belongs to and the institution that set it, so you can use it for invoices, VAT, customs and month-end work.

## What you get

| Field | Example | Meaning |
|---|---|---|
| `bank` | `ecb` | The institution that set the rate |
| `rateDate` | `2026-12-29` | The day the rate belongs to |
| `source`, `target` | `EUR`, `USD` | 1 unit of source equals `rate` units of target |
| `rate` | `1.0662` | The official rate |
| `rateType` | `reference` | Reference, buy, sell or middle, depending on the institution |
| `derived` | `false` | `true` when the pair was calculated from the institution's other rates |

## Input

- **Sources:** a list of codes, such as `ecb`, `fed`, `boe`. See [all 141 central banks and 68 tax and customs authorities](https://allratestoday.com/central-bank-rates-api/institutions/).
- **From / To currency:** set both to get one pair, or leave both empty for the full table.
- **API key:** needed for tax and customs authorities and for some central banks. You can get a [free key](https://allratestoday.com/register).

```json
{ "banks": ["ecb"], "source": "USD", "target": "EUR" }
```

## Good to know

- Most central banks release rates on business days only. On a Sunday you get Friday's rate, and `rateDate` says so.
- If one source fails, the others are still saved. The reason is in the log.
- These are not live market prices. For real-time rates see the [exchange rate API](https://allratestoday.com/exchange-rate-api/).
- Past dates need a paid plan and are not part of this Actor.

Made by [AllRatesToday](https://allratestoday.com/). Source code: [GitHub](https://github.com/AllRates-Today/apify-official-exchange-rates).

<sub>AllRatesToday is a trading name of ALLRATESTODAY LIMITED, registered in England and Wales, company number 17660007.</sub>
