/**
 * Formats a job salary range or numeric salary value cleanly into LPA or currency format,
 * preventing malformed suffixes such as "LPAk/yr".
 */
export function formatJobSalary(raw?: string | number | null): string {
  if (raw === undefined || raw === null) return "Negotiable";
  const cleaned = String(raw)
    .replace(/k\/(yr|year)\b/gi, "")
    .trim();

  if (!cleaned) return "Negotiable";

  if (/lpa/i.test(cleaned)) {
    const normalized = cleaned.replace(/\s*lpa\s*/i, " LPA").trim();
    if (normalized.includes("₹") || normalized.includes("$")) {
      return normalized;
    }
    return `₹${normalized}`;
  }

  if (cleaned.includes("$") || cleaned.includes("₹")) {
    return cleaned;
  }

  return `₹${cleaned} LPA`;
}
