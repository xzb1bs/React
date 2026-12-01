import { useEffect, useState } from 'react';
import { getTitleArtwork } from '../services/artworkService.js';

export function useTitleArtwork(item) {
  const name = item?.name || '';
  const type = item?.type || 'Anime';
  const key = `${type}:${name}`;
  const [result, setResult] = useState({ key: '', artwork: null, status: 'idle' });

  useEffect(() => {
    let active = true;
    getTitleArtwork({ name, type }).then(
      (artwork) => {
        if (active) setResult({ key, artwork, status: 'fulfilled' });
      },
      (error) => {
        if (active) setResult({ key, artwork: null, status: 'rejected', error });
      },
    );

    return () => {
      active = false;
    };
  }, [key, name, type]);

  return result.key === key ? result : { key, artwork: null, status: 'pending' };
}
