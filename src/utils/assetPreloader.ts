// Preloader & pre-decoder gambar di latar belakang agar saat masuk stage 3D / transisi
// tidak terjadi stutter akibat decoding gambar JPG/PNG besar secara mendadak.

const preloadedUrls = new Set<string>();

function preloadAndDecodeImage(url: string): void {
  const encoded = encodeURI(url);
  if (preloadedUrls.has(encoded)) return;
  preloadedUrls.add(encoded);

  const img = new Image();
  img.decoding = 'async';
  img.src = encoded;

  if (typeof img.decode === 'function') {
    img.decode().catch(() => {
      // Abaikan jika browser membatalkan decode sementara
    });
  }
}

function scheduleIdle(task: () => void): void {
  if (typeof window === 'undefined') return;
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(task, { timeout: 1200 });
  } else {
    window.setTimeout(task, 180);
  }
}

export function preloadStageAssets(
  currentStage: 1 | 2 | 3 | 4 | 5,
  prefetchNextChunk?: () => void
): void {
  scheduleIdle(() => {
    prefetchNextChunk?.();

    if (currentStage === 1) {
      preloadAndDecodeImage('/assets/kucing punk.jpeg');
      preloadAndDecodeImage('/assets/transition-cloud-left.png');
      preloadAndDecodeImage('/assets/transition-cloud-right.png');
      preloadAndDecodeImage('/assets/stage2-heaven-bg.jpg');
      preloadAndDecodeImage('/assets/stage2-door-closeup-bg.jpg');
    } else if (currentStage === 2) {
      preloadAndDecodeImage('/assets/stage2-door-closeup-bg.jpg');
      preloadAndDecodeImage('/assets/Kenangan 3.jpeg');
    } else if (currentStage === 3) {
      preloadAndDecodeImage('/assets/stage4-picnic-bg.jpg');
      preloadAndDecodeImage('/assets/Kenangan 1.jpeg');
      preloadAndDecodeImage('/assets/Kenangan 2.jpeg');
      preloadAndDecodeImage('/assets/Kenangan 3.jpeg');
      preloadAndDecodeImage('/assets/Kenangan 4.jpeg');
    }
  });
}
