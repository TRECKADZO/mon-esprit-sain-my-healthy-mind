import React, { useState, useEffect } from 'react';
import { useNetworkStatus } from './useNetworkStatus';

export function OptimizedImage({ 
  src, 
  alt, 
  className = "",
  lowQualitySrc = null,
  placeholder = null 
}) {
  const { isSlowConnection } = useNetworkStatus();
  const [imageSrc, setImageSrc] = useState(placeholder || '/placeholder.png');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Use low quality version for slow connections
    const finalSrc = isSlowConnection && lowQualitySrc ? lowQualitySrc : src;
    
    const img = new Image();
    img.src = finalSrc;
    img.onload = () => {
      setImageSrc(finalSrc);
      setIsLoaded(true);
    };
  }, [src, lowQualitySrc, isSlowConnection]);

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={`${className} transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-50'}`}
      loading="lazy"
    />
  );
}

// Compress image before upload
export async function compressImage(file, maxWidth = 1200, quality = 0.8) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            resolve(new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            }));
          },
          'image/jpeg',
          quality
        );
      };
    };
  });
}