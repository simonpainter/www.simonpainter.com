import React from 'react';
import MDXContent from '@theme/MDXContent';
import SimonPainter from './simonpainter.mdx';

// Extra content for author pages, keyed by permalink so that it appears once
// and not on the duplicate author page under /updates.
const contextByPermalink = {
  '/authors/simonpainter': SimonPainter,
};

export default function AuthorContext({author}) {
  const Context = contextByPermalink[author.page?.permalink];
  if (!Context) {
    return null;
  }
  return (
    <section className="margin-bottom--xl">
      <MDXContent>
        <Context />
      </MDXContent>
    </section>
  );
}
