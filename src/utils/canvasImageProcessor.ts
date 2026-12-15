export interface CompressedCanvasImage {
  dataUrl: string;
  base64: string;
  mimeType: 'image/jpeg';
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  compressedBytes: number;
}

export function computeProportionalResize(
  originalWidth: number,
  originalHeight: number,
  maxWidth = 800
): { width: number; height: number } {
  const w = Math.max(1, Math.round(originalWidth));
  const h = Math.max(1, Math.round(originalHeight));
  if (w <= maxWidth) {
    return { width: w, height: h };
  }
  const scale = maxWidth / w;
  return {
    width: maxWidth,
    height: Math.max(1, Math.round(h * scale)),
  };
}

export function estimateBase64ByteLength(base64Str: string): number {
  const clean = String(base64Str || '').replace(/^data:[^;]+;base64,/i, '').trim();
  if (!clean) return 0;
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((clean.length * 3) / 4) - padding);
}

function loadImageElement(srcUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat berkas gambar ke Canvas HTML5.'));
    img.src = srcUrl;
  });
}

/**
 * Resizes an image proportionally to maxWidth=800px, paints white #FFFFFF background,
 * and encodes as image/jpeg at quality 0.8 via HTML5 Canvas.
 */
export async function compressImageOnCanvas(
  source: File | Blob | string,
  options?: { maxWidth?: number; quality?: number; backgroundColor?: string }
): Promise<CompressedCanvasImage> {
  const maxWidth = options?.maxWidth ?? 800;
  const quality = options?.quality ?? 0.8;
  const backgroundColor = options?.backgroundColor ?? '#FFFFFF';

  let objectUrl: string | null = null;
  let imageSrc = '';

  if (typeof source === 'string') {
    imageSrc = source;
  } else {
    objectUrl = URL.createObjectURL(source);
    imageSrc = objectUrl;
  }

  try {
    const img = await loadImageElement(imageSrc);
    const origW = img.naturalWidth || img.width || 800;
    const origH = img.naturalHeight || img.height || 450;
    const target = computeProportionalResize(origW, origH, maxWidth);

    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung konteks HTML5 Canvas 2D.');
    }

    // Fill pure white backdrop before converting PNG/transparency into JPEG
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, target.width, target.height);
    ctx.drawImage(img, 0, 0, target.width, target.height);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/i, '');

    return {
      dataUrl,
      base64,
      mimeType: 'image/jpeg',
      width: target.width,
      height: target.height,
      originalWidth: origW,
      originalHeight: origH,
      compressedBytes: estimateBase64ByteLength(base64),
    };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
