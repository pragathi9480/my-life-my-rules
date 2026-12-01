import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getImageFromIDB } from '../services/idb';

interface IDBImageProps {
  imageId?: string;
  alt: string;
  className?: string;
}

export const IDBImage: React.FC<IDBImageProps> = ({ imageId, alt, className = '' }) => {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!imageId) {
      setSrc(null);
      return;
    }
    setFailed(false);
    getImageFromIDB(imageId)
      .then((rec) => {
        if (!active) return;
        if (rec?.dataUrl) {
          setSrc(rec.dataUrl);
        } else {
          setFailed(true);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [imageId]);

  if (!imageId) return null;

  if (failed) {
    return (
      <div className={`flex flex-col items-center justify-center bg-black/20 text-xs p-3 ${className}`}>
        <ImageOff className="w-5 h-5 mb-1 opacity-60" />
        <span className="opacity-70 text-center">Image unavailable</span>
      </div>
    );
  }

  if (!src) {
    return <div className={`animate-pulse bg-white/10 ${className}`} />;
  }

  return <img src={src} alt={alt} className={className} loading="lazy" />;
};
