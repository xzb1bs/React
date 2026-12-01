import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import {
  createItem,
  deleteItem,
  getItem,
  getItemsList,
  updateItem,
} from '../../services/service.js';

const CACHE_TIME = 30_000;
const catalogAdapter = createEntityAdapter({
  selectId: (item) => String(item.id),
});

const initialState = {
  items: catalogAdapter.getInitialState(),
  lists: {},
  details: {},
  mutation: { status: 'idle', error: '' },
  revision: 0,
};

function getErrorMessage(error, fallback) {
  return error?.message || fallback;
}

export const fetchCatalogList = createAsyncThunk(
  'catalog/fetchList',
  async ({ query }, { rejectWithValue }) => {
    try {
      return await getItemsList(query);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not load titles.'));
    }
  },
  {
    condition: ({ query, force = false }, { getState }) => {
      const entry = getState().catalog.lists[query];
      if (force) return true;
      if (entry?.status === 'pending') return false;
      return !(
        entry?.status === 'fulfilled'
        && Date.now() - entry.fulfilledAt < CACHE_TIME
      );
    },
  },
);

export const fetchCatalogDetails = createAsyncThunk(
  'catalog/fetchDetails',
  async (id, { rejectWithValue }) => {
    try {
      return await getItem(id);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not load this title.'));
    }
  },
  {
    condition: (id, { getState }) => {
      const entry = getState().catalog.details[String(id)];
      if (entry?.status === 'pending') return false;
      return !(
        entry?.status === 'fulfilled'
        && Date.now() - entry.fulfilledAt < CACHE_TIME
      );
    },
  },
);

export const createCatalogItem = createAsyncThunk(
  'catalog/createItem',
  async (item, { rejectWithValue }) => {
    try {
      return await createItem(item);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not create this title.'));
    }
  },
);

export const updateCatalogItem = createAsyncThunk(
  'catalog/updateItem',
  async ({ id, changes }, { rejectWithValue }) => {
    try {
      return await updateItem(id, changes);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not update this title.'));
    }
  },
);

export const deleteCatalogItem = createAsyncThunk(
  'catalog/deleteItem',
  async (id, { rejectWithValue }) => {
    try {
      await deleteItem(id);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not delete this title.'));
    }
  },
);

function invalidateCatalog(state) {
  state.revision += 1;
  Object.values(state.lists).forEach((entry) => {
    entry.status = 'idle';
    entry.requestId = null;
  });
  Object.values(state.details).forEach((entry) => {
    entry.status = 'idle';
    entry.requestId = null;
  });
}

function setMutationPending(state) {
  state.mutation = { status: 'pending', error: '' };
}

function setMutationRejected(state, action) {
  state.mutation = {
    status: 'rejected',
    error: action.payload || action.error.message || 'The change failed.',
  };
}

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    clearMutationError(state) {
      if (state.mutation.status === 'rejected') {
        state.mutation = { status: 'idle', error: '' };
      }
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchCatalogList.pending, (state, action) => {
        const { query } = action.meta.arg;
        const entry = state.lists[query] || {
          ids: [],
          total: 0,
          page: 1,
          limit: 12,
          totalPages: 1,
          fromCache: false,
        };
        entry.status = 'pending';
        entry.error = '';
        entry.requestId = action.meta.requestId;
        state.lists[query] = entry;
      })
      .addCase(fetchCatalogList.fulfilled, (state, action) => {
        const entry = state.lists[action.meta.arg.query];
        if (entry?.requestId !== action.meta.requestId) return;
        catalogAdapter.upsertMany(state.items, action.payload.data);
        state.lists[action.meta.arg.query] = {
          ids: action.payload.data.map((item) => String(item.id)),
          total: action.payload.total,
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.totalPages,
          fromCache: action.payload.fromCache === true,
          status: 'fulfilled',
          error: '',
          requestId: null,
          fulfilledAt: Date.now(),
        };
      })
      .addCase(fetchCatalogList.rejected, (state, action) => {
        const entry = state.lists[action.meta.arg.query];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = 'rejected';
        entry.error = action.payload || action.error.message || 'Could not load titles.';
        entry.requestId = null;
      })
      .addCase(fetchCatalogDetails.pending, (state, action) => {
        const id = String(action.meta.arg);
        const entry = state.details[id] || {};
        entry.status = 'pending';
        entry.error = '';
        entry.requestId = action.meta.requestId;
        state.details[id] = entry;
      })
      .addCase(fetchCatalogDetails.fulfilled, (state, action) => {
        const id = String(action.meta.arg);
        const entry = state.details[id];
        if (entry?.requestId !== action.meta.requestId) return;
        catalogAdapter.upsertOne(state.items, action.payload);
        state.details[id] = {
          status: 'fulfilled',
          error: '',
          requestId: null,
          fulfilledAt: Date.now(),
        };
      })
      .addCase(fetchCatalogDetails.rejected, (state, action) => {
        const entry = state.details[String(action.meta.arg)];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = 'rejected';
        entry.error = action.payload || action.error.message || 'Could not load this title.';
        entry.requestId = null;
      })
      .addCase(createCatalogItem.pending, setMutationPending)
      .addCase(updateCatalogItem.pending, setMutationPending)
      .addCase(deleteCatalogItem.pending, setMutationPending)
      .addCase(createCatalogItem.fulfilled, (state, action) => {
        catalogAdapter.upsertOne(state.items, action.payload);
        state.mutation = { status: 'fulfilled', error: '' };
        invalidateCatalog(state);
      })
      .addCase(updateCatalogItem.fulfilled, (state, action) => {
        catalogAdapter.upsertOne(state.items, action.payload);
        state.mutation = { status: 'fulfilled', error: '' };
        invalidateCatalog(state);
      })
      .addCase(deleteCatalogItem.fulfilled, (state, action) => {
        catalogAdapter.removeOne(state.items, String(action.payload));
        state.mutation = { status: 'fulfilled', error: '' };
        invalidateCatalog(state);
      })
      .addCase(createCatalogItem.rejected, setMutationRejected)
      .addCase(updateCatalogItem.rejected, setMutationRejected)
      .addCase(deleteCatalogItem.rejected, setMutationRejected);
  },
});

export const { clearMutationError } = catalogSlice.actions;
export default catalogSlice.reducer;
