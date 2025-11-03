import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  persistReducer,
  persistStore,
  type PersistConfig,
} from "redux-persist";
import storage from "redux-persist/lib/storage";

// Slice imports
import UserReducer from "./userSlice";
import QuestionsReducer from "./questionsSlice";
import InterviewReducer from "./interviewSlice";
import SubmissionReducer from "./submissionsSlice";

// Root reducer
const rootReducer = combineReducers({
  user: UserReducer,
  questions: QuestionsReducer,
  interview: InterviewReducer,
  submissions: SubmissionReducer,
});

// Type of your root reducer
export type RootState = ReturnType<typeof rootReducer>;

// Persist config
const persistConfig: PersistConfig<ReturnType<typeof rootReducer>> = {
  key: "root",
  storage,
  whitelist: ["user", "questions", "interview", "submissions"],
};

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: {
    app: persistedReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/PERSIST",
          "persist/REHYDRATE",
          "persist/PAUSE",
          "persist/FLUSH",
          "persist/PURGE",
          "persist/REGISTER",
        ],
      },
    }),
});

// Persistor
export const persistor = persistStore(store);

// Infer types for dispatch and state
export type AppDispatch = typeof store.dispatch;
export type AppState = ReturnType<typeof store.getState>;

export default store;
