import { createSlice } from "@reduxjs/toolkit";

const notificationSlice = createSlice({
  name: "notification",
  initialState: { message: "", type: "info" },
  reducers: {
    showNotification: (s, a) => {
      s.message = a.payload.message;
      s.type = a.payload.type || "info";
    },
    hideNotification: (s) => {
      s.message = "";
    },
  },
});

export const { showNotification, hideNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
