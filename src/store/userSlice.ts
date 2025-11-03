import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../models/User";

// initial state can be null before user logs in
const initialState: User = {
  name: "",
  email: "",
  phone: 0,
  skills: [],
};

const userSlice = createSlice({
  name: "user",
  // ✅ explicitly set the state type to User | null
  initialState,
  reducers: {
    updateUser: (_state: User | null, action: PayloadAction<User>) => {
      return action.payload;
    },
  },
});

export const { updateUser } = userSlice.actions;
export default userSlice.reducer;
