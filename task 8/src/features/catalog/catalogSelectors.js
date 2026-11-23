import { createSelector } from '@reduxjs/toolkit';

const EMPTY_LIST = {
  ids: [],
  total: 0,
  page: 1,
  limit: 12,
  totalPages: 1,
  fromCache: false,
  status: 'idle',
  error: '',
};

export const selectCatalogList = (state, query) => state.catalog.lists[query] || EMPTY_LIST;

export const selectCatalogItems = createSelector(
  [selectCatalogList, (state) => state.catalog.items.entities],
  (list, entities) => list.ids.map((id) => entities[id]).filter(Boolean),
);

const EMPTY_DETAIL = {};

export const selectCatalogDetails = createSelector(
  [
    (state, id) => state.catalog.details[String(id)] || EMPTY_DETAIL,
    (state, id) => state.catalog.items.entities[String(id)] || null,
  ],
  (entry, item) => ({
    item,
    status: entry?.status || 'idle',
    error: entry?.error || '',
  }),
);

export const selectCatalogMutation = (state) => state.catalog.mutation;
export const selectCatalogRevision = (state) => state.catalog.revision;
