const MAX_MINIMAL_ATS_CERTIFICATIONS = 7;

const certificationIdentity = (certification) => String(certification?.name || '')
  .trim()
  .toLocaleLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim();

// This is intentionally a display-only rule. The source resume data remains
// untouched so uploads, saved resumes, and other templates retain every entry.
export function getMinimalAtsDisplayCertifications(certifications) {
  const seen = new Set();
  const displayCertifications = [];

  for (const certification of certifications || []) {
    if (!certification?.name) continue;

    const identity = certificationIdentity(certification);
    if (!identity || seen.has(identity)) continue;

    seen.add(identity);
    displayCertifications.push(certification);

    if (displayCertifications.length === MAX_MINIMAL_ATS_CERTIFICATIONS) break;
  }

  return displayCertifications;
}

export { MAX_MINIMAL_ATS_CERTIFICATIONS };
