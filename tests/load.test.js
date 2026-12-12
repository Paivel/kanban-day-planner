// Smoke test: main.js loads with a mocked 'obsidian' module and exports the plugin class; the settings defaults.
// Usage: node tests/load.test.js [main.js]
const Module = require('module'); const load0 = Module._load;
Module._load = function (r, ...a) { if (r === 'obsidian') return new Proxy({ moment: () => ({}) }, { get: (t, k) => (k in t ? t[k] : class {}) }); return load0.call(this, r, ...a); };
const file = process.argv[2] ? require('path').resolve(process.argv[2]) : require('path').join(__dirname, '..', 'main.js');
const results = []; const check = (n, ok) => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}`); };
const P = require(file); const C = P.default || P;
check('main.js loads, plugin class with onload and onunload', typeof C === 'function' && typeof C.prototype.onload === 'function' && typeof C.prototype.onunload === 'function');
const src = require('fs').readFileSync(file, 'utf8');
check('no inline styles, no detaching of leaves, no HTML headings in the settings (Obsidian guidelines)', !/\.style\.[a-zA-Z]+\s*=\s*["']/.test(src) && !/detachLeavesOfType/.test(src) && !/createEl\("h2"/.test(src));
check('journal buttons off by default, no vault-specific paths', /showJournalButtons: false/.test(src) && /nmrJournalPath: ""/.test(src) && /massJournalPath: ""/.test(src));
console.log(`\n${results.filter(Boolean).length}/${results.length} passed`); process.exit(results.every(Boolean) ? 0 : 1);
