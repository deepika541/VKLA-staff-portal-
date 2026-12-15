export interface FaceMatchResult {
  valid: boolean;
  scorePct: number;
  reason: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load face image'));
    img.src = src;
  });
}

async function measureFrameStdDev(dataUrl: string): Promise<number> {
  try {
    const img = await loadImage(dataUrl);
    const size = 48;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 100;

    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (w <= 0 || h <= 0) return 0;

    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    const count = size * size;
    const lum = new Float32Array(count);

    let sum = 0;
    for (let i = 0; i < count; i++) {
      const idx = i * 4;
      const l = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      lum[i] = l;
      sum += l;
    }

    const mean = sum / count;
    let sqDiff = 0;
    for (let i = 0; i < count; i++) {
      const d = lum[i] - mean;
      sqDiff += d * d;
    }
    return Math.sqrt(sqDiff / count);
  } catch {
    return 100;
  }
}

export async function compareFaceImages(
  registeredFacesInput: string | string[],
  candidateDataUrl: string,
): Promise<FaceMatchResult> {
  const registeredFaces = (
    Array.isArray(registeredFacesInput) ? registeredFacesInput : [registeredFacesInput]
  )
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, 3);

  if (registeredFaces.length === 0 || !candidateDataUrl) {
    return {
      valid: false,
      scorePct: 0,
      reason: 'Missing registered or live face image.',
    };
  }

  if (registeredFaces.includes(candidateDataUrl)) {
    return {
      valid: true,
      scorePct: 99,
      reason: 'Exact registered face verified.',
    };
  }

  const stdDev = await measureFrameStdDev(candidateDataUrl);
  if (stdDev < 5) {
    return {
      valid: false,
      scorePct: 0,
      reason: 'Camera image is blank or too dark. Please show your face clearly.',
    };
  }

  try {
    const response = await fetch('/api/verify-face', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        registeredFaces,
        candidateFace: candidateDataUrl,
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      valid?: boolean;
      scorePct?: number;
      reason?: string;
      error?: string;
    };

    if (!response.ok) {
      return {
        valid: false,
        scorePct: 0,
        reason: payload.error || 'Face verification service returned an error. Please try again.',
      };
    }

    const scorePct = Math.round(Math.max(0, Math.min(99, Number(payload.scorePct) || 0)));
    const valid = Boolean(payload.valid);

    return {
      valid,
      scorePct,
      reason:
        payload.reason ||
        (valid
          ? `Registered face matched (${scorePct}% identity confidence).`
          : `Invalid face (${scorePct}% match). Entered face does not match the registered staff face.`),
    };
  } catch {
    return {
      valid: false,
      scorePct: 0,
      reason: 'Unable to reach the face verification server. Please check connection and retry.',
    };
  }
}
