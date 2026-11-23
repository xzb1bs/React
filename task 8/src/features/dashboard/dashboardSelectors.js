import { createSelector } from '@reduxjs/toolkit';
import { selectCatalogItems, selectCatalogList } from '../catalog/catalogSelectors.js';
import { DASHBOARD_QUERY } from './dashboardSlice.js';

const selectDashboardItems = (state) => selectCatalogItems(state, DASHBOARD_QUERY);

export const selectDashboardFilteredItems = createSelector(
  [selectDashboardItems, (_state, typeFilter) => typeFilter],
  (items, typeFilter) => (
    typeFilter ? items.filter((item) => item.type === typeFilter) : items
  ),
);

export const selectDashboardStats = createSelector(
  [selectDashboardFilteredItems],
  (items) => {
    const byStatus = {};
    const byGenre = {};
    let scoreTotal = 0;
    let anime = 0;
    let manga = 0;

    items.forEach((item) => {
      scoreTotal += Number(item.score) || 0;
      if (item.type === 'Anime') anime += 1;
      if (item.type === 'Manga') manga += 1;

      const status = item.status || 'Unknown';
      byStatus[status] = (byStatus[status] || 0) + 1;

      const genre = (item.genre || 'Unknown').split(',')[0].trim() || 'Unknown';
      byGenre[genre] = (byGenre[genre] || 0) + 1;
    });

    const topGenres = Object.entries(byGenre)
      .sort((left, right) => right[1] - left[1])
      .slice(0, 5);

    return {
      total: items.length,
      avgScore: items.length ? scoreTotal / items.length : 0,
      anime,
      manga,
      byStatus,
      topGenres,
    };
  },
);

export const selectDashboardStatus = (state) => state.dashboard.status;
export const selectDashboardError = (state) => state.dashboard.error;
export const selectDashboardFromCache = (state) => (
  selectCatalogList(state, DASHBOARD_QUERY).fromCache
);
