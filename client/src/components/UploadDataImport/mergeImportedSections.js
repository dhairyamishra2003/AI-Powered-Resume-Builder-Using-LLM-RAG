const toUniqueStrings = (values) => {
  const seen = new Set();

  return (Array.isArray(values) ? values : [])
    .map((value) => String(value || '').trim())
    .filter((value) => {
      if (!value) return false;
      const identity = value.toLocaleLowerCase();
      if (seen.has(identity)) return false;
      seen.add(identity);
      return true;
    });
};

const getLanguages = (sections = {}) => {
  if (Array.isArray(sections.languages) && sections.languages.length > 0) return toUniqueStrings(sections.languages);
  if (Array.isArray(sections.spokenLanguages) && sections.spokenLanguages.length > 0) return toUniqueStrings(sections.spokenLanguages);
  return toUniqueStrings(sections.skills?.languages);
};

// /resumes/import returns { success, data: { sections } }. Keeping this
// boundary explicit prevents an import with no language extraction from
// replacing a resume's established language values with an empty array.
export const getImportedSections = (response) => response?.data?.sections || response?.sections || response || {};

export const mergeImportedSections = (currentSections = {}, importedSections = {}) => {
  const currentLanguages = getLanguages(currentSections);
  const importedLanguages = getLanguages(importedSections);
  const languages = importedLanguages.length > 0 ? importedLanguages : currentLanguages;

  return {
    ...currentSections,
    ...importedSections,
    personalInfo: {
      ...(currentSections.personalInfo || {}),
      ...(importedSections.personalInfo || {}),
    },
    skills: {
      ...(currentSections.skills || {}),
      ...(importedSections.skills || {}),
      languages,
    },
    languages,
  };
};
