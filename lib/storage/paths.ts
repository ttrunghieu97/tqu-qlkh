const SAFE_SEGMENT_FALLBACK = "unknown";

export function sanitizePathSegment(value: string): string {
  const cleaned = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\\/]+/g, " ")
    .replace(/[^a-zA-Z0-9._ -]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/\.+/g, ".");

  return cleaned && cleaned !== "." && cleaned !== ".."
    ? cleaned
    : SAFE_SEGMENT_FALLBACK;
}

export function validateR2Key(key: string): boolean {
  return (
    key.startsWith("QLKH/") &&
    !key.includes("\\") &&
    !key.split("/").some((segment) => !segment || segment === "." || segment === "..")
  );
}
