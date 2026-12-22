import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import BaseURL from "../../Axios/AxiosInstance";
export const updateStatus = createAsyncThunk(
  "applications/updateStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await BaseURL.patch(`/applications/${id}/status`, {
        status,
      });
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Could not update status",
      );
    }
  },
);
const applicationsSlice = createSlice({
  name: "applications",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    // keep your existing reducers here, then add:

    moveLocal: (state, action) => {
      const { id, status } = action.payload;
      const app = state.items.find((a) => a._id === id);
      if (app) app.status = status;
    },
  },
  extraReducers: (builder) => {
    builder
      // keep your existing cases here (fetch, add, delete), then add:

      .addCase(updateStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (a) => a._id === action.payload._id,
        );
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateStatus.rejected, (state, action) => {
        const { id, prevStatus } = action.meta.arg;
        const app = state.items.find((a) => a._id === id);
        if (app) app.status = prevStatus;
        state.error = action.payload;
      });
  },
});
export const { moveLocal } = applicationsSlice.actions;
export default applicationsSlice.reducer;
