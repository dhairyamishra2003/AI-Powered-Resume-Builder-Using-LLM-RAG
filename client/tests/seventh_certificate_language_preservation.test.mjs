import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';

import { getImportedSections, mergeImportedSections } from '../src/components/UploadDataImport/mergeImportedSections.js';
import { normalizeResumeSections } from '../src/components/templates/utils/normalizeResumeSections.js';
import MinimalAtsTemplate from '../src/components/templates/MinimalAtsTemplate.jsx';

const existingSections = {
  personalInfo: { fullName: 'Alex Rivera' },
  skills: { technical: ['React'], languages: ['English', 'Hindi'] },
  languages: ['English', 'Hindi'],
  certifications: Array.from({ length: 6 }, (_, index) => ({ name: `Certificate ${index + 1}` })),
};

// This reproduces the seventh-certificate import payload: the import contains
// seven certificates and skills, but the parser did not extract languages.
const seventhCertificateResponse = {
  success: true,
  data: {
    sections: {
      skills: { technical: ['React', 'Node.js'], languages: [] },
      certifications: Array.from({ length: 7 }, (_, index) => ({ name: `Certificate ${index + 1}` })),
    },
  },
};

const importedSections = getImportedSections(seventhCertificateResponse);
assert.equal(importedSections.certifications.length, 7, 'uses the API response sections, including the seventh certificate');

const afterFirstUpload = mergeImportedSections(existingSections, importedSections);
assert.deepEqual(afterFirstUpload.skills.languages, ['English', 'Hindi'], 'first seventh-certificate upload preserves skills.languages');
assert.deepEqual(afterFirstUpload.languages, ['English', 'Hindi'], 'first seventh-certificate upload preserves root languages');
assert.equal(afterFirstUpload.certifications.length, 7, 'seventh certificate is retained');
assert.deepEqual(
  afterFirstUpload.certifications.slice(0, 6).map((certificate) => certificate.name),
  existingSections.certifications.map((certificate) => certificate.name),
  'certificates one through six retain their original order and values',
);

const afterRepeatUpload = mergeImportedSections(afterFirstUpload, importedSections);
assert.deepEqual(afterRepeatUpload.skills.languages, ['English', 'Hindi'], 'repeated seventh-certificate upload does not lose languages');
assert.deepEqual(afterRepeatUpload.languages, ['English', 'Hindi'], 'repeated seventh-certificate upload does not create duplicate language chips');

const reopenedSections = normalizeResumeSections(afterFirstUpload);
assert.deepEqual(reopenedSections.skills.languages, ['English', 'Hindi'], 'save/refresh/reopen normalization retains languages');
assert.deepEqual(reopenedSections.languages, ['English', 'Hindi'], 'save/refresh/reopen retains root languages');

const minimalAtsMarkup = renderToString(React.createElement(MinimalAtsTemplate, { sections: afterFirstUpload }));
assert.ok(minimalAtsMarkup.includes('Languages'), 'Minimal ATS renders the Languages section after the seventh certificate import');
assert.ok(minimalAtsMarkup.includes('English'), 'Minimal ATS renders the preserved language value after the seventh certificate import');

console.log('Seventh-certificate language-preservation regression passed');
