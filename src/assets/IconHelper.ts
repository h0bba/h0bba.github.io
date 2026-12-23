type FlagFormat = "svg" | "webp" | "png";

interface FlagOptions {
  /** Set to true for US state codes ("va", "ca"); defaults to false (country codes) */
  isState?: boolean;
  /** e.g., "w40", "w80", "h24", "24x18", or "svg" */
  size?: string;
  format?: FlagFormat;
}

export function getFlagUrl(
  code: string,
  { isState = false, size = "w80", format = "webp" }: FlagOptions = {}
): string {
  const normalizedCode = code.trim().toLowerCase();
  const flagCode =
    isState && !normalizedCode.startsWith("us-")
      ? `us-${normalizedCode}`
      : normalizedCode;

  // SVG URLs do not take a size path segment
  if (size === "svg" || format === "svg") {
    return `https://flagcdn.com/${flagCode}.svg`;
  }

  return `https://flagcdn.com/${size}/${flagCode}.${format}`;
}
