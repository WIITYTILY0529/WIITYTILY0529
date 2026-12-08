const account = 'WIITYTILY0529';
const repo = account + '/' + account;
const endpoint = 'https://api.github.com/repos/' + repo;
const grid = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 414 403\" width=\"414\" height=\"403\" role=\"img\" aria-label=\"Baseball, Pitcher, Batter, and Else strike zones with four numbered project balls\">\n<rect x=\".5\" y=\".5\" width=\"413\" height=\"402\" fill=\"#e5dfd5\" stroke=\"#9e9890\"/>\n<g stroke-width=\"1\">\n  <rect x=\"14\" y=\"14\" width=\"268\" height=\"336\" fill=\"#e9e9e9\" stroke=\"#a8a39b\"/>\n  <rect x=\"46\" y=\"54\" width=\"202\" height=\"253\" fill=\"#ebe5ab\" stroke=\"#a8a39b\"/>\n  <rect x=\"82\" y=\"97\" width=\"135\" height=\"170\" fill=\"#e8d2ca\" stroke=\"#a8a39b\"/>\n  <rect x=\"113\" y=\"138\" width=\"77\" height=\"87\" fill=\"#d9aad5\" stroke=\"#a8a39b\"/>\n  <path d=\"M113 14v336M190 14v336M14 138h268M14 225h268\" stroke=\"#716b68\" stroke-opacity=\".22\"/>\n  <path d=\"M139 138v87m26-87v87m-52-58h77m-77 29h77\" stroke=\"#6b4e69\" stroke-opacity=\".32\"/>\n  <path d=\"M100 118h101v128H100z\" fill=\"none\" stroke=\"#655e55\" stroke-width=\"1.7\" stroke-dasharray=\"2 2\"/>\n  <path d=\"M113 380h77l4 6-42 4-42-4z\" fill=\"#f5f5f3\" stroke=\"#565656\"/>\n  <rect x=\"295\" y=\"118\" width=\"108\" height=\"21\" fill=\"#d9aad5\" stroke=\"#a8a39b\"/>\n  <rect x=\"295\" y=\"153\" width=\"108\" height=\"21\" fill=\"#e8d2ca\" stroke=\"#a8a39b\"/>\n  <rect x=\"295\" y=\"188\" width=\"112\" height=\"21\" fill=\"#ebe5ab\" stroke=\"#a8a39b\"/>\n  <rect x=\"295\" y=\"223\" width=\"108\" height=\"21\" fill=\"#e9e9e9\" stroke=\"#a8a39b\"/>\n</g>\n<g fill=\"#44423f\" font-size=\"16\" font-family=\"Arial,sans-serif\">\n  <text x=\"300\" y=\"134\">Baseball</text>\n  <text x=\"300\" y=\"169\">Pitcher</text>\n  <text x=\"300\" y=\"204\">Batter</text>\n  <text x=\"300\" y=\"239\">Else</text>\n</g>\n</svg>";
export const results = ['Strike', 'Ball', 'In play', 'Foul', 'Swing and a miss'];
export const resultLabel = result => result === 'Swing and a miss' ? 'Swinging Strike' : result;

export async function readLayout() {
  const response = await fetch(endpoint + '/contents/docs/layout.json', {
    headers:{Accept:'application/vnd.github.raw+json'}, credentials:'omit', cache:'no-store'
  });
  if (!response.ok) throw new Error('Could not read the published layout.');
  const layout = await response.json();
  if (!Array.isArray(layout) || layout.some(ball => !/^[A-Za-z0-9_.-]+$/.test(ball?.name ?? '') || !Number.isFinite(ball.x) || !Number.isFinite(ball.y))) {
    throw new Error('Invalid published layout.');
  }
  return layout;
}

export function makeFiles(layout, readme, version) {
  const links = layout.map(ball => 'https://github.com/' + account + '/' + encodeURIComponent(ball.name));
  const heading = 'My research strike zone';
  const assetPath = 'assets/strike-zone-' + version + '.svg';
  const imageURL = 'https://github.com/' + repo + '/raw/refs/heads/main/' + assetPath;
  const source = /(!\[[^\]\r\n]*\]\()(?:\.\/)?(?:https:\/\/github\.com\/WIITYTILY0529\/WIITYTILY0529\/raw\/(?:refs\/heads\/)?main\/)?assets\/strike-zone(?:-[a-z0-9-]+)?\.svg(?=\))/i;
  if (!source.test(readme)) throw new Error('Could not find the strike-zone image in README.md.');
  const updatedReadme = readme.replace(source, (_, prefix) => prefix + imageURL);
  const page = '<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + heading + '</title>' +
    '<style>html{background:#fff}body{color:#222;background:#fff;font:16px/1.45 Georgia,serif;max-width:810px;width:calc(100% - 24px);box-sizing:border-box;margin:clamp(12px,5vw,42px) auto;padding:clamp(12px,3vw,24px)}h1{font:600 clamp(1.45rem,4vw,2.1rem)/1.2 Georgia,serif;color:#092C5C;margin:0 0 16px}svg{display:block;width:100%;height:auto}a{color:#092C5C}li{overflow-wrap:anywhere}svg a:hover text,svg a:focus text{font-weight:900}</style>' +
    '<style>body{max-width:810px}.scorebook{overflow-x:auto}.scorebook-board{display:grid;grid-template-columns:minmax(0,414fr) minmax(0,332fr);min-width:680px;align-items:start}.pitch-log-scroll{aspect-ratio:332/403;overflow-y:auto;scrollbar-width:none}</style>' +
    '<h1>' + heading + '</h1><div class="scorebook">' + artwork(layout,true,imageURL) + '</div><ol aria-label="Projects">' + layout.map((ball,i) => '<li><a href="' + links[i] + '">' + ball.name + '</a></li>').join('') + '</ol></html>\n';
  return {
    'README.md':updatedReadme,
    [assetPath]:artwork(layout,false) + '\n',
    'docs/strike-zone.html':page,
    'docs/layout.json':JSON.stringify(layout,null,2) + '\n'
  };
}

function escapeXML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'
  })[character]);
}

export function artwork(layout, interactive, sharedImage) {
  const records = interactive ? layout : layout.slice(0,5);
  const height = Math.max(403, 65 + records.length * 61);
  const marks = layout.map((ball,index) => {
    const x = ball.x.toFixed(2), y = ball.y.toFixed(2), number = index + 1;
    const label = escapeXML(ball.name);
    const mark = `<circle cx="${x}" cy="${y}" r="7.5" fill="#37332d"/><text x="${x}" y="${y}" fill="#fff9ed" font-size="10" font-family="system-ui, sans-serif" font-weight="600" text-anchor="middle" dominant-baseline="central">${number}</text>`;
    return interactive
      ? `<a href="https://github.com/${account}/${encodeURIComponent(ball.name)}" aria-label="Open project ${number}: ${label}"><circle cx="${x}" cy="${y}" r="15" fill="transparent"/>${sharedImage ? '' : mark}</a>`
      : '<g>' + mark + '</g>';
  }).join('\n');
  const rows = records.map((ball,index) => {
    const number = index + 1;
    const y = 57 + index * 61;
    const name = escapeXML(ball.name);
    const period = escapeXML(ball.period?.trim() || 'Period not set');
    const result = results.includes(ball.result) ? resultLabel(ball.result) : 'Result not set';
    const title = `<text x="470" y="${y+19}" font-size="13" font-weight="600"${ball.name.length > 32 ? ' textLength="246" lengthAdjust="spacingAndGlyphs"' : ''}>${name}</text>`;
    const href = 'https://github.com/' + account + '/' + encodeURIComponent(ball.name);
    if (sharedImage && index < 5) return `<g id="project-${number}" class="project-row shared-row"><rect x="420" y="${y}" width="314" height="59" fill="transparent"/><a href="${href}" aria-label="${name}"><rect x="467" y="${y+4}" width="250" height="18" fill="transparent"/></a></g>`;
    const project = interactive ? `<a href="${href}">${title}</a>` : title;
    return `<g id="project-${number}" class="project-row">
<rect x="420" y="${y}" width="314" height="59" fill="#d8e8f8"/>
<path d="M420 ${y+59}h314" stroke="#bdb3a6"/>
<text x="430" y="${y+19}" font-size="13" font-family="monospace">#${String(number).padStart(2,'0')}</text>
${project}
<text x="470" y="${y+36}" font-size="12" font-family="monospace">${period}</text>
<text x="470" y="${y+52}" font-size="12" fill="#792e34">${result}</text>
</g>`;
  }).join('\n');
  if (sharedImage) {
    const extension = layout.length > 5 ? `<rect x="415" y="362" width="330" height="${height-363}" fill="#e8f0f9"/><path d="M414 403v${height-420}" stroke="#9e9385"/>` : '';
    const image = `<image href="${escapeXML(sharedImage)}" width="746" height="403"/>`;
    return `<div class="scorebook-board">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 414 403" width="414" height="403" role="group" aria-label="Strike zone">
${image}
${marks}
</svg>
<div class="pitch-log-scroll" role="region" aria-label="Scrollable pitch log" tabindex="0">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="414 0 332 ${height}" width="332" height="${height}" role="group" aria-label="Project records">
<rect x="414" y=".5" width="331" height="${height-1}" fill="#e8f0f9" stroke="#9e9890"/>
${image}
${extension}
<g font-family="system-ui, sans-serif" fill="#30251d">${rows}</g>
</svg>
</div>
</div>`;
  }
  const canvas = grid.replace('viewBox="0 0 414 403"',`viewBox="0 0 746 ${height}"`)
    .replace('width="414" height="403"',`width="746" height="${height}"`)
    .replace('width="413" height="402"',`width="745" height="${height-1}"`)
    .replace('fill="#e5dfd5"','fill="#eef5fc"')
    .replace('role="img"', interactive ? 'role="group"' : 'role="img"')
    .replace(/aria-label="[^"]+"/,'aria-label="Strike zone and project records"');
  return canvas.replace('</svg>', `${marks}
<rect x="414" y="1" width="331" height="${height-2}" fill="#e8f0f9"/>
<path d="M414 17v${height-34}" stroke="#9e9385"/>
<g font-family="system-ui, sans-serif" fill="#30251d" aria-label="Project records">
<text x="430" y="39" font-family="Georgia, serif" font-weight="600" font-size="19">Pitch log</text>
<path d="M420 49h314" stroke="#75685a"/>
${rows}
</g>
${interactive ? '<style>.project-row:target>rect{fill:#f6e6cb}svg a:hover text,svg a:focus text{text-decoration:underline}</style>' : ''}
</svg>`);
}

export const issueTitle = 'Publish strike zone layout';

export function issueURL(layout) {
  const records = layout.map(({name,x,y,period,result}) => ({name,x,y,period:period ?? '',result:result ?? ''}));
  const body = 'Submit this issue while signed in as ' + account + ' to publish the strike zone. ' +
    'A workflow in this repository renders the layout below, commits it to main, and closes this issue. ' +
    'Issues opened by other accounts are closed without publishing.\n\n' +
    '```json\n' + JSON.stringify(records,null,2) + '\n```\n';
  return 'https://github.com/' + repo + '/issues/new?title=' + encodeURIComponent(issueTitle) + '&body=' + encodeURIComponent(body);
}
