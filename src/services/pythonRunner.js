// Service to manage the Pyodide WebAssembly Web Worker
// Provides safe execution with timeout protection and status tracking

let worker = null;
let currentStatus = {
  status: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
  message: '',
  error: null
};

const listeners = new Set();
let pendingResolvers = new Map();
let runCounter = 0;

function notifyStatus() {
  listeners.forEach((listener) => {
    try {
      listener(currentStatus);
    } catch (e) {
      console.error('Status listener error:', e);
    }
  });
}

function updateStatus(newStatus) {
  currentStatus = { ...currentStatus, ...newStatus };
  notifyStatus();
}

function setupWorker() {
  if (worker) return worker;

  try {
    worker = new Worker('/pyodideWorker.js');

    worker.onmessage = (e) => {
      const data = e.data || {};

      if (data.type === 'status') {
        updateStatus({
          status: data.status,
          message: data.message || '',
          error: data.error || null
        });
      } else if (data.type === 'run_result') {
        const { id } = data;
        if (pendingResolvers.has(id)) {
          const { resolve, timer } = pendingResolvers.get(id);
          clearTimeout(timer);
          pendingResolvers.delete(id);
          resolve(data);
        }
      }
    };

    worker.onerror = (err) => {
      console.error('Pyodide Worker Error:', err);
      updateStatus({
        status: 'error',
        error: err.message || 'Worker communication error'
      });
    };

    return worker;
  } catch (err) {
    console.error('Failed to create Pyodide Worker:', err);
    updateStatus({
      status: 'error',
      error: 'Web Workers are not supported or blocked in this environment'
    });
    return null;
  }
}

/**
 * Trigger background download/initialization of Pyodide
 */
export function initPythonRunner() {
  if (currentStatus.status === 'ready' || currentStatus.status === 'loading') {
    return;
  }
  const w = setupWorker();
  if (w) {
    w.postMessage({ type: 'init' });
  }
}

/**
 * Get current Pyodide runtime status
 */
export function getPythonStatus() {
  return currentStatus;
}

/**
 * Subscribe to status changes
 */
export function subscribePythonStatus(listener) {
  listeners.add(listener);
  listener(currentStatus);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Execute Python code with an isolated watchdog timer
 */
export function runPythonCode(code, timeoutMs = 3500) {
  return new Promise((resolve) => {
    const w = setupWorker();
    if (!w) {
      resolve({
        success: false,
        error: 'Web Worker initialization failed. Check browser compatibility.'
      });
      return;
    }

    const runId = ++runCounter;

    // Timeout Watchdog to prevent infinite loops (e.g. while True:)
    const timer = setTimeout(() => {
      if (pendingResolvers.has(runId)) {
        pendingResolvers.delete(runId);

        // Terminate frozen worker immediately
        if (worker) {
          try {
            worker.terminate();
          } catch (e) {
            console.error('Error terminating worker:', e);
          }
          worker = null;
        }

        // Restart worker in background so the next run works smoothly
        updateStatus({ status: 'ready', message: 'Worker restarted after timeout' });
        setupWorker();

        resolve({
          success: false,
          error: `Execution timed out (${(timeoutMs / 1000).toFixed(1)}s). Possible infinite loop detected! Check your loop conditions and step increments.`
        });
      }
    }, timeoutMs);

    pendingResolvers.set(runId, { resolve, timer });

    w.postMessage({
      type: 'run',
      id: runId,
      code
    });
  });
}

/**
 * Terminate runner if needed
 */
export function terminatePythonRunner() {
  if (worker) {
    worker.terminate();
    worker = null;
    updateStatus({ status: 'idle', message: '', error: null });
  }
}

export default {
  initPythonRunner,
  getPythonStatus,
  subscribePythonStatus,
  runPythonCode,
  terminatePythonRunner
};
