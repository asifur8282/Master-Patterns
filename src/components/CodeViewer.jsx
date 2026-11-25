import React, { useState, useEffect, useRef } from 'react';
import { generateCode } from '../data/codeGenerators';
import sound from '../services/sound';
import { initPythonRunner, runPythonCode, subscribePythonStatus } from '../services/pythonRunner';
import { 
  Code2, 
  Copy, 
  Check, 
  Info, 
  Download, 
  Play, 
  RotateCcw, 
  Terminal, 
  AlertCircle, 
  Sparkles,
  Loader2,
  Trash2
} from 'lucide-react';

export function CodeViewer({ patternId, rows, spacePadding, symbol }) {
  const [lang, setLang] = useState('c');
  const [activeLineNumber, setActiveLineNumber] = useState(3);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  // Playground Sandbox State
  const [isPlaygroundMode, setIsPlaygroundMode] = useState(false);
  const [playgroundLang, setPlaygroundLang] = useState('js'); // 'js' | 'python'
  const [userCode, setUserCode] = useState('');
  const [executionOutput, setExecutionOutput] = useState(null);
  const [executionError, setExecutionError] = useState(null);
  const [executionTime, setExecutionTime] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [pythonStatus, setPythonStatus] = useState({ status: 'idle', message: '', error: null });

  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);

  const languages = [
    { id: 'c', label: 'C' },
    { id: 'cpp', label: 'C++' },
    { id: 'java', label: 'Java' },
    { id: 'python', label: 'Python' },
    { id: 'js', label: 'JavaScript' }
  ];

  const codeData = generateCode(patternId, rows, spacePadding, symbol, lang);
  
  const defaultJsCode = generateCode(patternId, rows, spacePadding, symbol, 'js')
    .map((l) => l.code)
    .join('\n');

  const defaultPyCode = generateCode(patternId, rows, spacePadding, symbol, 'python')
    .map((l) => l.code)
    .join('\n');

  // Subscribe to Pyodide WASM status updates
  useEffect(() => {
    const unsubscribe = subscribePythonStatus(setPythonStatus);
    return () => {
      unsubscribe();
      sound.stopLoop('playground-run');
    };
  }, []);

  // Reset active line when language or pattern changes
  useEffect(() => {
    const defaultLine = Math.min(3, codeData.length);
    setActiveLineNumber(defaultLine);
  }, [lang, patternId, rows, symbol, codeData.length]);

  // Sync initial playground code whenever pattern/rows change
  useEffect(() => {
    if (playgroundLang === 'python') {
      setUserCode(defaultPyCode);
    } else {
      setUserCode(defaultJsCode);
    }
    setExecutionOutput(null);
    setExecutionError(null);
    setExecutionTime(null);
  }, [patternId, rows, spacePadding, symbol, playgroundLang, defaultJsCode, defaultPyCode]);

  const activeLineObj = codeData.find((l) => l.lineNumber === activeLineNumber) || codeData[0];

  // Helper for smart filename resolution
  const getDownloadFileName = () => {
    const cleanId = patternId.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const effectiveLang = isPlaygroundMode ? playgroundLang : lang;

    switch (effectiveLang) {
      case 'c':
        return `pattern_${cleanId}.c`;
      case 'cpp':
        return `pattern_${cleanId}.cpp`;
      case 'java': {
        const rawCode = isPlaygroundMode ? userCode : codeData.map((l) => l.code).join('\n');
        const classMatch = rawCode.match(/public\s+class\s+([A-Za-z0-9_]+)/);
        return classMatch ? `${classMatch[1]}.java` : `Pattern_${cleanId}.java`;
      }
      case 'python':
        return `pattern_${cleanId}.py`;
      case 'js':
        return `pattern_${cleanId}.js`;
      default:
        return `pattern_${cleanId}.txt`;
    }
  };

  const handleCopyCode = () => {
    sound.copy();
    const rawCode = isPlaygroundMode
      ? userCode
      : codeData.map((l) => l.code).join('\n');
    navigator.clipboard.writeText(rawCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    sound.press();
    const rawCode = isPlaygroundMode
      ? userCode
      : codeData.map((l) => l.code).join('\n');
    const fileName = getDownloadFileName();
    const blob = new Blob([rawCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    sound.success();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const handleTogglePlayground = () => {
    const nextState = !isPlaygroundMode;
    sound.toggle(nextState);
    if (!isPlaygroundMode) {
      setIsPlaygroundMode(true);
      // Auto-select playground language based on current explain tab
      if (lang === 'python') {
        setPlaygroundLang('python');
        setUserCode(defaultPyCode);
        initPythonRunner();
      } else {
        setPlaygroundLang('js');
        setUserCode(defaultJsCode);
      }
    } else {
      setIsPlaygroundMode(false);
    }
  };

  const handleSwitchPlaygroundLang = (targetLang) => {
    if (targetLang === playgroundLang) return;
    sound.select();
    setPlaygroundLang(targetLang);
    setUserCode(targetLang === 'python' ? defaultPyCode : defaultJsCode);
    setExecutionOutput(null);
    setExecutionError(null);
    setExecutionTime(null);

    if (targetLang === 'python') {
      initPythonRunner();
    }
  };

  const handleResetCode = () => {
    sound.press();
    setUserCode(playgroundLang === 'python' ? defaultPyCode : defaultJsCode);
    setExecutionOutput(null);
    setExecutionError(null);
    setExecutionTime(null);
  };

  // Run JavaScript code in isolated Web Worker with 1.5s Watchdog
  const runJsCode = () => {
    setIsRunning(true);
    setExecutionError(null);
    setExecutionOutput(null);
    sound.startLoop('playground-run', 'processing');

    const workerScript = `
      self.onmessage = function(e) {
        var code = e.data.code;
        var logs = [];
        var console = {
          log: function() {
            var args = Array.prototype.slice.call(arguments);
            logs.push(args.map(function(a) {
              if (typeof a === 'object' && a !== null) {
                try { return JSON.stringify(a); } catch(e) { return String(a); }
              }
              return String(a);
            }).join(' '));
          },
          error: function() {
            var args = Array.prototype.slice.call(arguments);
            logs.push('[Error] ' + args.join(' '));
          },
          warn: function() {
            var args = Array.prototype.slice.call(arguments);
            logs.push('[Warn] ' + args.join(' '));
          }
        };

        try {
          var startTime = Date.now();
          var runFn = new Function('console', code);
          runFn(console);
          var elapsed = Date.now() - startTime;
          self.postMessage({ success: true, logs: logs, elapsed: elapsed });
        } catch (err) {
          self.postMessage({ success: false, error: err.message || String(err) });
        }
      };
    `;

    let worker = null;
    let timer = null;

    try {
      const blob = new Blob([workerScript], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      worker = new Worker(workerUrl);

      timer = setTimeout(() => {
        if (worker) {
          worker.terminate();
          URL.revokeObjectURL(workerUrl);
          setIsRunning(false);
          sound.stopLoop('playground-run');
          sound.error();
          setExecutionError('Execution timed out (1.5s). Possible infinite loop detected! Check your loop conditions (e.g. ensure loop counter increments properly).');
        }
      }, 1500);

      worker.onmessage = (e) => {
        clearTimeout(timer);
        setIsRunning(false);
        URL.revokeObjectURL(workerUrl);
        sound.stopLoop('playground-run');

        if (e.data.success) {
          const out = e.data.logs.join('\n');
          setExecutionOutput(out || '(Code ran successfully with no console output)');
          setExecutionTime(e.data.elapsed);
          sound.success();
        } else {
          setExecutionError(e.data.error);
          sound.error();
        }
      };

      worker.onerror = (err) => {
        clearTimeout(timer);
        setIsRunning(false);
        URL.revokeObjectURL(workerUrl);
        sound.stopLoop('playground-run');
        sound.error();
        setExecutionError(err.message || 'Worker execution error');
      };

      worker.postMessage({ code: userCode });
    } catch {
      // In-thread fallback if Web Worker creation is blocked
      if (timer) clearTimeout(timer);
      try {
        const logs = [];
        const customConsole = {
          log: (...args) => logs.push(args.map(a => typeof a === 'object' && a !== null ? JSON.stringify(a) : String(a)).join(' ')),
          error: (...args) => logs.push('[Error] ' + args.join(' ')),
          warn: (...args) => logs.push('[Warn] ' + args.join(' '))
        };
        const startTime = Date.now();
        const runFn = new Function('console', userCode);
        runFn(customConsole);
        const elapsed = Date.now() - startTime;
        setIsRunning(false);
        sound.stopLoop('playground-run');
        sound.success();
        setExecutionOutput(logs.join('\n') || '(Code ran successfully with no console output)');
        setExecutionTime(elapsed);
      } catch (runErr) {
        setIsRunning(false);
        sound.stopLoop('playground-run');
        sound.error();
        setExecutionError(runErr.message || String(runErr));
      }
    }
  };

  // Run Python code in Pyodide WebAssembly Web Worker with 4s Watchdog
  const runPythonSandbox = async () => {
    setIsRunning(true);
    setExecutionError(null);
    setExecutionOutput(null);
    sound.startLoop('playground-run', 'processing');

    try {
      const res = await runPythonCode(userCode, 4000);
      setIsRunning(false);
      sound.stopLoop('playground-run');

      if (res.success) {
        setExecutionOutput(res.output || '(Code ran successfully with no console output)');
        setExecutionTime(res.elapsed);
        sound.success();
      } else {
        setExecutionError(res.error || 'Execution error');
        if (res.output) {
          setExecutionOutput(res.output);
        }
        sound.error();
      }
    } catch (err) {
      setIsRunning(false);
      sound.stopLoop('playground-run');
      sound.error();
      setExecutionError(err.message || String(err));
    }
  };

  // Dispatch execution based on active playground language
  const handleRunSandbox = () => {
    if (playgroundLang === 'python') {
      runPythonSandbox();
    } else {
      runJsCode();
    }
  };

  // Keyboard shortcut: Tab indents (4 spaces for Python, 2 for JS); Ctrl+Enter runs
  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRunSandbox();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const spaces = playgroundLang === 'python' ? '    ' : '  ';
      const newValue = userCode.substring(0, start) + spaces + userCode.substring(end);
      setUserCode(newValue);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + spaces.length;
      }, 0);
    }
  };

  // Sync line numbers scroll with textarea scroll
  const handleScroll = (e) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.target.scrollTop;
    }
  };

  const lineCount = (userCode.match(/\n/g) || []).length + 1;

  return (
    <div className="glass-card code-card">
      {/* Header with Title and Global Action Buttons */}
      <div className="code-viewer-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Code2 size={20} color="var(--accent-indigo)" />
          <h3 style={{ fontSize: '1.1rem', margin: 0 }}>
            {isPlaygroundMode ? 'Interactive Sandbox Playground' : 'Code & Interactive Explanation'}
          </h3>
        </div>

        <div className="code-actions-group">
          {/* Playground Mode Toggle Button */}
          <button 
            className={`btn btn-sm ${isPlaygroundMode ? 'btn-playground-active' : 'btn-secondary'}`}
            onClick={handleTogglePlayground}
            onMouseEnter={() => sound.hover()}
            title={isPlaygroundMode ? "Switch back to Line Explanation Mode" : "Open In-Browser Sandbox Playground"}
          >
            {isPlaygroundMode ? (
              <>
                <Info size={14} />
                <span>Explain Mode</span>
              </>
            ) : (
              <>
                <Sparkles size={14} color="var(--accent-cyan)" />
                <span>Edit & Run {lang === 'python' ? '(Python)' : lang === 'js' ? '(JS)' : ''}</span>
              </>
            )}
          </button>

          {/* Download Code File */}
          <button 
            className="btn btn-sm" 
            onClick={handleDownloadCode} 
            onMouseEnter={() => sound.hover()}
            title={`Download as ${getDownloadFileName()}`}
          >
            {downloaded ? <Check size={14} color="var(--accent-emerald)" /> : <Download size={14} />}
            <span>{downloaded ? 'Downloaded!' : 'Download File'}</span>
          </button>

          {/* Copy Code */}
          <button 
            className="btn btn-sm" 
            onClick={handleCopyCode} 
            onMouseEnter={() => sound.hover()}
            title="Copy snippet to clipboard"
          >
            {copied ? <Check size={14} color="var(--accent-emerald)" /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      {/* --- PLAYGROUND SANDBOX MODE --- */}
      {isPlaygroundMode ? (
        <div className="playground-container animated-fade-in">
          {/* Playground Controls Toolbar */}
          <div className="playground-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button 
                className="playground-btn-run"
                onClick={handleRunSandbox}
                onMouseEnter={() => sound.hover()}
                disabled={isRunning || (playgroundLang === 'python' && pythonStatus.status === 'loading')}
                title="Execute code in sandbox (Ctrl + Enter)"
              >
                {isRunning ? (
                  <>
                    <Loader2 size={15} className="spin-animation" />
                    <span>Running...</span>
                  </>
                ) : playgroundLang === 'python' && pythonStatus.status === 'loading' ? (
                  <>
                    <Loader2 size={15} className="spin-animation" />
                    <span>Loading Python...</span>
                  </>
                ) : (
                  <>
                    <Play size={15} fill="currentColor" />
                    <span>Run Code</span>
                  </>
                )}
              </button>

              <button 
                className="btn btn-sm btn-secondary"
                onClick={handleResetCode}
                onMouseEnter={() => sound.hover()}
                title="Revert edits back to original pattern code"
              >
                <RotateCcw size={14} />
                <span>Reset Code</span>
              </button>

              {/* Language Switcher Tabs inside Playground */}
              <div className="playground-lang-tabs">
                <button 
                  className={`playground-lang-btn ${playgroundLang === 'python' ? 'active python' : ''}`}
                  onClick={() => handleSwitchPlaygroundLang('python')}
                  onMouseEnter={() => sound.hover()}
                  title="Switch sandbox to Python 3.12 (Pyodide WebAssembly)"
                >
                  <span>🐍 Python</span>
                </button>
                <button 
                  className={`playground-lang-btn ${playgroundLang === 'js' ? 'active js' : ''}`}
                  onClick={() => handleSwitchPlaygroundLang('js')}
                  onMouseEnter={() => sound.hover()}
                  title="Switch sandbox to JavaScript (Web Worker)"
                >
                  <span>🟨 JavaScript</span>
                </button>
              </div>

              <span className="playground-shortcut-hint">
                Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to run
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {executionTime !== null && (
                <span className="badge badge-emerald" style={{ fontSize: '0.75rem' }}>
                  ⚡ {executionTime}ms
                </span>
              )}
              {playgroundLang === 'python' ? (
                pythonStatus.status === 'loading' ? (
                  <span className="badge badge-purple" style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Loader2 size={11} className="spin-animation" />
                    Initializing WASM...
                  </span>
                ) : pythonStatus.status === 'error' ? (
                  <span className="badge badge-red" style={{ fontSize: '0.75rem' }}>
                    ⚠️ WASM Error
                  </span>
                ) : (
                  <span className="badge badge-cyan" style={{ fontSize: '0.75rem' }}>
                    🐍 Python 3.12 (Pyodide)
                  </span>
                )
              ) : (
                <span className="badge badge-cyan" style={{ fontSize: '0.75rem' }}>
                  🟨 JavaScript Sandbox
                </span>
              )}
            </div>
          </div>

          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
            ✏️ <strong>Live {playgroundLang === 'python' ? 'Python' : 'JavaScript'} Sandbox:</strong> Tweak loop bounds, range steps, or characters. Click <strong>Run Code</strong> or press <strong>Ctrl+Enter</strong> to execute in the browser with zero backend!
          </p>

          {/* Interactive Code Editor with Line Numbers */}
          <div className="playground-editor-box">
            <div className="playground-gutter" ref={lineNumbersRef}>
              {Array.from({ length: Math.max(1, lineCount) }, (_, i) => (
                <div key={i + 1}>{i + 1}</div>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              className="playground-textarea"
              value={userCode}
              onChange={(e) => setUserCode(e.target.value)}
              onKeyDown={handleKeyDown}
              onScroll={handleScroll}
              spellCheck="false"
              placeholder={playgroundLang === 'python' ? 'Write or edit Python loop code here...' : 'Write or edit JavaScript loop code here...'}
            />
          </div>

          {/* Live Console Output Terminal */}
          <div className="playground-console">
            <div className="playground-console-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Terminal size={14} color="var(--accent-cyan)" />
                <span>
                  {playgroundLang === 'python' ? 'Python (WASM)' : 'JavaScript'} Sandbox Console Output
                </span>
              </div>
              {(executionOutput || executionError) && (
                <button 
                  className="btn btn-icon btn-sm"
                  style={{ padding: '2px 6px', height: 'auto', background: 'transparent', border: 'none' }}
                  onClick={() => { sound.press(); setExecutionOutput(null); setExecutionError(null); }}
                  title="Clear Console"
                >
                  <Trash2 size={13} color="var(--text-muted)" />
                </button>
              )}
            </div>

            <div className="playground-console-body">
              {isRunning && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)' }}>
                  <Loader2 size={16} className="spin-animation" />
                  <span>
                    {playgroundLang === 'python' 
                      ? 'Executing in Pyodide WebAssembly runtime...' 
                      : 'Executing code in isolated environment...'}
                  </span>
                </div>
              )}

              {executionError && (
                <div className="playground-console-error">
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>Runtime Error:</strong>
                    <pre style={{ margin: '4px 0 0 0', fontFamily: 'inherit', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {executionError}
                    </pre>
                  </div>
                </div>
              )}

              {!isRunning && !executionError && executionOutput && (
                <code>{executionOutput}</code>
              )}

              {!isRunning && !executionError && !executionOutput && (
                <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Click &ldquo;Run Code&rdquo; or press Ctrl + Enter to execute your {playgroundLang === 'python' ? 'Python' : 'JavaScript'} code.
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* --- EXPLAIN & EXPLORE MODE (DEFAULT) --- */
        <div className="explain-container animated-fade-in">
          {/* Language Switcher Tabs */}
          <div className="lang-tabs">
            {languages.map((l) => (
              <button
                key={l.id}
                className={`lang-tab ${lang === l.id ? 'active' : ''}`}
                onClick={() => { sound.select(); setLang(l.id); }}
                onMouseEnter={() => sound.hover()}
              >
                {l.label}
              </button>
            ))}
          </div>

          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
            💡 <strong>Click on any line of code below</strong> to see an instant explanation of how it connects to the pattern!
          </p>

          {/* Code Container */}
          <div className="code-container">
            {codeData.map((line) => {
              const isSelected = activeLineNumber === line.lineNumber;
              return (
                <div
                  key={line.lineNumber}
                  className={`code-line ${isSelected ? 'active-line' : ''}`}
                  onClick={() => { sound.select(); setActiveLineNumber(line.lineNumber); }}
                >
                  <span className="line-num">{line.lineNumber}</span>
                  <span className="line-text">{line.code}</span>
                  {line.highlightType !== 'normal' && (
                    <span className="line-badge">{line.highlightType}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Interactive Explanation Box */}
          {activeLineObj && (
            <div className="explanation-box">
              <div className="explanation-header">
                <Info size={18} />
                Line {activeLineObj.lineNumber} Explanation & Logic Connection
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--accent-cyan)', marginBottom: '8px' }}>
                <code>{activeLineObj.code}</code>
              </div>
              <div className="explanation-text">
                {activeLineObj.explanation}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CodeViewer;
