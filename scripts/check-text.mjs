// Stops a public release while a paragraph marked data-gap still needs words.
import { readFileSync } from 'node:fs';

const pages = ['index.html', 'loanpro/index.html'];
const gaps = pages.flatMap((p) => {
  const count = (readFileSync(p, 'utf8').match(/data-gap/g) || []).length;
  return count ? [`${p}: ${count} gap(s) still need words`] : [];
});

if (gaps.length) {
  console.warn(gaps.join('\n'));
  if (process.env.VERCEL_ENV === 'production') {
    console.error('Not releasing to the public site until these are filled. Preview links still work.');
    process.exit(1);
  }
}
