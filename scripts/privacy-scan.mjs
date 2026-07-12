import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const forbidden = [
  'Golf, Illinois',
  '100 Mile House Wranglers',
  'Jasmine Miranda-Avalos',
  'Essence Harrison',
  'Lindsey Colligan',
  'Calle Playa La Macha',
  'URI_HQ_Master_Knowledge_Base_Cam_Bowman',
];
async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(async entry => entry.isDirectory() ? files(path.join(dir, entry.name)) : [path.join(dir, entry.name)]))).flat();
}
const hits = [];
for (const file of await files(root)) {
  if (!/\.(js|css|html|json|txt|map)$/.test(file)) continue;
  const text = await readFile(file, 'utf8');
  for (const value of forbidden) if (text.includes(value)) hits.push(`${value} in ${path.relative(root, file)}`);
}
if (hits.length) {
  console.error('Private-content release scan failed:\n' + hits.join('\n'));
  process.exit(1);
}
console.log(`Privacy scan passed: ${forbidden.length} private markers absent from compiled output.`);
