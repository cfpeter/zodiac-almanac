// Build one portable page. All paths resolve relative to this project.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const index = join(root, 'docs', 'index.html');
export const read = path => readFileSync(join(root, 'src', path), 'utf8').replaceAll('\r\n', '\n');
const styles = ['base', 'app', 'connections', 'window', 'space', 'planner'];
const models = ['catalog', 'astronomy', 'geometry', 'birth', 'connections', 'windows', 'planner'];
// The existing UI has shared state. Assemble its parts in initialization order
// inside a private scope. The model layer can also run without a DOM in tests.
const app = [
  'controls', 'visual', 'dashboard', 'reflection', 'insights', 'locations',
  'events', 'places', 'meanings', 'questions', 'wheel', 'natal', 'connections',
  'transitguide', 'finder', 'spread', 'space', 'planner', 'render'
];
const bundle = (dir, files) => files.map(name =>
  '// ' + dir + '/' + name + '.js\n' + read(dir + '/' + name + '.js')
).join('\n');
export const modelSource = () => bundle('model', models);
export const engineSource = () => read('vendor/astronomy.browser.min.js');
const inlineHash = source => "'sha256-" + createHash('sha256').update(source).digest('base64') + "'";

export function render() {
  const css = styles.map(name => read('styles/' + name + '.css')).join('\n')
    .replace(/url\(\.\.\/assets\/([\w-]+\.webp)\)/g, (_, file) =>
      'url(data:image/webp;base64,' + readFileSync(join(root, 'src/assets', file)).toString('base64') + ')');
  const engine = engineSource();
  const js = ['(() => {', 'const A = window.Astronomy;', modelSource(), bundle('app', app), '})();'].join('\n');
  for (const code of [engine, js]) {
    if (/<\/script/i.test(code)) throw new Error('Unexpected script closing tag in source');
    new Script(code); // Fail before writing an invalid bundle.
  }
  const page = read('index.html')
    .replace(/<!-- include (views\/[\w-]+\.html) -->/g, (_, path) => read(path))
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
