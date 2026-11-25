// Pyodide WebAssembly Web Worker for Master Patterns
/* eslint-disable no-restricted-globals */

let pyodide = null;
let initPromise = null;

async function getPyodide() {
  if (pyodide) return pyodide;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    self.postMessage({ type: 'status', status: 'loading', message: 'Loading Python WebAssembly runtime...' });
    
    // Official Pyodide CDN (Python 3.12+ compiled to WASM)
    importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    
    pyodide = await self.loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
    });

    self.postMessage({ type: 'status', status: 'ready', message: 'Python 3.12 (Pyodide WASM) Ready' });
    return pyodide;
  })();

  return initPromise;
}

self.onmessage = async function(e) {
  const data = e.data || {};

  if (data.type === 'init') {
    try {
      await getPyodide();
    } catch (err) {
      self.postMessage({ type: 'status', status: 'error', error: err.message || String(err) });
    }
    return;
  }

  if (data.type === 'run') {
    const { code, id } = data;

    try {
      const py = await getPyodide();
      const startTime = performance.now();

      // Safely set the user code in globals to avoid quote escaping issues
      py.globals.set('__user_code_to_exec__', code);

      // Wrapper script to capture stdout/stderr in an isolated namespace
      await py.runPythonAsync(`
import sys, io, traceback
__stdout_save__ = sys.stdout
__stderr_save__ = sys.stderr
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
__runtime_err__ = None

try:
    # Execute user code in a dedicated clean global scope
    exec(__user_code_to_exec__, {})
except BaseException as e:
    __runtime_err__ = traceback.format_exc()
finally:
    __captured_stdout__ = sys.stdout.getvalue()
    __captured_stderr__ = sys.stderr.getvalue()
    sys.stdout = __stdout_save__
    sys.stderr = __stderr_save__
`);

      const elapsed = Math.round(performance.now() - startTime);
      const err = py.globals.get('__runtime_err__');
      const stdout = py.globals.get('__captured_stdout__') || '';
      const stderr = py.globals.get('__captured_stderr__') || '';

      if (err) {
        // Strip out the wrapper exec frame from traceback for cleaner user-facing output
        const cleanErr = String(err).replace(/^Traceback \(most recent call last\):\n\s*File "<string>", line \d+, in <module>\n/g, '');
        self.postMessage({
          type: 'run_result',
          id,
          success: false,
          error: cleanErr.trim() || String(err),
          output: stdout.trimEnd(),
          elapsed
        });
      } else {
        const fullOutput = stdout + (stderr ? ('\n' + stderr) : '');
        self.postMessage({
          type: 'run_result',
          id,
          success: true,
          output: fullOutput || '(Code ran successfully with no console output)',
          elapsed
        });
      }
    } catch (err) {
      self.postMessage({
        type: 'run_result',
        id,
        success: false,
        error: err.message || String(err)
      });
    }
  }
};
