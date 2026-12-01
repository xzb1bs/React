import { configureStore } from '@reduxjs/toolkit';
import catalogReducer from '../features/catalog/catalogSlice.js';
import dashboardReducer from '../features/dashboard/dashboardSlice.js';

export const store = configureStore({
  reducer: {
    catalog: catalogReducer,
    dashboard: dashboardReducer,
  },
});
