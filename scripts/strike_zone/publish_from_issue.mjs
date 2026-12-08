// Render the strike-zone files from the layout in a publish issue.
// Reads the issue body from ISSUE_BODY and writes the files into the working tree.
// publish.js is a copy of the editor's src/publish.js; keep the two identical.
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { makeFiles, results } from './publish.js';

const owner = process.env.GITHUB_REPOSITORY_OWNER;
const match = (process.env.ISSUE_BODY ?? '').match(/```json\r?\n([\s\S]*?)\r?\n```/);
if (!match) throw new Error('The issue body has no ```json block.');

const layout = JSON.parse(match[1]);
if (!Array.isArray(layout) || layout.length === 0 || layout.length > 50) {
  throw new Error('The layout must be a list of 1 to 50 projects.');
}
const names = new Set();
const records = layout.map((ball, index) => {
  const where = 'Project ' + (index + 1) + ': ';
  if (!/^[A-Za-z0-9_.-]+$/.test(ball?.name ?? '')) throw new Error(where + 'invalid repository name.');
  if (names.has(ball.name)) throw new Error(where + 'duplicate repository ' + ball.name + '.');
  names.add(ball.name);
  if (!Number.isFinite(ball.x) || !Number.isFinite(ball.y) || ball.x < 0 || ball.x > 414 || ball.y < 0 || ball.y > 403) {
    throw new Error(where + 'position is outside the zone.');
  }
  const period = ball.period ?? '';
  if (typeof period !== 'string' || period.length > 25) throw new Error(where + 'period must be text of at most 25 characters.');
  const result = ball.result ?? '';
  if (result !== '' && !results.includes(result)) throw new Error(where + 'unknown result ' + JSON.stringify(result) + '.');
  return {name:ball.name, x:ball.x, y:ball.y, period, result};
});

for (const {name} of records) {
  const response = await fetch('https://api.github.com/repos/' + owner + '/' + encodeURIComponent(name), {
    headers:{Accept:'application/vnd.github+json', Authorization:'Bearer ' + process.env.GITHUB_TOKEN}
  });
  if (!response.ok || (await response.json()).private !== false) throw new Error(name + ' is not a public repository of ' + owner + '.');
}

const files = makeFiles(records, fs.readFileSync('README.md', 'utf8'), randomUUID());
for (const [file, content] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(file), {recursive:true});
  fs.writeFileSync(file, content);
}
console.log('Rendered ' + records.length + ' projects: ' + Object.keys(files).join(', '));
