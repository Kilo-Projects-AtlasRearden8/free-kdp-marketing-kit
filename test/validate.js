// Offline validation tests for the Free KDP Marketing Kit.
// Runs with: node --test
// These checks require no network access.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

function read(name) {
  return readFileSync(join(ROOT, name), { encoding: 'utf8' });
}

function fileExists(name) {
  return existsSync(join(ROOT, name));
}

const REQUIRED_FILES = [
  'README.md',
  'LICENSE',
  'idea.md',
  'amazon-description.md',
  'social-posts.md',
  'launch-checklist.md',
  'outreach-emails.md',
  'printable-amazon-description.html',
  'printable-social-posts.html',
  'printable-launch-checklist.html',
  'printable-outreach-emails.html',
];

test('all required files exist', () => {
  for (const file of REQUIRED_FILES) {
    assert.ok(fileExists(file), `missing required file: ${file}`);
  }
});

test('README has a Usage section with copy-paste commands', () => {
  const readme = read('README.md');
  assert.ok(/^## Usage/m.test(readme), 'README missing ## Usage section');
  assert.ok(/```bash/.test(readme) || /```cmd/.test(readme), 'README missing code block');
  assert.ok(/open printable-launch-checklist.html/.test(readme), 'README missing copy-paste open command');
  assert.ok(/node --test/.test(readme), 'README missing test command');
});

test('LICENSE has the exact copyright line', () => {
  const license = read('LICENSE');
  assert.ok(
    license.includes('Copyright (c) 2026 Asdale Dynamics, LLC'),
    'LICENSE missing exact copyright line'
  );
});

test('README credits Asdale Dynamics, LLC', () => {
  const readme = read('README.md');
  assert.ok(/Asdale Dynamics, LLC/.test(readme), 'README missing Asdale Dynamics, LLC credit');
});

test('no stubs, TODOs, or incomplete markers in docs', () => {
  const files = REQUIRED_FILES.filter((f) => f.endsWith('.md') || f.endsWith('.html'));
  const banned = [/TODO/i, /FIXME/i, /XXX/, /STUB/, /lorem ipsum/i, /coming soon/i];
  for (const file of files) {
    const content = read(file);
    for (const re of banned) {
      assert.ok(!re.test(content), `${file} contains banned marker: ${re}`);
    }
  }
});

test('HTML files only link to local files that exist', () => {
  const htmlFiles = REQUIRED_FILES.filter((f) => f.endsWith('.html'));
  const linkRe = /href="([^"]+)"/g;
  for (const file of htmlFiles) {
    const content = read(file);
    let match;
    while ((match = linkRe.exec(content)) !== null) {
      const href = match[1];
      // Skip absolute http(s) links and anchor links
      if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('#')) {
        continue;
      }
      assert.ok(
        fileExists(href),
        `${file} links to missing local file: ${href}`
      );
    }
  }
});

test('each guide doc is substantive', () => {
  const docs = [
    'amazon-description.md',
    'social-posts.md',
    'launch-checklist.md',
    'outreach-emails.md',
  ];
  for (const doc of docs) {
    const content = read(doc);
    assert.ok(content.length > 2000, `${doc} is too short: ${content.length} chars`);
    assert.ok(/# /.test(content), `${doc} missing headings`);
  }
});

test('idea.md has a build verdict', () => {
  const idea = read('idea.md');
  assert.ok(/VERDICT: BUILD/.test(idea), 'idea.md missing VERDICT: BUILD');
});
