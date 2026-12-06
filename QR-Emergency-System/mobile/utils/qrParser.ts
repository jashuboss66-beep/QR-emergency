export function extractQrToken(scannedValue: string): string | null {
  const trimmed = scannedValue.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const url = new URL(trimmed);
      const parts = url.pathname.split("/").filter(Boolean);
      const idx = parts.indexOf("emergency");
      if (idx !== -1 && parts[idx + 1]) {
        return parts[idx + 1];
      }
      if (parts.length > 0) {
        return parts[parts.length - 1];
      }
      return null;
    }
  } catch {
    // Fall back to regex/raw check
  }

  if (/^[A-Za-z0-9_\-]{8,128}$/.test(trimmed)) {
    return trimmed;
  }

  const match = trimmed.match(/emergency\/([A-Za-z0-9_\-]+)/);
  if (match && match[1]) {
    return match[1];
  }

  return null;
}
