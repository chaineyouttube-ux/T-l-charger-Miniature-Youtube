import React, { useState, useRef, useEffect } from 'react';
import { AppStatus, ThumbnailResult } from './types';
import { extractVideoId, getYouTubeUrl, getCandidateUrls } from './services/youtubeService';
import { processThumbnail } from './services/imageProcessor';
import ThumbnailPreview from './components/ThumbnailPreview';
import DownloadSection from './components/DownloadSection';
import { SearchIcon, AlertIcon } from './components/Icons';

const App: React.FC = () => {
  const [urlInput, setUrlInput] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [thumbnailData, setThumbnailData] = useState<ThumbnailResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Clear notification after 3s
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleFetch = async (overrideUrl?: string) => {
    const targetUrl = overrideUrl || urlInput;
    const videoId = extractVideoId(targetUrl);

    if (!videoId) {
      setStatus(AppStatus.ERROR);
      setErrorMsg("L'URL fournie ne correspond pas à nos standards.");
      setThumbnailData(null);
      return;
    }

    setStatus(AppStatus.LOADING);
    setErrorMsg(null);

    try {
      // 1. Try to fetch through our serverless function (best for CORS/Sharp)
      // If running locally without the API, we fallback to client-side processing.
      // Since this is a demo code block, we'll implement a "smart" fetch sequence.
      
      // In a real scenario, we'd call: const response = await fetch(`/api/thumbnail?videoId=${videoId}`);
      
      // CLIENT-SIDE FALLBACK LOGIC (simulating the API for the demo to be functional immediately)
      const candidates = getCandidateUrls(videoId);
      let validBlob: Blob | null = null;
      let validUrl: string | null = null;
      let usedQuality: string = 'unknown';

      // Try loading images. We can't detect 404 easily with fetch due to CORS on some connections,
      // but we can try to load them into an Image object (handled in imageProcessor).
      // We try maxresdefault first.
      
      for (const url of candidates) {
        try {
           // Attempt to process (which includes loading check)
           const blob = await processThumbnail(url);
           validBlob = blob;
           validUrl = url;
           usedQuality = url.split('/').pop() || 'standard';
           break; // Success
        } catch (e) {
          console.warn(`Could not load ${url}, trying next...`);
          continue;
        }
      }

      if (!validBlob || !validUrl) {
        throw new Error("Aucune source viable trouvée.");
      }

      // Create a display URL from the blob
      const displayUrl = URL.createObjectURL(validBlob);

      setThumbnailData({
        originalUrl: validUrl,
        processedBlob: validBlob,
        processedUrl: displayUrl,
        width: 1280,
        height: 720,
        quality: usedQuality
      });

      setStatus(AppStatus.SUCCESS);
      setNotification("Voici votre sésame en haute définition.");

    } catch (err) {
      setStatus(AppStatus.ERROR);
      setErrorMsg("Impossible de polir cette miniature. Elle est peut-être introuvable.");
    }
  };

  const handleDownload = () => {
    if (!thumbnailData?.processedBlob || !thumbnailData.originalUrl) return;
    
    const videoId = extractVideoId(thumbnailData.originalUrl) || 'video';
    const link = document.createElement('a');
    link.href = URL.createObjectURL(thumbnailData.processedBlob);
    link.download = `youtube-thumbnail-${videoId}-1280x720.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setNotification("Téléchargement initié. L'excellence est à vous.");
  };

  const handleCopyUrl = () => {
    if (!thumbnailData?.originalUrl) return;
    const videoId = extractVideoId(thumbnailData.originalUrl);
    if(!videoId) return;

    const youtubeUrl = getYouTubeUrl(videoId);
    navigator.clipboard.writeText(youtubeUrl);
    setNotification("Lien copié dans le presse-papier.");
  };

  const handleOpenYoutube = () => {
    if (!thumbnailData?.originalUrl) return;
    const videoId = extractVideoId(thumbnailData.originalUrl);
    if(!videoId) return;

    window.open(getYouTubeUrl(videoId), '_blank');
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrlInput(text);
        handleFetch(text);
      }
    } catch (err) {
      console.error("Paste failed", err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-premium-950 via-premium-900 to-premium-950 text-premium-50 font-sans selection:bg-accent selection:text-white">
      
      {/* Notification Toast */}
      <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-in-out transform ${notification ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
        <div className="bg-premium-800/90 backdrop-blur border border-premium-600 px-6 py-3 rounded-full shadow-2xl text-sm font-medium tracking-wide text-white flex items-center gap-2">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          {notification}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-2xl space-y-8">
          
          {/* Header */}
          <div className="text-center space-y-3">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-premium-400">
              ThumbExcellence
            </h1>
            <p className="text-premium-400 font-light text-lg">
              L'outil de référence pour vos miniatures 1280×720.
            </p>
          </div>

          {/* Card */}
          <div className="bg-premium-900/50 backdrop-blur-xl border border-white/5 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-8">
            
            {/* Input Section */}
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-accent to-premium-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
                <div className="relative flex items-center bg-premium-950 rounded-xl ring-1 ring-white/10 focus-within:ring-accent/50 transition-shadow overflow-hidden">
                  <div className="pl-4 text-premium-500">
                    <SearchIcon className="w-6 h-6" />
                  </div>
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Collez l'URL YouTube ici (ou youtu.be/ID)"
                    className="w-full bg-transparent border-none py-4 px-4 text-lg text-white placeholder-premium-600 focus:ring-0 outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleFetch()}
                  />
                  {urlInput && (
                    <button 
                      onClick={() => setUrlInput('')}
                      className="p-2 mr-2 text-premium-600 hover:text-white transition"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex gap-3">
                 <button 
                  onClick={() => handleFetch()}
                  className="flex-1 bg-premium-100 text-premium-950 font-bold py-3 rounded-lg hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all active:scale-[0.98]"
                >
                  Afficher miniature
                </button>
                {/* Paste Button only visible if supported/needed */}
              </div>

              {/* Error Message */}
              {status === AppStatus.ERROR && (
                <div className="flex items-center gap-2 text-red-400 text-sm bg-red-950/30 p-3 rounded-lg border border-red-500/20 animate-fade-in">
                  <AlertIcon className="w-5 h-5 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Preview Section */}
            <ThumbnailPreview 
              status={status} 
              imageUrl={thumbnailData?.processedUrl || null} 
              quality={thumbnailData?.quality || null}
            />

            {/* Actions */}
            <DownloadSection 
              status={status}
              onDownload={handleDownload}
              onCopyUrl={handleCopyUrl}
              onOpenYoutube={handleOpenYoutube}
            />
            
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative py-12 text-center border-t border-white/5 bg-premium-950/50 backdrop-blur overflow-hidden">
        {/* Background glow for the footer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-32 bg-accent/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>

        <div className="flex flex-col items-center justify-center space-y-6">
          
          {/* Profile Section */}
          <div className="group flex flex-col items-center gap-3">
             <div className="relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-accent to-premium-500 rounded-full opacity-30 blur group-hover:opacity-60 transition duration-500"></div>
                <img 
                  src="/junior-aka.jpg"   
                  alt="JUNIOR AKA"
                  className="relative w-20 h-20 rounded-full object-cover border-2 border-premium-900 shadow-xl"
                  onError={(e) => {
                    // Fallback to initial avatar if image is missing (user needs to add junior-aka.jpg to public folder)
                    const target = e.target as HTMLImageElement;
                    target.onerror = null; 
                    target.src = "https://ui-avatars.com/api/?name=Junior+Aka&background=1e293b&color=fff&size=128&bold=true";
                  }}
                />
             </div>
             <div className="text-center">
               <p className="text-[10px] uppercase tracking-widest text-premium-500 font-bold mb-0.5">Créé par</p>
               <p className="text-base font-bold text-white tracking-wide group-hover:text-accent transition-colors duration-300">JUNIOR AKA</p>
             </div>
          </div>

          <div className="space-y-2">
            <p className="text-premium-500 text-sm">
              Conçu avec soin — je suis le prix.
            </p>
            <p className="text-[10px] text-premium-700 max-w-md mx-auto px-4">
              Vérifiez les droits d’utilisation des images que vous téléchargez. 
              ThumbExcellence n'est pas affilié à YouTube.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;