// ============================================================================
// REAL-TIME LRC LYRIC PARSER
// Mendukung format [mm:ss.xx] atau [mm:ss.xxx] dan looping lagu secara akurat
// ============================================================================

export interface LyricLine {
  time: number; // dalam detik
  text: string;
}

const TIMESTAMP_REGEX = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

export function parseLrc(rawText: string): LyricLine[] {
  const lines = rawText.split(/\r?\n/);
  const parsed: LyricLine[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const matches = [...trimmed.matchAll(TIMESTAMP_REGEX)];
    if (matches.length === 0) continue;

    const text = trimmed.replace(TIMESTAMP_REGEX, '').trim();

    for (const match of matches) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const fracStr = match[3] ?? '0';
      const fraction =
        fracStr.length === 3
          ? parseInt(fracStr, 10) / 1000
          : parseInt(fracStr, 10) / Math.pow(10, fracStr.length);

      const time = minutes * 60 + seconds + fraction;
      parsed.push({ time, text });
    }
  }

  return parsed.sort((a, b) => a.time - b.time);
}

export function getActiveLyric(
  lyrics: LyricLine[],
  currentTime: number
): LyricLine | null {
  if (lyrics.length === 0) return null;

  let active: LyricLine | null = null;
  for (let i = 0; i < lyrics.length; i++) {
    if (currentTime >= lyrics[i].time) {
      active = lyrics[i];
    } else {
      break;
    }
  }

  // Jika baris aktif kosong (misal penutup lagu di [02:30.45]), sembunyikan teks
  if (!active || !active.text) return null;
  return active;
}
