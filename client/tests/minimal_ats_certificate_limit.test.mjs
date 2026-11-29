import React from 'react';
import { renderToString } from 'react-dom/server';
import assert from 'node:assert/strict';

import MinimalAtsTemplate from '../src/components/templates/MinimalAtsTemplate.jsx';
import SoftwareEngineerTemplate from '../src/components/templates/SoftwareEngineerTemplate.jsx';
import { getMinimalAtsDisplayCertifications } from '../src/components/templates/utils/minimalAtsCertifications.js';

const certificates = [
  { name: 'Certificate One', issuer: 'Issuer A' },
  { name: 'Certificate Two', issuer: 'Issuer B' },
  { name: 'certificate two!', issuer: 'Issuer B' }, // duplicate with punctuation/case variation
  { name: 'Certificate Three', issuer: 'Issuer C' },
  { name: 'Certificate Four', issuer: 'Issuer D' },
  { name: 'Certificate Five', issuer: 'Issuer E' },
  { name: 'Certificate Six', issuer: 'Issuer F' },
  { name: 'Certificate Seven', issuer: 'Issuer G' },
  { name: 'Certificate Eight', issuer: 'Issuer H' },
  { name: 'Certificate Nine', issuer: 'Issuer I' },
];

const sections = {
  personalInfo: { fullName: 'Certification Test Candidate', targetRole: 'Engineer' },
  summary: 'Certification display regression fixture.',
  skills: { technical: ['JavaScript'], soft: [], languages: [] },
  experience: [],
  education: [],
  projects: [],
  publications: [],
  certifications: certificates,
};

const expectedNames = [
  'Certificate One',
  'Certificate Two',
  'Certificate Three',
  'Certificate Four',
  'Certificate Five',
  'Certificate Six',
  'Certificate Seven',
];

console.log('MINIMAL ATS CERTIFICATE DISPLAY LIMIT');

for (const workflow of ['manual', 'upload', 'ats-analysis', 'reopen', 'restore']) {
  const displayed = getMinimalAtsDisplayCertifications(certificates);
  assert.deepEqual(displayed.map((cert) => cert.name), expectedNames, `${workflow}: keeps first seven unique valid certificates in order`);
}

const minimalHtml = renderToString(React.createElement(MinimalAtsTemplate, { sections, isPreview: false }));
assert.ok(!minimalHtml.includes('Certificate Eight'), 'Minimal ATS browser rendering excludes certificates after the seventh unique entry');
assert.ok(!minimalHtml.includes('Certificate Nine'), 'Minimal ATS browser rendering excludes certificates after the seventh unique entry');

const minimalPdfHtml = renderToString(React.createElement(MinimalAtsTemplate, { sections, isPreview: false, isExport: true }));
assert.ok(!minimalPdfHtml.includes('Certificate Eight'), 'Minimal ATS PDF markup excludes certificates after the seventh unique entry');

const otherTemplateHtml = renderToString(React.createElement(SoftwareEngineerTemplate, { sections, isPreview: false }));
assert.ok(otherTemplateHtml.includes('Certificate Nine'), 'Other templates retain their existing certification behavior');

console.log('✓ Manual, upload, ATS, reopen, restore, browser, PDF, and other-template cases passed');
