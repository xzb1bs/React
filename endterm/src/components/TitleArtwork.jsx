import { useState } from 'react';
import { usePreferences } from '../preferences/usePreferences.js';
import { useTitleArtwork } from '../hooks/useTitleArtwork.js';

function TitleArtwork({ item, variant = 'poster' }) {
  const { t } = usePreferences();
  const { artwork, status } = useTitleArtwork(item);
  const source = variant === 'cover' ? artwork?.coverUrl : artwork?.posterUrl;
  const [failedImage, setFailedImage] = useState({ source: '', failed: false });

  if (!source || (failedImage.source === source && failedImage.failed)) {
    return status === 'rejected' || (failedImage.source === source && failedImage.failed)
      ? <span className="artwork-unavailable" role="status">{t('artworkUnavailable')}</span>
      : null;
  }

  return (
    <img
      className="title-artwork-image"
      src={source}
      alt={`${item.name} — ${t(item.type.toLowerCase())} ${t('coverImage')}`}
      loading="lazy"
      decoding="async"
      onError={() => setFailedImage({ source, failed: true })}
    />
  );
}

export default TitleArtwork;
