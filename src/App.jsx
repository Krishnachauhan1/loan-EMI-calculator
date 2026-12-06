import EmiCalculator from "./EmiCalculator.jsx";

export default function App() {
  return (
    <main className="page">
      <header className="masthead">
        <p className="eyebrow">Reducing balance</p>
        <h1>Loan EMI calculator</h1>
        <p className="lede">
          Estimate the monthly instalment and the total interest on a loan.
          The figure updates as you edit the amount, rate, and tenure.
        </p>
      </header>
      <EmiCalculator />
    </main>
  );
}
