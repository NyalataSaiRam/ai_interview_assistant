import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Questions } from "../models/Questions";

const initialState: Questions = {
  questions: [],
};

const QuestionsSlice = createSlice({
  name: "questions",
  initialState,
  reducers: {
    setQuestions: (_state, action: PayloadAction<Questions>) => {
      return action.payload;
    },
    updateQuestions: (
      state,
      action: PayloadAction<{ index: number; ans: string }>
    ) => {
      const { index, ans }: { index: number; ans: string } = action.payload;

      if (state.questions && state.questions[index]) {
        state.questions[index].answer = ans;
      }
    },
    clearQuestions: () => {
      return { questions: [] };
    },
  },
});

export default QuestionsSlice.reducer;
export const { setQuestions, updateQuestions, clearQuestions } =
  QuestionsSlice.actions;
