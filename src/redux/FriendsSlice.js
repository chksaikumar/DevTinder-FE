import { createSlice } from "@reduxjs/toolkit";

const Friendslice = createSlice({
  name: "Friends",
  initialState: [],

  reducers: {
    addConnections: (state, action) => {
      return action.payload;
    },

    removeConnections: () => {
      return [];
    },
  },
});

export default Friendslice.reducer;
export const { addConnections, removeConnections } = Friendslice.actions;
