import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import {
  createCatalogItem,
  deleteCatalogItem,
  fetchCatalogList,
  updateCatalogItem,
} from '../catalog/catalogSlice.js';

export const DASHBOARD_QUERY = '?limit=200&page=1';
const CACHE_TIME = 30_000;

export const fetchDashboardCatalog = createAsyncThunk(
  'dashboard/fetchCatalog',
  async ({ force = false } = {}, { dispatch, getState, rejectWithValue }) => {
    const result = await dispatch(fetchCatalogList({ query: DASHBOARD_QUERY, force }));
    if (fetchCatalogList.fulfilled.match(result)) {
      return { fromCache: result.payload.fromCache === true };
    }

    const currentList = getState().catalog.lists[DASHBOARD_QUERY];
    if (currentList?.status === 'fulfilled') {
      return { fromCache: currentList.fromCache === true };
    }
    return rejectWithValue(
      result.payload || result.error.message || 'Could not load dashboard statistics.',
    );
  },
  {
    condition: ({ force = false } = {}, { getState }) => {
      const { status, fulfilledAt } = getState().dashboard;
      if (force) return true;
      if (status === 'pending') return false;
      return !(status === 'fulfilled' && Date.now() - fulfilledAt < CACHE_TIME);
    },
  },
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    status: 'idle',
    error: '',
    fulfilledAt: 0,
    requestId: null,
  },
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchDashboardCatalog.pending, (state, action) => {
        state.status = 'pending';
        state.error = '';
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchDashboardCatalog.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = 'fulfilled';
        state.error = '';
        state.fulfilledAt = Date.now();
        state.requestId = null;
      })
      .addCase(fetchDashboardCatalog.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = 'rejected';
        state.error = action.payload || action.error.message || 'Could not load dashboard statistics.';
        state.requestId = null;
      })
      .addMatcher(
        isAnyOf(
          createCatalogItem.fulfilled,
          updateCatalogItem.fulfilled,
          deleteCatalogItem.fulfilled,
        ),
        (state) => {
          state.status = 'idle';
          state.requestId = null;
        },
      );
  },
});

export default dashboardSlice.reducer;
