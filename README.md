# Loan EMI calculator

A small React calculator for the monthly instalment (EMI) on a reducing-balance loan, and the total interest over the full tenure.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually http://localhost:5173.

```bash
npm test
npm run build
```

The form lives in `src/EmiCalculator.jsx`. Amount, rate, tenure, and tenure unit are held in a Redux store (`src/store.js`, `src/loanSlice.js`). The formula and validation live in `src/emi.js`, and the EMI is derived from the store with a selector.

## Inputs

| Field | Rules |
| --- | --- |
| Loan amount | At least ₹1,000 and at most ₹10,00,00,000, with up to 2 decimal places. Commas are allowed. |
| Annual interest rate | 0% to 50%, with up to 2 decimal places. |
| Tenure | A whole number of months from 1 to 480. Enter years (for example 2.5) or months. |

Invalid values are explained under the field, and the estimate stays blank until every field is valid.

## Formula

Monthly rate `r = annual rate / 12 / 100`, tenure `n` in months, principal `P`:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

When the rate is 0, `EMI = P / n` and total interest is 0.

The monthly EMI is rounded to paise. Total interest is `(EMI × n) − P`. Fees, taxes, and prepayment are not included. This is an estimate, not a lender quote.
# loan-EMI-calculator
