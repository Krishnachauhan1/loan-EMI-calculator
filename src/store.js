import { configureStore } from "@reduxjs/toolkit";
import loanReducer from "./loanSlice.js";

export const store = configureStore({
  reducer: {
    loan: loanReducer,
  },
});
