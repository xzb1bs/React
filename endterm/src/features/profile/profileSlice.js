import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  getProfileErrorMessage,
  getUserProfile,
  saveUserProfile,
} from '../../services/profileService.js';

export const fetchUserProfile = createAsyncThunk(
  'profile/fetch',
  async ({ userId, isGuest }, { rejectWithValue }) => {
    try {
      return await getUserProfile(userId, isGuest);
    } catch (error) {
      return rejectWithValue(getProfileErrorMessage(error));
    }
  },
  {
    condition: ({ userId, force = false }, { getState }) => {
      if (force) return true;
      const status = getState().profile.byUserId[userId]?.status;
      return status !== 'pending' && status !== 'fulfilled';
    },
  },
);

export const saveUserProfileDetails = createAsyncThunk(
  'profile/save',
  async ({ userId, isGuest, profile }, { rejectWithValue }) => {
    try {
      return await saveUserProfile(userId, isGuest, profile);
    } catch (error) {
      return rejectWithValue(getProfileErrorMessage(error));
    }
  },
);

const profileSlice = createSlice({
  name: 'profile',
  initialState: { byUserId: {} },
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchUserProfile.pending, (state, action) => {
        const { userId } = action.meta.arg;
        const entry = state.byUserId[userId] || { profile: null };
        entry.status = 'pending';
        entry.error = '';
        entry.requestId = action.meta.requestId;
        state.byUserId[userId] = entry;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        const entry = state.byUserId[action.meta.arg.userId];
        if (entry?.requestId !== action.meta.requestId) return;
        entry.profile = action.payload;
        entry.status = 'fulfilled';
        entry.error = '';
        entry.requestId = null;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        const entry = state.byUserId[action.meta.arg.userId];
        if (entry?.requestId !== action.meta.requestId) return;
        entry.status = 'rejected';
        entry.error = action.payload || action.error.message || 'Could not load the profile.';
        entry.requestId = null;
      })
      .addCase(saveUserProfileDetails.pending, (state, action) => {
        const { userId } = action.meta.arg;
        const entry = state.byUserId[userId] || { profile: null };
        entry.saveStatus = 'pending';
        entry.saveError = '';
        entry.saveRequestId = action.meta.requestId;
        state.byUserId[userId] = entry;
      })
      .addCase(saveUserProfileDetails.fulfilled, (state, action) => {
        const entry = state.byUserId[action.meta.arg.userId];
        if (entry?.saveRequestId !== action.meta.requestId) return;
        entry.profile = action.payload;
        entry.saveStatus = 'fulfilled';
        entry.saveError = '';
        entry.saveRequestId = null;
      })
      .addCase(saveUserProfileDetails.rejected, (state, action) => {
        const entry = state.byUserId[action.meta.arg.userId];
        if (entry?.saveRequestId !== action.meta.requestId) return;
        entry.saveStatus = 'rejected';
        entry.saveError = action.payload || action.error.message || 'Could not save the profile.';
        entry.saveRequestId = null;
      });
  },
});

export default profileSlice.reducer;
