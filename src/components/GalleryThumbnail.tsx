// src/components/GalleryThumbnail.tsx
import React, { useEffect, useState } from 'react';
import './GalleryThumbnail.css';

interface GalleryThumbnailProps {
  filename: string;
  onClick: (filename: string, data: string) => void;}

export function GalleryThumbnail({ filename, onClick }: GalleryThumbnailProps) {
  const [thumbData, setThumbData] = useState<string | null>(null);

  useEffect(() => {
    // Carga la imagen Base64
    const data = window.api.openFileAsBase64(filename);
    setThumbData(data);
  }, [filename]);

  if (!thumbData) {
    // Muestra un 'placeholder' mientras carga
    return <div className="thumbnail-container loading" />;
  }

  return (
    <div className="thumbnail-container" onClick={() => { if (thumbData) onClick(filename, thumbData); }}>
      <img src={thumbData} alt={filename} />
    </div>
  );
}