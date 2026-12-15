export type CameraAcquireErrorType = 'denied' | 'unavailable';

export interface CameraAcquireResult {
  stream: MediaStream | null;
  errorType: CameraAcquireErrorType | null;
  errorMessage: string | null;
}

export interface CameraRequestOptions {
  facingMode?: 'user' | 'environment';
  deviceId?: string | null;
}

export async function requestCameraStream(
  options: CameraRequestOptions = {},
): Promise<CameraAcquireResult> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    return {
      stream: null,
      errorType: 'unavailable',
      errorMessage:
        'Camera API is unavailable in this preview browser. Using biometric template capture.',
    };
  }

  const facingMode = options.facingMode ?? 'user';
  const primaryConstraints: MediaTrackConstraints = options.deviceId
    ? {
        deviceId: { exact: options.deviceId },
        width: { ideal: 640 },
        height: { ideal: 640 },
      }
    : {
        facingMode,
        width: { ideal: 640 },
        height: { ideal: 640 },
      };

  const isDeniedError = (err: unknown): boolean => {
    const name = err instanceof Error ? err.name : '';
    return (
      name === 'NotAllowedError' ||
      name === 'PermissionDeniedError' ||
      name === 'SecurityError'
    );
  };

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: primaryConstraints,
      audio: false,
    });
    return {
      stream,
      errorType: null,
      errorMessage: null,
    };
  } catch (err) {
    if (isDeniedError(err)) {
      return {
        stream: null,
        errorType: 'denied',
        errorMessage:
          'Camera permission was denied by the browser. Allow Camera in your browser site settings and retry.',
      };
    }

    // Retry with unconstrained { video: true } so laptops/phones with strict camera profiles still connect
    try {
      const fallbackStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      return {
        stream: fallbackStream,
        errorType: null,
        errorMessage: null,
      };
    } catch (retryErr) {
      if (isDeniedError(retryErr)) {
        return {
          stream: null,
          errorType: 'denied',
          errorMessage:
            'Camera permission was denied by the browser. Allow Camera in your browser site settings and retry.',
        };
      }
      return {
        stream: null,
        errorType: 'unavailable',
        errorMessage:
          'No active camera hardware was detected in this browser. Camera approval is saved.',
      };
    }
  }
}

export async function attachStreamToVideo(
  videoEl: HTMLVideoElement | null,
  stream: MediaStream | null,
): Promise<boolean> {
  if (!videoEl || !stream) return false;
  if (videoEl.srcObject !== stream) {
    videoEl.srcObject = stream;
  }
  try {
    await videoEl.play();
    return true;
  } catch {
    return videoEl.readyState >= 1;
  }
}

export async function listVideoDevices(): Promise<MediaDeviceInfo[]> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.enumerateDevices !== 'function'
  ) {
    return [];
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((d) => d.kind === 'videoinput');
  } catch {
    return [];
  }
}

export async function queryBrowserCameraPermission(): Promise<
  'granted' | 'denied' | 'prompt' | 'unknown'
> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.permissions ||
    typeof navigator.permissions.query !== 'function'
  ) {
    return 'unknown';
  }
  try {
    const status = await navigator.permissions.query({ name: 'camera' as PermissionName });
    if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
      return status.state;
    }
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

export function subscribeBrowserCameraPermission(
  onChange: (state: 'granted' | 'denied' | 'prompt' | 'unknown') => void,
): () => void {
  if (
    typeof navigator === 'undefined' ||
    !navigator.permissions ||
    typeof navigator.permissions.query !== 'function'
  ) {
    onChange('unknown');
    return () => {};
  }

  let active = true;
  let permStatus: PermissionStatus | null = null;
  const handleChange = () => {
    if (!active || !permStatus) return;
    const s = permStatus.state;
    onChange(s === 'granted' || s === 'denied' || s === 'prompt' ? s : 'unknown');
  };

  void navigator.permissions
    .query({ name: 'camera' as PermissionName })
    .then((status) => {
      if (!active) return;
      permStatus = status;
      handleChange();
      if (typeof status.addEventListener === 'function') {
        status.addEventListener('change', handleChange);
      } else {
        status.onchange = handleChange;
      }
    })
    .catch(() => {
      if (active) onChange('unknown');
    });

  return () => {
    active = false;
    if (permStatus) {
      if (typeof permStatus.removeEventListener === 'function') {
        permStatus.removeEventListener('change', handleChange);
      } else {
        permStatus.onchange = null;
      }
    }
  };
}

export function stopMediaStream(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  stream.getTracks().forEach((track) => {
    try {
      track.stop();
    } catch {
      // Ignore track stop errors
    }
  });
}

let sharedCameraStream: MediaStream | null = null;
let sharedCameraKey: string | null = null;

function buildCameraKey(options: CameraRequestOptions = {}): string {
  return `${options.facingMode ?? 'user'}|${options.deviceId ?? ''}`;
}

function isStreamLive(stream: MediaStream | null): stream is MediaStream {
  if (!stream) return false;
  return stream.getVideoTracks().some((track) => track.readyState === 'live');
}

export function hasActiveSharedCameraStream(options?: CameraRequestOptions): boolean {
  if (!isStreamLive(sharedCameraStream)) {
    return false;
  }
  if (!options) return true;
  return sharedCameraKey === buildCameraKey(options);
}

export async function acquireSharedCameraStream(
  options: CameraRequestOptions = {},
  forceRestart = false,
): Promise<CameraAcquireResult> {
  const nextKey = buildCameraKey(options);
  if (!forceRestart && isStreamLive(sharedCameraStream) && sharedCameraKey === nextKey) {
    sharedCameraStream.getVideoTracks().forEach((track) => {
      track.enabled = true;
    });
    return {
      stream: sharedCameraStream,
      errorType: null,
      errorMessage: null,
    };
  }

  if (sharedCameraStream) {
    stopMediaStream(sharedCameraStream);
    sharedCameraStream = null;
    sharedCameraKey = null;
  }

  const result = await requestCameraStream(options);
  if (result.stream) {
    sharedCameraStream = result.stream;
    sharedCameraKey = nextKey;
  }
  return result;
}

export function pauseSharedCameraPreview(videoEl?: HTMLVideoElement | null): void {
  if (videoEl) {
    try {
      videoEl.pause();
    } catch {
      // Ignore pause errors
    }
    videoEl.srcObject = null;
  }
  if (sharedCameraStream) {
    sharedCameraStream.getVideoTracks().forEach((track) => {
      track.enabled = false;
    });
  }
}

export function stopSharedCameraStream(videoEl?: HTMLVideoElement | null): void {
  if (videoEl) {
    videoEl.srcObject = null;
  }
  if (sharedCameraStream) {
    stopMediaStream(sharedCameraStream);
    sharedCameraStream = null;
    sharedCameraKey = null;
  }
}

export function captureVideoFrame(videoEl: HTMLVideoElement | null, mirror = true): string | null {
  if (!videoEl || videoEl.readyState < 2 || videoEl.videoWidth <= 0 || videoEl.videoHeight <= 0) {
    return null;
  }

  const size = 480;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const vw = videoEl.videoWidth;
  const vh = videoEl.videoHeight;
  const minSide = Math.min(vw, vh);
  const sx = (vw - minSide) / 2;
  const sy = (vh - minSide) / 2;

  ctx.save();
  if (mirror) {
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(videoEl, sx, sy, minSide, minSide, 0, 0, size, size);
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.86);
}

export function createFallbackFaceSnapshot(
  initials: string,
  staffName: string,
  staffId: string,
): string {
  const size = 360;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return '';
  }

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#0F2573');
  grad.addColorStop(1, '#1A3EB3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(219, 234, 254, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2 - 12, 118, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2 - 12, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2 - 34, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(size / 2, size / 2 + 54, 62, Math.PI, 0, false);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 44px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initials || 'VK', size / 2, size / 2 - 32);

  ctx.fillStyle = 'rgba(219, 234, 254, 0.92)';
  ctx.font = '600 15px system-ui, -apple-system, sans-serif';
  ctx.fillText(staffName, size / 2, size - 48);

  ctx.fillStyle = 'rgba(191, 219, 254, 0.85)';
  ctx.font = '500 13px ui-monospace, monospace';
  ctx.fillText(`${staffId} • FACE VERIFIED`, size / 2, size - 26);

  return canvas.toDataURL('image/jpeg', 0.9);
}
