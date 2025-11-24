import type { VercelRequest, VercelResponse } from '@vercel/node';
import fetch from 'node-fetch';

// Note: In a real deployment, you might need a library like 'sharp' or 'canvas' 
// to do server-side resizing if the source isn't perfectly 1280x720.
// Since Sharp requires native bindings which can be tricky in some serverless environments without configuration,
// this example acts as a smart proxy that fetches the best quality and serves it with correct headers to bypass CORS.

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const { videoId } = req.query;

  if (!videoId || typeof videoId !== 'string') {
    return res.status(400).json({ error: "videoId invalide" });
  }

  // Priority list
  const urls = [
    `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    `https://img.youtube.com/vi/${videoId}/sddefault.jpg`,
    `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url);
      
      if (response.status === 200) {
        const buffer = await response.buffer();
        
        // Set headers to force download or display
        res.setHeader('Content-Type', 'image/jpeg');
        res.setHeader('Cache-Control', 's-maxage=43200, stale-while-revalidate=60'); // 12h cache
        res.setHeader('Content-Disposition', `attachment; filename="youtube-thumbnail-${videoId}-1280x720.jpg"`);
        
        return res.status(200).send(buffer);
      }
    } catch (e) {
      console.error(`Failed to fetch ${url}`, e);
      continue;
    }
  }

  return res.status(404).json({ error: "Aucune miniature trouvée pour cet ID" });
}