// Boost X entry for make.fun (Node 22, standard library only).
//
// The entry itself is the four quote posts on X. This program's job is
// small but strict: read POSTS.json from the bot directory, check the
// list is well formed, and hand a clean copy to the grader in the
// output directory. The house scores the posts on X, not this file.
//
// Inside the grader the bot lives at /bot and output goes to /output.
// Locally, set MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR to point at
// a checkout and a scratch folder instead:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// One post link looks like https://x.com/ChebGato/status/2130790733452026314
// — the handle is the part between x.com/ and /status/, the id is digits.
const POST_LINK = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

const raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');

let parsed;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${err.message}`);
}

if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.posts)) {
  fail('POSTS.json must be an object like {"posts": ["https://x.com/<handle>/status/<id>", ...]}');
}

const posts = parsed.posts;
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1 to 4 posts, found ${posts.length}`);
}

const handles = new Set();
const seen = new Set();
for (const link of posts) {
  if (typeof link !== 'string') {
    fail(`every post must be a URL string, found ${typeof link}`);
  }
  const match = POST_LINK.exec(link);
  if (!match) {
    fail(`not an X status link: ${link}`);
  }
  handles.add(match[1]);
  if (seen.has(link)) {
    fail(`duplicate post link: ${link}`);
  }
  seen.add(link);
}
if (handles.size !== 1) {
  fail(`all posts must come from one X handle, found ${[...handles].join(', ')}`);
}

const handle = [...handles][0];
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'POSTS.json'), JSON.stringify({ posts }, null, 2) + '\n', 'utf8');
console.log(`ok: wrote ${posts.length} posts from @${handle} to ${join(outDir, 'POSTS.json')}`);
