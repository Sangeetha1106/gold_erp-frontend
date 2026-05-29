import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchLatestGoldRate = createAsyncThunk('goldRate/fetchLatest', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/gold-rates/latest');
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch gold rate');
  }
});

const goldRateSlice = createSlice({
  name: 'goldRate',
  initialState: {
    current: null,
    previous: JSON.parse(localStorage.getItem('prevGoldRate')) || null,
    loading: false,
    error: null,
  },
  reducers: {
    updatePreviousRate: (state) => {
      if (state.current) {
        state.previous = state.current;
        localStorage.setItem('prevGoldRate', JSON.stringify(state.current));
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLatestGoldRate.pending, (state) => { state.loading = true; })
      .addCase(fetchLatestGoldRate.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchLatestGoldRate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { updatePreviousRate } = goldRateSlice.actions;
export default goldRateSlice.reducer;
