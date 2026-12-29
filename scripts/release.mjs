// Produce both a publish-only archive and an editable project snapshot.
// Classic ZIP (UTF-8 names, DEFLATE, no ZIP64) is sufficient for this small site.
import { crc32, deflateRawSync } from 'node:zlib';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { index, render, root } from './build.mjs';

function zip(files) {
  const parts = [], directory = [];
  let offset = 0;
  if (files.length >= 65535) throw Error('Too many files for a classic ZIP');
  for (const [path, data] of files) {
    const name = Buffer.from(path);
    const compressed = deflateRawSync(data, { level: 9 });
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(0x800, 6);
    header.writeUInt16LE(8, 8);
    header.writeUInt16LE(33, 12); // use a fixed DOS timestamp for repeatable builds
    header.writeUInt32LE(crc32(data), 14);
    header.writeUInt32LE(compressed.length, 18);
    header.writeUInt32LE(data.length, 22);
    header.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4);
    header.copy(entry, 6, 4);
    entry.writeUInt32LE(offset, 42);
    directory.push(entry, name);
    parts.push(header, name, compressed);
    offset += header.length + name.length + compressed.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, central, end]);
}

function collect(dir) {
  return readdirSync(join(root, dir), {withFileTypes:true}).flatMap(file => {
    const path = dir + '/' + file.name;
    if (file.name.startsWith('.') || file.isSymbolicLink()) return [];
    if (file.isDirectory()) return collect(path);
    return file.isFile() && /\.(html|css|m?js|webp)$/.test(file.name) ? [path] : [];
  });
}

const html = readFileSync(index);
if (html.toString() !== render()) throw Error('Rebuild the site with npm run build.');
const projectFiles = ['README.md', 'package.json', 'docs/index.html',
  ...collect('scripts'), ...collect('src'), ...collect('test')].sort();
const version = JSON.parse(readFileSync(join(root,'package.json'),'utf8')).version;
if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Use a three-number version.');
const output = join(root, 'releases', version);
mkdirSync(output, {recursive:true});
const save = (suffix,data) => writeFileSync(join(output,'Zodiac-Almanac-'+suffix),data);
save('Static.html',html);
save('Site.zip',zip([['index.html', html]]));
save('Project.zip',zip(projectFiles.map(path=>['zodiac-almanac/'+path, readFileSync(join(root,path))])));
console.log('Created standalone HTML, site ZIP and project ZIP in releases/'+version+'/');
