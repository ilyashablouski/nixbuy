import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { getCommissionPercent } from '@/api/platform/constants';
import { RootState } from '@/store';

interface PlatformState {
  commissionPercent: number | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: PlatformState = {
  commissionPercent: null,
  status: 'idle',
  error: null,
};

export const fetchPlatformConstants = createAsyncThunk<number, void, { rejectValue: string }>(
  'platform/fetchConstants',
  async (_, { rejectWithValue }) => {
    try {
      const res = await getCommissionPercent();
      return res.data.data.commissionPercent;
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Failed to load platform constants';
      return rejectWithValue(message);
    }
  },
);

export const platformSlice = createSlice({
  name: 'platform',
  initialState,
  reducers: {
    // setCommissionPercent(state, action: PayloadAction<number | null>) {
    //   state.commissionPercent = action.payload;
    // },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlatformConstants.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPlatformConstants.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.commissionPercent = action.payload;
      })
      .addCase(fetchPlatformConstants.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Unknown error';
      });
  },
});

// export const { setCommissionPercent } = platformSlice.actions;

export const selectCommissionPercent = (state: RootState) => state.platform.commissionPercent;
export const selectPlatformStatus = (state: RootState) => state.platform.status;

export default platformSlice.reducer;
