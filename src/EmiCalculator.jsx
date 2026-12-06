import { useDispatch, useSelector } from "react-redux";
import { formatInr } from "./emi.js";
import {
  amountChanged,
  annualRateChanged,
  selectLoan,
  selectLoanEvaluation,
  tenureChanged,
  tenureUnitChanged,
} from "./loanSlice.js";

function formatRate(rate) {
  return `${Number(rate.toFixed(2))}%`;
}

export default function EmiCalculator() {
  const dispatch = useDispatch();
  const { amount, annualRate, tenure, tenureUnit } = useSelector(selectLoan);
  const evaluation = useSelector(selectLoanEvaluation);
  const { errors, result } = evaluation;
  const ready = evaluation.ok;

  const summary = ready
    ? `Monthly EMI ${formatInr(result.emi)}. Total interest ${formatInr(result.totalInterest)}.`
    : "Enter a valid amount, interest rate, and tenure.";

  const interestShare = ready && result.totalPayable > 0 ? result.totalInterest : 0;

  return (
    <section className="calculator" aria-labelledby="calculator-title">
      <h2 id="calculator-title" className="sr-only">
        Loan details and repayment estimate
      </h2>
      <p className="sr-only" aria-live="polite">
        {summary}
      </p>

      <form className="form" noValidate onSubmit={(event) => event.preventDefault()}>
        <div className="field">
          <label htmlFor="loan-amount">Loan amount</label>
          <div className="control" data-invalid={errors.amount ? "true" : "false"}>
            <span className="affix" aria-hidden="true">
              ₹
            </span>
            <input
              id="loan-amount"
              name="amount"
              inputMode="decimal"
              autoComplete="off"
              spellCheck="false"
              maxLength={16}
              placeholder="5,00,000"
              value={amount}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? "amount-error" : undefined}
              onChange={(event) => dispatch(amountChanged(event.target.value))}
            />
          </div>
          {errors.amount ? (
            <p id="amount-error" className="error">
              {errors.amount}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="interest-rate">Annual interest rate</label>
          <div className="control" data-invalid={errors.rate ? "true" : "false"}>
            <input
              id="interest-rate"
              name="annualRate"
              inputMode="decimal"
              autoComplete="off"
              spellCheck="false"
              maxLength={6}
              placeholder="8.5"
              value={annualRate}
              aria-invalid={Boolean(errors.rate)}
              aria-describedby={errors.rate ? "rate-error" : undefined}
              onChange={(event) => dispatch(annualRateChanged(event.target.value))}
            />
            <span className="affix" aria-hidden="true">
              %
            </span>
          </div>
          {errors.rate ? (
            <p id="rate-error" className="error">
              {errors.rate}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="tenure">Tenure</label>
          <div className="control" data-invalid={errors.tenure ? "true" : "false"}>
            <input
              id="tenure"
              name="tenure"
              inputMode="decimal"
              autoComplete="off"
              spellCheck="false"
              maxLength={6}
              placeholder={tenureUnit === "years" ? "5" : "60"}
              value={tenure}
              aria-invalid={Boolean(errors.tenure)}
              aria-describedby={errors.tenure ? "tenure-error" : "tenure-hint"}
              onChange={(event) => dispatch(tenureChanged(event.target.value))}
            />
            <label className="sr-only" htmlFor="tenure-unit">
              Tenure unit
            </label>
            <select
              id="tenure-unit"
              name="tenureUnit"
              value={tenureUnit}
              onChange={(event) => dispatch(tenureUnitChanged(event.target.value))}
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
          {errors.tenure ? (
            <p id="tenure-error" className="error">
              {errors.tenure}
            </p>
          ) : (
            <p id="tenure-hint" className="hint">
              Years can include halves and quarters, such as 2.5. Months are whole numbers, up to 480.
            </p>
          )}
        </div>
      </form>

      <div className="results">
        <div>
          <p className="results-kicker">Monthly EMI</p>
          <p className="emi-value">{ready ? formatInr(result.emi) : "—"}</p>
          <p className="results-context">
            {ready
              ? `${formatInr(result.principal)} at ${formatRate(result.annualRate)} for ${result.months} months`
              : "Check the highlighted fields to update this estimate."}
          </p>

          <div className="stats">
            <p className="stat">
              <span>Total interest</span>
              <strong>{ready ? formatInr(result.totalInterest) : "—"}</strong>
            </p>
            <p className="stat">
              <span>Total payable</span>
              <strong>{ready ? formatInr(result.totalPayable) : "—"}</strong>
            </p>
          </div>

          <div className="bar" aria-hidden="true">
            <div className="bar-principal" style={{ flex: ready ? result.principal : 1 }} />
            <div className="bar-interest" style={{ flex: ready ? interestShare : 0 }} />
          </div>
          <div className="legend">
            <span>
              <i className="swatch swatch-principal" />
              Principal
            </span>
            <span>
              <i className="swatch swatch-interest" />
              Interest
            </span>
          </div>
        </div>

        <p className="footnote">
          Rounded to paise on a reducing balance. A zero-interest loan shows no interest, and the last
          instalment may differ by a few paise. This is an estimate, not a loan offer.
        </p>
      </div>
    </section>
  );
}
