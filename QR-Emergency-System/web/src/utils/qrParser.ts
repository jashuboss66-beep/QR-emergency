/**
 * Extracts a QR emergency token from either a full URL (e.g. https://domain/emergency/TOKEN)
 * or a raw token string.
 */
export function extractQrToken(scannedValue: string): string | null {
  const trimmed = scannedValue.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const url = new URL(trimmed);
      const parts = url.pathname.split("/").filter(Boolean);
      const emergencyIdx = parts.indexOf("emergency");
      if (emergencyIdx !== -1 && parts[emergencyIdx + 1]) {
        return parts[emergencyIdx + 1];
      }
      if (parts.length > 0) {
        return parts[parts.length - 1];
      }
      return null;
    }
  } catch {
    // Not a valid URL, fall through to token check
  }

  // Raw token check (allow URL-safe base64 characters)
  if (/^[A-Za-z0-9_\-]{8,128}$/.test(trimmed)) {
    return trimmed;
  }

  // Also check path-like strings like /emergency/TOKEN
  const match = trimmed.match(/emergency\/([A-Za-z0-9_\-]+)/);
  if (match && match[1]) {
    return match[1];
  }

  return null;
}
