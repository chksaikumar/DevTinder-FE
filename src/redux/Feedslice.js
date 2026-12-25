import { createSlice } from "@reduxjs/toolkit";

const feedSlice = createSlice({
  name: "feed",
  initialState: null,
  reducers: {
    addFeed: (state, action) => action.payload,
    removeFromFeed: (state, action) => state.filter((person) => person._id !== action.payload),
  },
});

export default feedSlice.reducer;
export const { addFeed, removeFromFeed } = feedSlice.actions;
