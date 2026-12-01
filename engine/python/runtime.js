// Runs Python for compiler courses whose <body> has data-language="python".
// Pyodide (CPython compiled to WebAssembly) runs in a Web Worker with behave and the
// reference Gherkin parser installed. Nothing leaves the browser. Pyodide and the packages are
// packed into scripts (pyodide/core.js, pyodide/pytest.js, built by tools/python-bundle.mjs) so
// the page also works from disk, where a worker cannot fetch files: the worker answers
// Pyodide's own requests from memory.
//
// It offers the same interface as engine/compiler/runtime.js, so app.js and tools/verify.cjs use
// either one as window.CCompiler. A program is a file bundle (CUI.splitFiles). A run cell's
// options name the project it runs in and the command; a challenge's test program, built by
// engine/python/driver.js, carries its own entry script as __fm__/main.py.
(() => {
  'use strict';

  const here = document.currentScript.src;
  const scripts = {
    core: new URL('pyodide/core.js', here).href,
    pytest: new URL('pyodide/pytest.js', here).href,
    fm: new URL('fm.js', here).href,
  };
  const limits = { setup: 90000, run: 20000 };
  const loaded = new Map();
  let currentWorker;
  let hasPytest = false;
  let queue = Promise.resolve();

  function loadScript(name) {
    if (loaded.has(name)) return loaded.get(name);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = scripts[name];
      script.onload = () => {
        script.remove();
        resolve();
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('The Python files could not be read. Keep the engine folder beside the course.'));
      };
      document.head.append(script);
    }).catch(error => {
      loaded.delete(name);
      throw error;
    });
    loaded.set(name, promise);
    return promise;
  }

  // Everything below this function runs inside the worker. It is turned into source text, so it
  // must not refer to anything outside itself.
  function pythonWorker() {
    const origin = 'https://python.invalid/';
    const packed = new Map();
    const inflated = new Map();
    const decoder = new TextDecoder();
    let pyodide;
    let output = { stdout: '', stderr: '' };

    async function file(name) {
      if (inflated.has(name)) return inflated.get(name);
      const base64 = packed.get(name);
      if (base64 === undefined) return undefined;
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      const result = new Uint8Array(await new Response(stream).arrayBuffer());
      inflated.set(name, result);
      packed.delete(name);
      return result;
    }

    // Pyodide fetches its wasm, its standard library and each wheel. They are all in memory.
    const realFetch = self.fetch.bind(self);
    self.fetch = async (input, init) => {
      const url = String(input instanceof Request ? input.url : input);
      if (!url.startsWith(origin)) return realFetch(input, init);
      const name = decodeURIComponent(url.slice(origin.length).split(/[?#]/)[0]);
      const bytes = await file(name);
      if (!bytes) return new Response('', { status: 404, statusText: 'Not in the bundle' });
      return new Response(bytes, { headers: { 'Content-Type': name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' } });
    };

    // A page opened from disk cannot start a module worker, so this is a classic worker and
    // Pyodide's two scripts are loaded with importScripts. Its main module is an ES module, so
    // its two module-only constructs are rewritten first. Pyodide refuses to start in what it
    // takes for a classic worker (one where importScripts works), so the global is hidden and
    // only this function keeps it.
    const importScripts = self.importScripts.bind(self);
    self.importScripts = undefined;
    async function script(name, rewrite = text => text) {
      const text = rewrite(decoder.decode(await file(name)));
      const url = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
      try {
        importScripts(url);
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    function add(files) {
      for (const [name, base64] of Object.entries(files)) if (!inflated.has(name)) packed.set(name, base64);
    }

    async function setup({ files, wheels, fm }) {
      add(files);
      await script('pyodide.js');
      await script('pyodide.asm.mjs', text => {
        const exported = 'export default _createPyodideModule';
        if (!text.includes(exported)) throw new Error('This Pyodide build is not the one engine/python/runtime.js expects.');
        return text.replaceAll('import.meta.url', JSON.stringify(`${origin}pyodide.asm.mjs`)).replace(exported, 'self._createPyodideModule = _createPyodideModule;');
      });
      const createPyodideModule = self._createPyodideModule;
      const lockFileContents = JSON.parse(decoder.decode(await file('pyodide-lock.json')));
      pyodide = await self.loadPyodide({
        indexURL: origin,
        packageBaseUrl: origin,
        stdLibURL: `${origin}python_stdlib.zip`,
        lockFileContents,
        createPyodideModule,
        stdout: () => {},
        stderr: () => {},
      });
      await pyodide.loadPackage(wheels.map(name => origin + name), { messageCallback: () => {}, errorCallback: () => {} });
      const encoder = new TextEncoder();
      pyodide.setStdout({ write: buffer => { output.stdout += decoder.decode(buffer, { stream: true }); return buffer.length; } });
      pyodide.setStderr({ write: buffer => { output.stderr += decoder.decode(buffer, { stream: true }); return buffer.length; } });
      pyodide.FS.mkdirTree('/home/pyodide/work');
      pyodide.FS.mkdirTree('/home/pyodide/lib');
      pyodide.FS.writeFile('/home/pyodide/lib/fm.py', encoder.encode(fm));
      pyodide.runPython(`
import os, sys
sys.path.insert(0, '/home/pyodide/lib')
os.chdir('/home/pyodide/work')
import fm

def _fm_run(source):
    namespace = {'__name__': '__fm__'}
    exec(compile(source, '<fm>', 'exec'), namespace)
    return namespace.get('result')
`);
    }

    async function addPackages({ files, wheels }) {
      add(files);
      await pyodide.loadPackage(wheels.map(name => origin + name), { messageCallback: () => {}, errorCallback: () => {} });
    }

    async function execute({ files, entry }) {
      const FS = pyodide.FS;
      pyodide.runPython(`
import os, shutil
os.chdir('/home/pyodide')
shutil.rmtree('/home/pyodide/work', ignore_errors=True)
os.makedirs('/home/pyodide/work')
os.chdir('/home/pyodide/work')
`);
      for (const [name, text] of Object.entries(files)) {
        const target = `/home/pyodide/work/${name}`;
        FS.mkdirTree(target.slice(0, target.lastIndexOf('/')));
        FS.writeFile(target, text.endsWith('\n') || text === '' ? text : `${text}\n`);
      }
      output = { stdout: '', stderr: '' };
      const run = pyodide.globals.get('_fm_run');
      let value;
      try {
        // callPromising lets behave's async steps run (it needs WebAssembly stack switching).
        value = typeof run.callPromising === 'function' && typeof WebAssembly.Suspending === 'function'
          ? await run.callPromising(entry)
          : run(entry);
      } catch (error) {
        output.stderr += String(error.message || error);
        value = undefined;
      } finally {
        run.destroy?.();
      }
      let code = 1;
      let stage = 'run';
      if (value && typeof value.toJs === 'function') {
        [code, stage] = value.toJs();
        value.destroy?.();
      } else if (Array.isArray(value)) {
        [code, stage] = value;
      }
      return { stdout: output.stdout, stderr: output.stderr, exitCode: Number(code) || 0, stage: stage || 'run' };
    }

    self.onmessage = async ({ data }) => {
      try {
        if (data.type === 'setup') {
          await setup(data);
          self.postMessage({ type: 'ready' });
        } else if (data.type === 'packages') {
          await addPackages(data);
          self.postMessage({ type: 'ready' });
        } else if (data.type === 'execute') {
          self.postMessage({ type: 'result', result: await execute(data) });
        }
      } catch (error) {
        self.postMessage({ type: 'error', message: String(error?.message || error) });
      }
    };
  }

  function talk(worker, message, limit, label) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        stopWorker(worker);
        reject(Object.assign(new Error(label), { timeout: true }));
      }, limit);
      worker.onmessage = ({ data }) => {
        clearTimeout(timer);
        if (data.type === 'error') reject(new Error(data.message));
        else resolve(data);
      };
      worker.onerror = event => {
        clearTimeout(timer);
        stopWorker(worker);
        reject(new Error(event.message || 'The Python worker stopped unexpectedly.'));
      };
      worker.postMessage(message);
    });
  }

  async function getWorker() {
    if (currentWorker) return currentWorker;
    if (!globalThis.Worker || !globalThis.WebAssembly || !globalThis.DecompressionStream) {
      throw new Error('Python here needs a browser with WebAssembly, module workers and gzip decompression.');
    }
    await Promise.all([loadScript('core'), loadScript('fm')]);
    const url = URL.createObjectURL(new Blob([`(${pythonWorker.toString()})();`], { type: 'text/javascript' }));
    let worker;
    try {
      worker = new Worker(url);
    } finally {
      URL.revokeObjectURL(url);
    }
    const wheels = globalThis.C_PYTHON_WHEELS.core;
    const files = globalThis.C_PYTHON_FILES;
    const core = Object.fromEntries(Object.entries(files).filter(([name]) => !globalThis.C_PYTHON_WHEELS.pytest?.includes(name)));
    try {
      await talk(worker, { type: 'setup', files: core, wheels, fm: globalThis.C_PYTHON_FM }, limits.setup, 'Starting Python took too long.');
    } catch (error) {
      worker.terminate();
      throw error;
    }
    hasPytest = false;
    currentWorker = worker;
    return worker;
  }

  function stopWorker(worker) {
    worker.terminate();
    if (currentWorker === worker) currentWorker = undefined;
  }

  async function ensurePytest(worker) {
    if (hasPytest) return;
    await loadScript('pytest');
    const names = globalThis.C_PYTHON_WHEELS.pytest;
    const files = Object.fromEntries(names.map(name => [name, globalThis.C_PYTHON_FILES[name]]));
    await talk(worker, { type: 'packages', files, wheels: names }, limits.setup, 'Loading pytest took too long.');
    hasPytest = true;
  }

  // The files a run cell starts from: the course's project (window.C_PYTHON_PROJECTS), then the cell's own.
  function projectFiles(name) {
    if (name === false || name === 'none') return {};
    const projects = globalThis.C_PYTHON_PROJECTS || {};
    const project = projects[name || 'default'];
    if (!project && name) throw new Error(`This course has no Python project called ${name}.`);
    return { ...(project?.files || {}) };
  }

  // The entry script for a run cell or question: which command, on what.
  function cellEntry(cell, ownFiles) {
    const first = ownFiles[0]?.name;
    const options = {
      command: cell.command || 'behave',
      args: cell.args || [],
      path: cell.path || (cell.command && cell.command !== 'behave' ? first : undefined),
      format: cell.format || 'plain',
    };
    return `import fm, json\nresult = fm.main(json.loads(${JSON.stringify(JSON.stringify(options))}))\n`;
  }

  async function execute(program, options = {}) {
    if (new TextEncoder().encode(program).length > 256 * 1024) {
      return { stdout: '', stderr: 'The editor accepts up to 256 KB of files.', exitCode: 1, stage: 'compile' };
    }
    const cell = options.cell || {};
    const own = window.CUI.splitFiles(program, cell.name || cell.file || (window.CTestDriver?.info.cellName ?? 'features/example.feature'));
    let files;
    let entry;
    const tests = own.find(item => item.name === '__fm__/main.py');
    if (tests) {
      files = Object.fromEntries(own.filter(item => item !== tests).map(item => [item.name, item.text]));
      entry = tests.text;
    } else {
      files = { ...projectFiles(cell.project), ...Object.fromEntries(own.map(item => [item.name, item.text])) };
      entry = cellEntry(cell, own);
    }
    const needsPytest = /\bpytest\b/.test(entry) || Object.values(files).some(text => /^\s*(?:import|from)\s+pytest/m.test(text));
    const worker = await getWorker();
    if (needsPytest) await ensurePytest(worker);
    try {
      const { result } = await talk(worker, { type: 'execute', files, entry }, limits.run, 'timeout');
      return result;
    } catch (error) {
      if (error.timeout) return { stdout: '', stderr: `Stopped: the run went past the time limit of ${limits.run / 1000} seconds.`, exitCode: 124, stage: 'run' };
      throw error;
    }
  }

  globalThis.CCompiler = Object.freeze({
    run(program, options) {
      const result = queue.then(() => execute(program, options));
      queue = result.catch(() => {});
      return result;
    },
    // Starts Python without running anything, so the first Run responds quickly.
    warm() {
      queue = queue.then(() => getWorker()).catch(() => {});
    },
  });
})();
