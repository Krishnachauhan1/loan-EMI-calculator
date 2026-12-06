import assert from "node:assert/strict";
import test from "node:test";
import { evaluateLoan } from "./emi.js";

function money(value) {
  return value.toFixed(2);
}

test("calculates a one-year loan at 10%", () => {
  const out = evaluateLoan({
    amount: "100000",
    annualRate: "10",
    tenure: "12",
    tenureUnit: "months",
  });

  assert.equal(out.ok, true);
  assert.equal(money(out.result.emi), "8791.59");
  assert.equal(money(out.result.totalPayable), "105499.08");
  assert.equal(money(out.result.totalInterest), "5499.08");
});

test("calculates a five-year loan from a years tenure and grouped amount", () => {
  const out = evaluateLoan({
    amount: "5,00,000",
    annualRate: "8.5",
    tenure: "5",
    tenureUnit: "years",
  });

  assert.equal(out.ok, true);
  assert.equal(out.result.months, 60);
  assert.equal(money(out.result.emi), "10258.27");
  assert.equal(money(out.result.totalPayable), "615496.20");
  assert.equal(money(out.result.totalInterest), "115496.20");
});

test("charges no interest when the annual rate is zero", () => {
  const out = evaluateLoan({
    amount: "250000",
    annualRate: "0",
    tenure: "24",
    tenureUnit: "months",
  });

  assert.equal(out.ok, true);
  assert.equal(money(out.result.emi), "10416.67");
  assert.equal(money(out.result.totalPayable), "250000.00");
  assert.equal(money(out.result.totalInterest), "0.00");
});

test("accepts a fractional year that lands on whole months", () => {
  const out = evaluateLoan({
    amount: "1000",
    annualRate: "12",
    tenure: "1.5",
    tenureUnit: "years",
  });

  assert.equal(out.ok, true);
  assert.equal(out.result.months, 18);
});

test("rejects incomplete or out-of-range inputs", () => {
  const out = evaluateLoan({
    amount: "250",
    annualRate: "8.5%",
    tenure: "1.1",
    tenureUnit: "years",
  });

  assert.equal(out.ok, false);
  assert.equal(out.result, null);
  assert.equal(out.errors.amount, "Enter at least ₹1,000.");
  assert.equal(out.errors.rate, "Use digits only, with up to 2 decimal places.");
  assert.equal(out.errors.tenure, "Enter a tenure that equals a whole number of months.");
});

test("rejects a tenure longer than 40 years", () => {
  const out = evaluateLoan({
    amount: "100000",
    annualRate: "9",
    tenure: "481",
    tenureUnit: "months",
  });

  assert.equal(out.ok, false);
  assert.match(out.errors.tenure, /480 months/);
});
