import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, mkdirSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const spec = JSON.parse(readFileSync('studio/upstream.json', 'utf8'));
const cache = resolve('.cache');
mkdirSync(cache, {recursive:true});
const archive = resolve(cache, 'studio.tar');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
if (!existsSync(archive)) execFileSync('python3', ['scripts/prepare-studio-archive.py'], {stdio:'inherit',timeout:600_000});
if (hash(readFileSync(archive)) !== spec.archiveSha256) throw new Error('Studio source archive integrity mismatch');
const source = resolve(cache, 'studio-source');
mkdirSync(source, {recursive:true});
execFileSync('tar', ['-xf', archive, '-C', source]);
const studio = resolve(source, 'rhwp-studio');
const packagePath = resolve(studio, 'package.json');
const lockPath = resolve(studio, 'package-lock.json');
// Upstream commits referencing an AJV vendor directory absent from the public
// source tree are rewritten in the extracted build copy to the verified npm
// release while preserving the locked fast-uri override. The upstream source
// archive itself stays byte-for-byte pinned.
const pkg = JSON.parse(readFileSync(packagePath));
const lock = JSON.parse(readFileSync(lockPath));
const vendor = 'file:../vendor/npm/ajv';
if (pkg.devDependencies?.ajv === vendor) {
  const node = lock.packages['node_modules/ajv'];
  if (lock.packages[''].devDependencies?.ajv !== vendor ||
      pkg.overrides?.['ajv@^8.0.0'] !== '$ajv' || node?.resolved !== vendor ||
      node.version !== '8.20.0' || node.dependencies?.['fast-uri'] !== '4.2.2' ||
      lock.packages['node_modules/fast-uri']?.version !== '4.2.2') {
    throw new Error(`Unrecognized Studio ${spec.version} AJV dependency lock`);
  }
  pkg.devDependencies.ajv = node.version;
  pkg.overrides['ajv@^8.0.0'] = {'.':'$ajv','fast-uri':'4.2.2'};
  lock.packages[''].devDependencies.ajv = node.version;
  node.resolved = 'https://registry.npmjs.org/ajv/-/ajv-8.20.0.tgz';
  node.integrity = 'sha512-Thbli+OlOj+iMPYFBVBfJ3OmCAnaSyNn4M1vz9T6Gka5Jt9ba/HIR56joy65tY6kx/FCF5VXNB819Y7/GUrBGA==';
  node.dependencies['fast-uri'] = '^3.0.1';
  writeFileSync(packagePath, JSON.stringify(pkg, null, 2)+'\n');
  writeFileSync(lockPath, JSON.stringify(lock, null, 2)+'\n');
}
const lockHash = hash(readFileSync(lockPath));
const stamp = resolve(studio, 'node_modules/.rhwp-slack-lock');
if (!existsSync(stamp) || readFileSync(stamp,'utf8') !== lockHash) {
  execFileSync('npm', ['ci', '--prefix', studio, '--ignore-scripts', '--no-audit', '--no-fund'], {stdio:'inherit'});
  writeFileSync(stamp, lockHash);
}
// Only static editor resources; omit sample documents and offline service workers.
const publicDir = resolve(cache, 'studio-public');
rmSync(publicDir, {recursive:true,force:true});
mkdirSync(publicDir, {recursive:true});
// Bound individual immutable HTTP-cache entries for private browser contexts.
const engine = readFileSync(resolve('node_modules/@rhwp/core/rhwp_bg.wasm'));
const engineDir = resolve(publicDir, 'engine');
mkdirSync(engineDir);
const chunkBytes = 4 * 1024 * 1024;
const parts = [];
for (let offset = 0; offset < engine.length; offset += chunkBytes) {
  const name = 'part-' + parts.length + '.wasm';
  writeFileSync(resolve(engineDir, name), engine.subarray(offset, offset + chunkBytes));
  parts.push(name);
}
writeFileSync(resolve(cache, 'studio-wasm-parts.json'), JSON.stringify(parts));
for (const name of ['fonts','icons','images','favicon.ico','theme-init.js','locale-init.js']) {
  cpSync(resolve(studio, 'public', name), resolve(publicDir, name), {recursive:true, dereference:true});
}
cpSync(resolve(source,'LICENSE'), resolve(publicDir,'LICENSE'));
cpSync(resolve(source,'THIRD_PARTY_LICENSES.md'), resolve(publicDir,'THIRD_PARTY_LICENSES.md'));
console.log(`Prepared verified Studio ${spec.version} (${spec.commit})`);
