// Stops a public release while any sentence is still waiting for Akshat.
import { readFileSync } from 'node:fs';

const pages = ['index.html', 'loanpro/index.html'];
const gaps = pages.flatMap((p) => {
  const count = (readFileSync(p, 'utf8').match(/data-gap/g) || []).length;
  return count ? [`${p}: ${count} gap(s) still need Akshat's words`] : [];
});

if (gaps.length) {
  console.warn(gaps.join('\n'));
  if (process.env.VERCEL_ENV === 'production') {
    console.error('Not releasing to the public site until these are filled. Preview links still work.');
    process.exit(1);
  }
}
