import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const postPattern = /^(?:blog|updates)\/.+\.mdx?$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function publicationDate(value = new Date().toISOString().slice(0, 10)) {
  const parsed = datePattern.test(value) ? new Date(`${value}T00:00:00Z`) : null;
  if (!parsed || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`Invalid publication date: ${value}`);
  }

  return value;
}

function changedPosts(baseRef, repositoryRoot) {
  const output = execFileSync(
    'git',
    ['diff', '--name-only', '--diff-filter=ACMR', '-z', `${baseRef}...HEAD`],
    { cwd: repositoryRoot, encoding: 'utf8' },
  );

  return output.split('\0').filter(file => postPattern.test(file));
}

function updateDate(filePath, date) {
  const stats = lstatSync(filePath);
  if (!stats.isFile()) {
    throw new Error(`Post is not a regular file: ${filePath}`);
  }

  const source = readFileSync(filePath, 'utf8');
  const frontmatter = source.match(/^(---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/);
  if (!frontmatter) {
    throw new Error(`Post is missing YAML frontmatter: ${filePath}`);
  }

  const [fullMatch, opening, body, closing] = frontmatter;
  const updatedBody = /^date:\s*.*$/m.test(body)
    ? body.replace(/^date:\s*.*$/m, `date: ${date}`)
    : `${body.trimEnd()}\ndate: ${date}`;
  const updated = `${opening}${updatedBody}${closing}`;

  if (updated === fullMatch) {
    return false;
  }

  writeFileSync(filePath, `${updated}${source.slice(fullMatch.length)}`, 'utf8');
  return true;
}

export function updatePostDates({
  baseRef,
  date = publicationDate(),
  repositoryRoot = process.cwd(),
}) {
  if (!baseRef) {
    throw new Error('A base Git ref is required.');
  }

  const validDate = publicationDate(date);
  return changedPosts(baseRef, repositoryRoot)
    .filter(file => updateDate(path.join(repositoryRoot, file), validDate))
    .sort();
}

const invokedPath = process.argv[1] && path.resolve(process.argv[1]);
const modulePath = fileURLToPath(import.meta.url);

if (invokedPath === modulePath) {
  const baseRef = process.argv[2];
  const updated = updatePostDates({
    baseRef,
    date: process.env.PUBLICATION_DATE,
  });

  if (updated.length === 0) {
    console.log('No post dates needed updating.');
  } else {
    console.log(`Updated publication dates in:\n${updated.join('\n')}`);
  }
}
