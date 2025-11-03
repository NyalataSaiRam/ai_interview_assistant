import { createSlice } from "@reduxjs/toolkit";
import type { Submissions } from "../models/Questions";

const initialState: Submissions = [];

const SubmissionSlice = createSlice({
  name: "submissions",
  initialState,
  reducers: {
    addSubmission: (state, action) => {
      return [...state, action.payload];
    },
  },
});

export default SubmissionSlice.reducer;
export const { addSubmission } = SubmissionSlice.actions;
