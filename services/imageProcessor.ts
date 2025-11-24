/**
 * Loads an image from a URL.
 * Note: This requires the server to send Access-Control-Allow-Origin headers 
 * or the use of a proxy. img.youtube.com usually allows it for viewing, 
 * but drawing to canvas might taint it without proper headers.
 */
const loadImage = (url: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // Critical for Canvas manipulation
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Échec du chargement de l'image : ${url}`));
    img.src = url;
  });
};

/**
 * Processes the image to fit exactly 1280x720.
 * - Scales up or down to cover the area.
 * - Center crops if aspect ratio differs.
 * - Returns a Blob.
 */
export const processThumbnail = async (imageUrl: string): Promise<Blob> => {
  const TARGET_WIDTH = 1280;
  const TARGET_HEIGHT = 720;
  const TARGET_RATIO = TARGET_WIDTH / TARGET_HEIGHT;

  try {
    // In a real production app, you might route this through your backend proxy 
    // to ensure CORS headers are present if YouTube fails to provide them.
    // For this demo, we try direct load. If it fails (CORS), we might need a fallback approach.
    const img = await loadImage(imageUrl);

    const canvas = document.createElement('canvas');
    canvas.width = TARGET_WIDTH;
    canvas.height = TARGET_HEIGHT;
    const ctx = canvas.getContext('2d');

    if (!ctx) throw new Error('Impossible de créer le contexte Canvas.');

    // Enable better quality for scaling
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const srcWidth = img.naturalWidth;
    const srcHeight = img.naturalHeight;
    const srcRatio = srcWidth / srcHeight;

    let drawWidth = TARGET_WIDTH;
    let drawHeight = TARGET_HEIGHT;
    let offsetX = 0;
    let offsetY = 0;

    // Calculate "Cover" dimensions
    if (srcRatio > TARGET_RATIO) {
      // Source is wider than target: crop width
      drawHeight = TARGET_HEIGHT;
      drawWidth = srcWidth * (TARGET_HEIGHT / srcHeight);
      offsetX = (TARGET_WIDTH - drawWidth) / 2;
    } else {
      // Source is taller than target (or equal): crop height
      drawWidth = TARGET_WIDTH;
      drawHeight = srcHeight * (TARGET_WIDTH / srcWidth);
      offsetY = (TARGET_HEIGHT - drawHeight) / 2;
    }

    // Draw background (black) just in case
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);

    // Draw the image
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

    // Optional: Slight sharpening could be applied here via pixel manipulation
    // but standard bicubic downscaling/upscaling via drawImage is usually sufficient for thumbnails.

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Conversion en Blob échouée.'));
        },
        'image/jpeg',
        0.9 // High quality JPG
      );
    });

  } catch (error) {
    console.error("Erreur lors du traitement de l'image", error);
    throw error;
  }
};