/**
 * Extracts the YouTube Video ID from various URL formats.
 * Supports: standard, short, embed, and mobile URLs.
 */
export const extractVideoId = (url: string): string | null => {
  if (!url) return null;
  
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  
  if (match && match[7].length === 11) {
    return match[7];
  }
  
  return null;
};

export const getYouTubeUrl = (videoId: string): string => {
  return `https://www.youtube.com/watch?v=${videoId}`;
};

/**
 * Tries to find the highest resolution image available by checking URLs in order.
 * Note: In a client-side only environment without a proxy, we can't easily check HTTP status 
 * due to CORS. We will assume maxresdefault first, but providing a fallback list 
 * for the image processor to try.
 */
export const getCandidateUrls = (videoId: string): string[] => {
  return [
    `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    `https://img.youtube.com/vi/${videoId}/sddefault.jpg`,
    `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    `https://img.youtube.com/vi/${videoId}/0.jpg`, // Valid fallback
  ];
};