export const selectUserProfileEntry = (state, userId) => (
  state.profile.byUserId[userId] || {
    profile: null,
    status: 'idle',
    error: '',
    saveStatus: 'idle',
    saveError: '',
  }
);
