import { createSlice } from "@reduxjs/toolkit";

export type Interview = {
  status: boolean;
  questionNo: number;
};

const initialState: Interview = {
  status: false,
  questionNo: 0,
};

const interviewSlice = createSlice({
  name: "interviewStatus",
  initialState,
  reducers: {
    reset: () => {
      return initialState;
    },
    setStatus: (state, action) => {
      const { status } = action.payload;
      state.status = status;
    },
    setQuesNo: (state, action) => {
      const { num } = action.payload;
      state.questionNo = num;
    },
  },
});

export default interviewSlice.reducer;
export const { reset, setStatus, setQuesNo } = interviewSlice.actions;
