// Build one portable page. All paths resolve relative to this project.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const index = join(root, 'docs', 'index.html');
export const read = path => readFileSync(join(root, 'src', path), 'utf8').replaceAll('\r\n', '\n');
const styles = ['base', 'app', 'connections', 'window', 'space', 'planner', 'compatibility', 'brief'];

const models = ['catalog', 'video-notes', 'astronomy', 'geometry', 'birth', 'connections', 'windows', 'planner', 'life', 'outlook', 'horizon'];
const app = [
  'controls', 'visual', 'dashboard', 'reflection', 'insights', 'locations',
  'events', 'meanings', 'questions', 'wheel', 'natal', 'connections',
  'transitguide', 'finder', 'spread', 'space', 'planner', 'brief', 'render'
];

const bundle = (dir, files) => files.map(name =>
  '// ' + dir + '/' + name + '.js\n' + read(dir + '/' + name + '.js')
).join('\n');
export const modelSource = () => bundle('model', models);
export const engineSource = () => read('vendor/astronomy.browser.min.js');
const inlineHash = source => "'sha256-" + createHash('sha256').update(source).digest('base64') + "'";

export function render() {
  const embed = css => css
    .replace(/url\(\.\.\/assets\/([\w-]+\.(png|webp))\)/g, (_, file, type) =>
      'url(data:image/' + type + ';base64,' + readFileSync(join(root, 'src/assets', file)).toString('base64') + ')');
  const css = embed(read('styles/executive.css'));
  const classic = embed(styles.map(name => read('styles/' + name + '.css')).join('\n'));
  const engine = engineSource();
  const js = ['(() => {', 'const A = window.Astronomy;', modelSource(), read('app/places.js'), read('app/zone-search.js'), read('app/sky-panel.js'), read('app/placement-cards.js'),
    'function initClassic(){', bundle('app', app),
    'return {open(s,planner){if(planner)mode=5;else if(mode===5)mode=3;if(+sign.value!==s){sign.value=s;expanded=-1;filter=-1} tick();render()},sign:()=>+sign.value}}',
    read('app/life.js'), read('app/executive.js'), '})();'].join('\n');
  for (const code of [engine, js]) {
    if (/<\/script/i.test(code)) throw new Error('Unexpected script closing tag in source');
    new Script(code); // Fail before writing an invalid bundle.
  }
  const page = read('index.html').replace('<!-- FULL -->', () => read('views/full.html'))
    .replace('/* CLASSIC */', () => classic)
    .replace(/<!-- include (views\/[\w-]+\.html) -->/g, (_, path) => read(path))
    .replace('/* ZONE SEARCH */', () => read('styles/zone-search.css'))
    .replace('/* STYLES */', () => css)
    .replace('/* ENGINE */', () => engine)
    .replace('/* APPLICATION */', () => js);
  const scripts = Array.from(page.matchAll(/<script>([\s\S]*?)<\/script>/g), m => inlineHash(m[1]));
  if (scripts.length !== 2 || page.includes('<!-- include ') || css.includes('../assets/')) {
    throw new Error('Check the page template and local assets.');
  }
  return page.replace("script-src 'unsafe-inline'", 'script-src ' + scripts.join(' '));
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const html = render();
  mkdirSync(join(root, 'docs'), { recursive: true });
  writeFileSync(index, html);
  console.log('Built docs/index.html');
}
