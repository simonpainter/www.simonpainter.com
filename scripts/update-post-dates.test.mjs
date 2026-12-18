import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { updatePostDates } from './update-post-dates.mjs';

function git(repositoryRoot, ...args) {
  return execFileSync('git', args, {
    cwd: repositoryRoot,
    encoding: 'utf8',
  }).trim();
}

test('updates dates only in posts changed since the base ref', t => {
  const repositoryRoot = mkdtempSync(path.join(os.tmpdir(), 'post-dates-'));
  t.after(() => rmSync(repositoryRoot, { recursive: true, force: true }));

  git(repositoryRoot, 'init', '--initial-branch=main');
  git(repositoryRoot, 'config', 'user.email', 'test@example.com');
  git(repositoryRoot, 'config', 'user.name', 'Test');

  mkdirSync(path.join(repositoryRoot, 'blog'));
  mkdirSync(path.join(repositoryRoot, 'updates'));
  writeFileSync(
    path.join(repositoryRoot, 'blog', 'existing.md'),
    '---\ntitle: Existing\ndate: 2025-01-01\n---\n\nText\n',
  );
  writeFileSync(
    path.join(repositoryRoot, 'updates', 'unchanged.md'),
    '---\ntitle: Unchanged\ndate: 2025-02-02\n---\n\nText\n',
  );
  writeFileSync(
    path.join(repositoryRoot, 'README.md'),
    'Original\n',
  );
  git(repositoryRoot, 'add', '.');
  git(repositoryRoot, 'commit', '-m', 'Initial content');
  const baseRef = git(repositoryRoot, 'rev-parse', 'HEAD');

  writeFileSync(
    path.join(repositoryRoot, 'blog', 'existing.md'),
    '---\ntitle: Existing\ndate: 2025-01-01\n---\n\nUpdated text\n',
  );
  writeFileSync(
    path.join(repositoryRoot, 'updates', 'new.mdx'),
    '---\ntitle: New update\n---\n\nText\n',
  );
  writeFileSync(
    path.join(repositoryRoot, 'README.md'),
    'Updated\n',
  );
  git(repositoryRoot, 'add', '.');
  git(repositoryRoot, 'commit', '-m', 'Change content');

  const updated = updatePostDates({
    baseRef,
    date: '2026-12-16',
    repositoryRoot,
  });

  assert.deepEqual(updated, ['blog/existing.md', 'updates/new.mdx']);
  assert.match(
    readFileSync(path.join(repositoryRoot, 'blog', 'existing.md'), 'utf8'),
    /^date: 2026-12-16$/m,
  );
  assert.match(
    readFileSync(path.join(repositoryRoot, 'updates', 'new.mdx'), 'utf8'),
    /^date: 2026-12-16$/m,
  );
  assert.match(
    readFileSync(path.join(repositoryRoot, 'updates', 'unchanged.md'), 'utf8'),
    /^date: 2025-02-02$/m,
  );
});

test('rejects an invalid publication date', () => {
  assert.throws(
    () => updatePostDates({ baseRef: 'HEAD', date: '2026-02-31' }),
    /Invalid publication date/,
  );
});
