import { createSelector, createSlice } from "@reduxjs/toolkit";
import { evaluateLoan } from "./emi.js";

const loanSlice = createSlice({
  name: "loan",
  initialState: {
    amount: "500000",
    annualRate: "8.5",
    tenure: "5",
    tenureUnit: "years",
  },
  reducers: {
    amountChanged(state, action) {
      state.amount = action.payload;
    },
    annualRateChanged(state, action) {
      state.annualRate = action.payload;
    },
    tenureChanged(state, action) {
      state.tenure = action.payload;
    },
    tenureUnitChanged(state, action) {
      state.tenureUnit = action.payload;
    },
  },
});

export const { amountChanged, annualRateChanged, tenureChanged, tenureUnitChanged } = loanSlice.actions;

export const selectLoan = (state) => state.loan;

export const selectLoanEvaluation = createSelector(selectLoan, (loan) => evaluateLoan(loan));

export default loanSlice.reducer;
