/**
 * Google Drive URL handling & Direct Image Conversion Utilities
 * Converts various Google Drive link formats to direct high-speed CDN image URLs.
 */

// Regex patterns to capture Google Drive file ID from various link structures
const GOOGLE_DRIVE_PATTERNS = [
  /\/file\/d\/([a-zA-Z0-9_-]+)/,
  /[?&]id=([a-zA-Z0-9_-]+)/,
  /\/d\/([a-zA-Z0-9_-]+)/,
  /\/open\?id=([a-zA-Z0-9_-]+)/,
  /\/uc\?.*id=([a-zA-Z0-9_-]+)/,
  /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/,
  /drive\.google\.com\/thumbnail\?id=([a-zA-Z0-9_-]+)/,
];

/**
 * Extracts Google Drive File ID from any Google Drive link
 */
export function extractGoogleDriveFileId(url: string): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();

  // If user pasted just a raw file ID (usually 25-45 alphanumeric characters with _ or -)
  if (/^[a-zA-Z0-9_-]{25,45}$/.test(trimmed) && !trimmed.startsWith('http')) {
    return trimmed;
  }

  for (const pattern of GOOGLE_DRIVE_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

/**
 * Checks if a string is a Google Drive link or ID
 */
export function isGoogleDriveUrl(url: string): boolean {
  return extractGoogleDriveFileId(url) !== null;
}

/**
 * Converts a Google Drive link to a direct high-speed CDN image URL
 * @param url Google Drive file link or file ID
 * @param mode 'direct' (lh3.googleusercontent.com/d/ID) or 'thumbnail' (drive.google.com/thumbnail?id=ID&sz=w2000)
 */
export function transformGoogleDriveUrl(url: string, mode: 'direct' | 'thumbnail' = 'direct'): string {
  if (!url || typeof url !== 'string') return url;
  const fileId = extractGoogleDriveFileId(url);
  if (!fileId) return url;

  if (mode === 'thumbnail') {
    return `https://drive.google.com/thumbnail?id=${fileId}&sz=w2000`;
  }
  // High-performance direct CDN URL for Google Drive files
  return `https://lh3.googleusercontent.com/d/${fileId}`;
}

/**
 * Universal image URL sanitizer
 * If it's a Google Drive link, transforms it into direct CDN URL.
 * Otherwise returns the original URL.
 */
export function sanitizeImageUrl(url: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (isGoogleDriveUrl(trimmed)) {
    return transformGoogleDriveUrl(trimmed);
  }
  return trimmed;
}

export interface ParsedDriveItem {
  id: string;
  fileId: string;
  originalInput: string;
  directUrl: string;
  thumbnailUrl: string;
  suggestedTitle: string;
  rawLine: string;
}

/**
 * Parses freeform text containing multiple Google Drive links (one per line, comma-separated, or with names)
 */
export function parseMultipleGoogleDriveLinks(rawText: string): ParsedDriveItem[] {
  if (!rawText || !rawText.trim()) return [];

  const lines = rawText.split(/\r?\n/);
  const results: ParsedDriveItem[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Check if line contains a drive link or ID
    const fileId = extractGoogleDriveFileId(line);
    if (fileId && !seenIds.has(fileId)) {
      seenIds.add(fileId);

      // Try to extract a title if the user wrote "Title - https://drive.google.com/..." or "1. Title: https://..."
      let suggestedTitle = '';
      const parts = line.split(/(?:https?:\/\/|drive\.google\.com|lh3\.googleusercontent\.com)/);
      if (parts[0] && parts[0].trim()) {
        const potentialTitle = parts[0]
          .replace(/^[0-9\.\-\:\#\*\s]+/, '')
          .replace(/[\-\:\|\,\;]+$/, '')
          .trim();
        if (potentialTitle.length > 2 && potentialTitle.length < 100) {
          suggestedTitle = potentialTitle;
        }
      }

      if (!suggestedTitle) {
        suggestedTitle = `Hình ảnh Google Drive ${results.length + 1}`;
      }

      results.push({
        id: `gdrive-${fileId}-${Date.now()}-${i}`,
        fileId,
        originalInput: line,
        directUrl: `https://lh3.googleusercontent.com/d/${fileId}`,
        thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`,
        suggestedTitle,
        rawLine: line,
      });
    }
  }

  // If no newlines matched, try matching inline URLs globally
  if (results.length === 0) {
    const globalMatches = rawText.match(/(?:https?:\/\/|drive\.google\.com)[^\s"',]+/g);
    if (globalMatches) {
      globalMatches.forEach((match, idx) => {
        const fileId = extractGoogleDriveFileId(match);
        if (fileId && !seenIds.has(fileId)) {
          seenIds.add(fileId);
          results.push({
            id: `gdrive-${fileId}-${Date.now()}-${idx}`,
            fileId,
            originalInput: match,
            directUrl: `https://lh3.googleusercontent.com/d/${fileId}`,
            thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`,
            suggestedTitle: `Hình ảnh Google Drive ${results.length + 1}`,
            rawLine: match,
          });
        }
      });
    }
  }

  return results;
}
