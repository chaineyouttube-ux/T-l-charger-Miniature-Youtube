import React from 'react';
import { AppStatus } from '../types';

interface ThumbnailPreviewProps {
  status: AppStatus;
  imageUrl: string | null;
  quality: string | null;
}

const ThumbnailPreview: React.FC<ThumbnailPreviewProps> = ({ status, imageUrl, quality }) => {
  if (status === AppStatus.IDLE) {
    return (
      <div className="w-full aspect-video bg-premium-800/50 rounded-xl border-2 border-dashed border-premium-700 flex items-center justify-center transition-all duration-500">
        <div className="text-center p-6">
          <p className="text-premium-500 text-sm font-medium">L'excellence commence par une URL.</p>
          <p className="text-premium-600 text-xs mt-2">En attente de votre lien YouTube.</p>
        </div>
      </div>
    );
  }

  if (status === AppStatus.LOADING) {
    return (
      <div className="w-full aspect-video bg-premium-900 rounded-xl overflow-hidden relative animate-pulse border border-premium-700">
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-4 border-accent/30 border-t-accent rounded-full animate-spin mb-4"></div>
          <span className="text-premium-300 text-sm font-medium tracking-wide">Polissage des pixels en cours...</span>
        </div>
      </div>
    );
  }

  if (status === AppStatus.ERROR) {
    return (
      <div className="w-full aspect-video bg-red-900/10 rounded-xl border border-red-500/30 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-400 font-semibold">Impossible de récupérer la vision.</p>
          <p className="text-red-500/70 text-sm mt-1">L'URL ne répond pas à nos standards de qualité.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative w-full aspect-video rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10 bg-black transition-all duration-500 ease-out transform hover:scale-[1.01]">
      {imageUrl && (
        <img 
          src={imageUrl} 
          alt="Miniature HD" 
          className="w-full h-full object-cover object-center"
        />
      )}
      <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 shadow-lg">
        <span className="text-[10px] font-bold tracking-wider text-white uppercase flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
          HD 1280 × 720
        </span>
      </div>
      {quality && (
        <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-[10px] text-premium-300">
          Source: {quality}
        </div>
      )}
    </div>
  );
};

export default ThumbnailPreview;