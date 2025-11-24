import React from 'react';
import { DownloadIcon, CopyIcon, ExternalLinkIcon } from './Icons';
import { AppStatus } from '../types';

interface DownloadSectionProps {
  status: AppStatus;
  onDownload: () => void;
  onCopyUrl: () => void;
  onOpenYoutube: () => void;
}

const DownloadSection: React.FC<DownloadSectionProps> = ({ 
  status, 
  onDownload, 
  onCopyUrl, 
  onOpenYoutube 
}) => {
  const isDisabled = status !== AppStatus.SUCCESS;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
      <button
        onClick={onDownload}
        disabled={isDisabled}
        className={`
          relative col-span-1 md:col-span-2 flex items-center justify-center gap-3 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300
          ${isDisabled 
            ? 'bg-premium-800 text-premium-600 cursor-not-allowed opacity-50' 
            : 'bg-white text-premium-950 hover:bg-premium-100 hover:shadow-lg hover:shadow-white/10 active:scale-[0.98] ring-1 ring-white/50'
          }
        `}
      >
        <DownloadIcon className="w-6 h-6" />
        <span>Télécharger (HD 1280×720)</span>
        {!isDisabled && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
            </span>
        )}
      </button>

      <button
        onClick={onCopyUrl}
        disabled={isDisabled}
        className={`
          flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium text-sm transition-colors
          ${isDisabled 
            ? 'bg-transparent text-premium-700 border border-premium-800 cursor-not-allowed' 
            : 'bg-premium-800/50 text-premium-200 border border-premium-700 hover:bg-premium-700 hover:text-white'
          }
        `}
      >
        <CopyIcon className="w-4 h-4" />
        Copier l'URL
      </button>

      <button
        onClick={onOpenYoutube}
        disabled={isDisabled}
        className={`
          flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium text-sm transition-colors
          ${isDisabled 
            ? 'bg-transparent text-premium-700 border border-premium-800 cursor-not-allowed' 
            : 'bg-premium-800/50 text-premium-200 border border-premium-700 hover:bg-premium-700 hover:text-white'
          }
        `}
      >
        <ExternalLinkIcon className="w-4 h-4" />
        Ouvrir sur YouTube
      </button>
    </div>
  );
};

export default DownloadSection;