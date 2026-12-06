const AMOUNT_MIN_PAISE = 1_000 * 100;
const AMOUNT_MAX_PAISE = 100_000_000 * 100;
const RATE_MAX = 50;
const MONTHS_MIN = 1;
const MONTHS_MAX = 480;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInr(value) {
  return inr.format(value);
}

function normalize(raw) {
  return String(raw ?? "").trim().replace(/,/g, "");
}

function decimalPlaces(normalized) {
  const dot = normalized.indexOf(".");
  return dot === -1 ? 0 : normalized.length - dot - 1;
}

function parseDecimal(raw) {
  const normalized = normalize(raw);
  if (normalized === "") return { empty: true };
  if (normalized.startsWith("-")) return { negative: true };
  if (/^\d+\.$/.test(normalized)) return { incomplete: true };
  if (!/^\d+(\.\d+)?$/.test(normalized)) return { invalid: true };
  return { value: Number(normalized), normalized };
}

function amountToPaise(normalized) {
  const [whole, frac = ""] = normalized.split(".");
  return Number(whole) * 100 + Number((frac + "00").slice(0, 2));
}

function calculateFromPaise(principalPaise, annualRate, months) {
  const principal = principalPaise / 100;

  if (annualRate === 0) {
    return {
      principal,
      annualRate,
      months,
      emi: Math.round(principalPaise / months) / 100,
      totalPayable: principal,
      totalInterest: 0,
    };
  }

  const monthlyRate = annualRate / 12 / 100;
  const growth = (1 + monthlyRate) ** months;
  const rawEmi = (principal * monthlyRate * growth) / (growth - 1);
  const emiPaise = Math.round(rawEmi * 100);
  const totalPayablePaise = emiPaise * months;

  return {
    principal,
    annualRate,
    months,
    emi: emiPaise / 100,
    totalPayable: totalPayablePaise / 100,
    totalInterest: (totalPayablePaise - principalPaise) / 100,
  };
}

export function evaluateLoan({ amount, annualRate, tenure, tenureUnit }) {
  const errors = {};

  const amountParsed = parseDecimal(amount);
  let principalPaise = null;
  if (amountParsed.empty) {
    errors.amount = "Enter the loan amount.";
  } else if (amountParsed.incomplete) {
    errors.amount = "Enter a complete amount.";
  } else if (amountParsed.negative) {
    errors.amount = "Enter at least ₹1,000.";
  } else if (amountParsed.invalid || decimalPlaces(amountParsed.normalized) > 2) {
    errors.amount = "Use digits only, with up to 2 decimal places.";
  } else {
    principalPaise = amountToPaise(amountParsed.normalized);
    if (principalPaise < AMOUNT_MIN_PAISE) {
      errors.amount = "Enter at least ₹1,000.";
    } else if (principalPaise > AMOUNT_MAX_PAISE) {
      errors.amount = "Enter at most ₹10,00,00,000.";
    }
  }

  const rateParsed = parseDecimal(annualRate);
  let rate = null;
  if (rateParsed.empty) {
    errors.rate = "Enter the annual interest rate.";
  } else if (rateParsed.incomplete) {
    errors.rate = "Enter a complete rate.";
  } else if (rateParsed.negative || (rateParsed.value != null && rateParsed.value > RATE_MAX)) {
    errors.rate = "Enter a rate from 0 to 50%.";
  } else if (rateParsed.invalid || decimalPlaces(rateParsed.normalized) > 2) {
    errors.rate = "Use digits only, with up to 2 decimal places.";
  } else {
    rate = rateParsed.value;
  }

  const tenureParsed = parseDecimal(tenure);
  let months = null;
  if (tenureUnit !== "years" && tenureUnit !== "months") {
    errors.tenure = "Choose years or months.";
  } else if (tenureParsed.empty) {
    errors.tenure = "Enter the tenure.";
  } else if (tenureParsed.incomplete) {
    errors.tenure = "Enter a complete tenure.";
  } else if (tenureParsed.negative) {
    errors.tenure = "Enter at least 1 month.";
  } else if (tenureParsed.invalid) {
    errors.tenure = "Use digits only, with up to 2 decimal places.";
  } else if (tenureUnit === "months" && decimalPlaces(tenureParsed.normalized) > 0) {
    errors.tenure = "Enter a whole number of months.";
  } else if (tenureUnit === "years" && decimalPlaces(tenureParsed.normalized) > 2) {
    errors.tenure = "Use up to 2 decimal places for years.";
  } else {
    const exact = tenureUnit === "years" ? tenureParsed.value * 12 : tenureParsed.value;
    const rounded = Math.round(exact);
    if (Math.abs(exact - rounded) > 1e-6) {
      errors.tenure = "Enter a tenure that equals a whole number of months.";
    } else if (rounded < MONTHS_MIN) {
      errors.tenure = "Enter at least 1 month.";
    } else if (rounded > MONTHS_MAX) {
      errors.tenure = "Enter a tenure up to 40 years (480 months).";
    } else {
      months = rounded;
    }
  }

  if (errors.amount || errors.rate || errors.tenure) {
    return { ok: false, errors, result: null };
  }

  return {
    ok: true,
    errors: {},
    result: calculateFromPaise(principalPaise, rate, months),
  };
}
