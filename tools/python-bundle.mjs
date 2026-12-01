#!/usr/bin/env node
// Builds engine/python/pyodide/core.js and pytest.js: Pyodide and the Python packages that
// Python compiler courses run, packed into scripts so a page can load them from disk (file://)
// as well as over HTTP. engine/compiler/ does the same with the C toolchain.
//
//   node tools/python-bundle.mjs        everything
//   node tools/python-bundle.mjs --fm   only engine/python/fm.js, after editing engine/python/fm.py
//
// Every file is downloaded from a pinned address and checked against its digest before it is
// used. Downloads are cached in $TMPDIR/fm-python-bundle. Each file is gzipped and base64
// encoded; engine/python/runtime.js decodes it in the worker. To change a version, change the
// address and the digest here, run this, and run `npm run check` on every Python course.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'engine', 'python', 'pyodide');
const cache = path.join(os.tmpdir(), 'fm-python-bundle');

// engine/python/fm.py, as a script: a worker cannot read files from disk.
export function fmScript(source = fs.readFileSync(path.join(root, 'engine', 'python', 'fm.py'), 'utf8')) {
  return `// Generated from fm.py by tools/python-bundle.mjs --fm. Do not edit.\nglobalThis.C_PYTHON_FM = ${JSON.stringify(source)};\n`;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  fs.writeFileSync(path.join(root, 'engine', 'python', 'fm.js'), fmScript());
  console.log('engine/python/fm.js written from fm.py');
  if (process.argv.includes('--fm')) process.exit(0);
}

const pyodide = {
  version: '314.0.8',
  tarball: 'https://registry.npmjs.org/pyodide/-/pyodide-314.0.8.tgz',
  sha512: '74Wq1kXOC+CCEzAfxuRAO701nAcCMLjf8NrwvWpu8S41dVMXwXmLQ05dYB+F4e46AdnGo0oq7YHSVUpHsoarLQ==',
  // The files of the npm package a worker needs. The rest (Node support, types, maps) is not published.
  files: ['pyodide.js', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'],
};

const pypi = 'https://files.pythonhosted.org/packages/';
const cdn = `https://cdn.jsdelivr.net/pyodide/v${pyodide.version}/full/`;

// [file name, address, sha256]. Installed in this order, with no dependency resolution.
const core = [
  ['six-1.17.0-py2.py3-none-any.whl', `${pypi}b7/ce/149a00dd41f10bc29e5921b496af8b574d8413afcd5e30dfa0ed46c2cc5e/six-1.17.0-py2.py3-none-any.whl`, '4721f391ed90541fddacab5acf947aa0d3dc7d27b2e1e8eda2be8970586c3274'],
  ['typing_extensions-4.16.0-py3-none-any.whl', `${pypi}49/d3/b8441a820a491ddfc024b0b0cf0393375b75ea13866d9c66727e54c2fc80/typing_extensions-4.16.0-py3-none-any.whl`, '481caa481374e813c1b176ada14e97f1f67a4539ce9cfeb3f350d78d6370c2e8'],
  ['parse-1.22.4-py2.py3-none-any.whl', `${pypi}8f/5f/fbe039e06108eefad9e6b1f7d915a9c73ca0451700c7d48ce05eaa3a2833/parse-1.22.4-py2.py3-none-any.whl`, 'ae430a4477316eed4a9710f642b2db968ec89d5d82e6b0908b8169673b476847'],
  ['parse_type-0.6.6-py2.py3-none-any.whl', `${pypi}85/8d/eef3d8cdccc32abdd91b1286884c99b8c3a6d3b135affcc2a7a0f383bb32/parse_type-0.6.6-py2.py3-none-any.whl`, '3ca79bbe71e170dfccc8ec6c341edfd1c2a0fc1e5cfd18330f93af938de2348c'],
  ['colorama-0.4.6-py2.py3-none-any.whl', `${pypi}d1/d6/3965ed04c63042e047cb6a3e6ed1a63a35087b6a609aa3a15ed8ac56c221/colorama-0.4.6-py2.py3-none-any.whl`, '4f1d9991f5acc0ca119f9d443620b77f9d6b33703e51011c16baf57afb285fc6'],
  ['cucumber_tag_expressions-11.2.0-py3-none-any.whl', `${pypi}69/17/5205be62917140bde1dc3a8327059d6fc5640f47f29473c504b4017e9a64/cucumber_tag_expressions-11.2.0-py3-none-any.whl`, '5760708e55981dab6a8ce5c8c6be074077aba0b9585ebd20775a0225bd472cb6'],
  ['cucumber_expressions-20.2.0-py3-none-any.whl', `${pypi}68/e6/2b0f3365c7754a04d12c2a590d4f50b60bb1072572cfab66527413fff67a/cucumber_expressions-20.2.0-py3-none-any.whl`, '60c965213c4659a36e12fce79a2ba11611d332912c1d6bdd34ed89cac804c905'],
  ['gherkin_official-43.0.0-py3-none-any.whl', `${pypi}e4/c6/663271fd9bd4c28483e99546c9ea6fa107339383c36c30106bc205901767/gherkin_official-43.0.0-py3-none-any.whl`, 'ec0e20c765c062cc457408a930ef376ccbbddd813f40e2bfedf3c72e481f96b2'],
  ['behave-1.3.3-py2.py3-none-any.whl', `${pypi}63/71/06f74ffed6d74525c5cd6677c97bd2df0b7649e47a249cf6a0c2038083b2/behave-1.3.3-py2.py3-none-any.whl`, '89bdb62af8fb9f147ce245736a5de69f025e5edfb66f1fbe16c5007493f842c0'],
];

// Loaded only when a run needs pytest.
const pytest = [
  ['iniconfig-2.3.0-py3-none-any.whl', `${pypi}cb/b1/3846dd7f199d53cb17f49cba7e651e9ce294d8497c8c150530ed11865bb8/iniconfig-2.3.0-py3-none-any.whl`, 'f631c04d2c48c52b84d0d0549c99ff3859c98df65b3101406327ecc7d53fbf12'],
  ['packaging-26.1-py3-none-any.whl', `${pypi}7a/c2/920ef838e2f0028c8262f16101ec09ebd5969864e5a64c4c05fad0617c56/packaging-26.1-py3-none-any.whl`, '5d9c0669c6285e491e0ced2eee587eaf67b670d94a19e94e3984a481aba6802f'],
  ['pluggy-1.6.0-py3-none-any.whl', `${pypi}54/20/4d324d65cc6d9205fabedc306948156824eb9f0ee1633355a8f7ec5c66bf/pluggy-1.6.0-py3-none-any.whl`, 'e920276dd6813095e9377c0bc5566d94c932c33b27a3e3945d8389c374dd4746'],
  ['pygments-2.20.0-py3-none-any.whl', `${pypi}f4/7e/a72dd26f3b0f4f2bf1dd8923c85f7ceb43172af56d63c7383eb62b332364/pygments-2.20.0-py3-none-any.whl`, '81a9e26dd42fd28a23a2d169d86d7ac03b46e2f8b59ed4698fb4785f946d0176'],
  ['pytest-9.0.2-py3-none-any.whl', `${pypi}3b/ab/b3226f0bd7cdcf710fbede2b3548584366da3b19b5021e74f5bde2a8fa3f/pytest-9.0.2-py3-none-any.whl`, '711ffd45bf766d5264d487b917733b453d917afd2b0ad65223959f59089f875b'],
  ['markupsafe-3.0.3-cp314-cp314-pyemscripten_2026_0_wasm32.whl', `${cdn}markupsafe-3.0.3-cp314-cp314-pyemscripten_2026_0_wasm32.whl`, 'b44c364dc0d19e4210ce68ab77833c2b5d608f78fe6966263add4fc1fa667d97'],
  ['mako-1.4.3-py3-none-any.whl', `${pypi}6d/a0/053d6af3e8f871e0073b4a36732d9e65be77a72e5434c31b94f6af78a6bb/mako-1.4.3-py3-none-any.whl`, '723296007c870bfd6b3f0c3230dba7198096e5269297ebf5e4eff9e7ffa39d4f'],
  ['pytest_bdd-9.0.1-py3-none-any.whl', `${pypi}c5/21/325481927d82a905707c87f84ffe6a6cf007c8c43853e5359b6b657b4f12/pytest_bdd-9.0.1-py3-none-any.whl`, '54e84b8d497ac87af76cfbc1a285584d34eeb762072f81793c9ed7ef0993883d'],
];

async function download(url, file) {
  if (fs.existsSync(file)) return fs.readFileSync(file);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, bytes);
  return bytes;
}

function digest(bytes, algorithm, encoding) {
  return crypto.createHash(algorithm).update(bytes).digest(encoding);
}

async function wheels(list) {
  const files = {};
  for (const [name, url, sha256] of list) {
    const bytes = await download(url, path.join(cache, 'wheels', name));
    if (digest(bytes, 'sha256', 'hex') !== sha256) throw new Error(`${name}: sha256 does not match the pinned digest`);
    files[name] = bytes;
  }
  return files;
}

function write(name, comment, files, order) {
  const lines = Object.entries(files).map(([file, bytes]) => {
    const packed = zlib.gzipSync(bytes, { level: 9 }).toString('base64');
    return `  ${JSON.stringify(file)}: "${packed}",`;
  });
  const text = `// Generated by tools/python-bundle.mjs. Do not edit. See THIRD-PARTY.md.
// ${comment}
// Each value is a gzipped file in base64; engine/python/runtime.js decodes them in its worker.
globalThis.C_PYTHON_FILES = Object.assign(globalThis.C_PYTHON_FILES || {}, {
${lines.join('\n')}
});
${order ? `globalThis.C_PYTHON_WHEELS = Object.assign(globalThis.C_PYTHON_WHEELS || {}, { ${JSON.stringify(name)}: ${JSON.stringify(order)} });\n` : ''}`;
  fs.writeFileSync(path.join(out, `${name}.js`), text);
  return text.length;
}

if (!isMain) {
  // Imported for fmScript only.
} else {
const tarball = await download(pyodide.tarball, path.join(cache, `pyodide-${pyodide.version}.tgz`));
if (`sha512-${digest(tarball, 'sha512', 'base64')}` !== `sha512-${pyodide.sha512}`) throw new Error('the Pyodide tarball does not match the pinned digest');
const unpacked = path.join(cache, `pyodide-${pyodide.version}`);
if (!fs.existsSync(path.join(unpacked, 'package'))) {
  fs.mkdirSync(unpacked, { recursive: true });
  execFileSync('tar', ['-xzf', path.join(cache, `pyodide-${pyodide.version}.tgz`), '-C', unpacked]);
}
const runtimeFiles = Object.fromEntries(pyodide.files.map(file => [file, fs.readFileSync(path.join(unpacked, 'package', file))]));

fs.mkdirSync(out, { recursive: true });
const coreWheels = await wheels(core);
const pytestWheels = await wheels(pytest);
const coreSize = write('core', `Pyodide ${pyodide.version}, behave 1.3.3, gherkin-official 43.0.0 and their dependencies.`,
  { ...runtimeFiles, ...coreWheels }, core.map(([name]) => name));
const pytestSize = write('pytest', 'pytest 9.0.2 and pytest-bdd 9.0.1, with their dependencies. Loaded only when a run needs them.',
  pytestWheels, pytest.map(([name]) => name));
console.log(`engine/python/pyodide/core.js   ${(coreSize / 1e6).toFixed(1)} MB`);
console.log(`engine/python/pyodide/pytest.js ${(pytestSize / 1e6).toFixed(1)} MB`);
}
