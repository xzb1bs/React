import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import { fetchCatalogList } from '../features/catalog/catalogSlice.js';
import {
  selectCatalogItems,
  selectCatalogList,
  selectCatalogRevision,
} from '../features/catalog/catalogSelectors.js';

export function useCatalog(query) {
  const dispatch = useAppDispatch();
  const list = useAppSelector((state) => selectCatalogList(state, query));
  const items = useAppSelector((state) => selectCatalogItems(state, query));
  const revision = useAppSelector(selectCatalogRevision);

  useEffect(() => {
    dispatch(fetchCatalogList({ query }));
  }, [dispatch, query, revision]);

  const reload = useCallback(() => dispatch(fetchCatalogList({ query, force: true })), [dispatch, query]);
  return { list, items, reload };
}
