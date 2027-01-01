const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const vsctm = require('vscode-textmate');
const oniguruma = require('vscode-oniguruma');

const [language, output, variant = 'dark'] = process.argv.slice(2);
if (!language || !output) {
  console.error('usage: node src/render.js <rust|python|sql|dbt|json|yaml|toml|bash|markdown|docker> <out.png> [dark|light]');
  process.exit(1);
}

const ROOT = path.join(__dirname, '../..');
const VSCODE_EXTENSIONS = 'https://raw.githubusercontent.com/microsoft/vscode/1.143.1/extensions';
const TOML_GRAMMAR = 'https://raw.githubusercontent.com/tamasfe/taplo/1c96904b014d2bc9fe998eae2c7d17c7c6fe204a/editors/vscode/toml.tmLanguage.json';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const BASH_INJECTIONS = ['bash-exit', 'bash-option-value', 'bash-expansion', 'bash-arithmetic', 'bash-case', 'bash-line-end'];

const languages = {
  rust: { scope: 'source.rust', grammar: 'rust/syntaxes/rust.tmLanguage.json', sample: 'rust/readme.rs', injections: ['rust', 'rust-use'] },
  python: { scope: 'source.python', grammar: 'python/syntaxes/MagicPython.tmLanguage.json', sample: 'python/readme.py', injections: ['python', 'python-parameters', 'python-return'] },
  sql: { scope: 'source.sql', grammar: 'sql/syntaxes/sql.tmLanguage.json', sample: 'sql/sample.sql', injections: ['sql', 'jinja'] },
  dbt: { scope: 'source.sql', grammar: 'sql/syntaxes/sql.tmLanguage.json', sample: 'dbt/sample.sql', injections: ['sql', 'jinja'] },
  json: { scope: 'source.json', grammar: 'json/syntaxes/JSON.tmLanguage.json', sample: 'json/sample.json', injections: [] },
  yaml: { scope: 'source.yaml', grammar: 'yaml/syntaxes/yaml.tmLanguage.json', sample: 'yaml/sample.yaml', injections: ['yaml-run', 'github-actions-expression', ...BASH_INJECTIONS] },
  toml: { scope: 'source.toml', grammar: TOML_GRAMMAR, sample: 'toml/sample.toml', injections: [] },
  bash: { scope: 'source.shell', grammar: 'shellscript/syntaxes/shell-unix-bash.tmLanguage.json', sample: 'bash/sample.sh', injections: BASH_INJECTIONS },
  markdown: { scope: 'text.html.markdown', grammar: 'markdown-basics/syntaxes/markdown.tmLanguage.json', sample: 'markdown/sample.md', injections: ['python', 'python-parameters', 'python-return', 'sql'] },
  docker: { scope: 'source.dockerfile', grammar: 'docker/syntaxes/docker.tmLanguage.json', sample: 'docker/Dockerfile', injections: ['dockerfile', 'dockerfile-variable', ...BASH_INJECTIONS] },
}[language];

const injectionScopes = languages.injections.map((name) => `navigate.injection.${name}`);
const grammarPaths = {
  [languages.scope]: languages.grammar.startsWith('https://') ? languages.grammar : `${VSCODE_EXTENSIONS}/${languages.grammar}`,
  'source.python': `${VSCODE_EXTENSIONS}/python/syntaxes/MagicPython.tmLanguage.json`,
  'source.sql': `${VSCODE_EXTENSIONS}/sql/syntaxes/sql.tmLanguage.json`,
  'source.shell': `${VSCODE_EXTENSIONS}/shellscript/syntaxes/shell-unix-bash.tmLanguage.json`,
  'source.regexp.python': `${VSCODE_EXTENSIONS}/python/syntaxes/MagicRegExp.tmLanguage.json`,
  'source.yaml.1.2': `${VSCODE_EXTENSIONS}/yaml/syntaxes/yaml-1.2.tmLanguage.json`,
  ...Object.fromEntries(languages.injections.map((name) => [`navigate.injection.${name}`, path.join(ROOT, 'vscode/syntaxes', `${name}.injection.json`)])),
};

const theme = JSON.parse(fs.readFileSync(path.join(ROOT, `vscode/themes/navigate-${variant}-color-theme.json`)));
const background = theme.colors['editor.background'];
const foreground = theme.colors['editor.foreground'];

const wasm = fs.readFileSync(require.resolve('vscode-oniguruma/release/onig.wasm')).buffer;
const onigLib = oniguruma.loadWASM(wasm).then(() => ({
  createOnigScanner: (patterns) => new oniguruma.OnigScanner(patterns),
  createOnigString: (text) => new oniguruma.OnigString(text),
}));

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.text();
}

const registry = new vsctm.Registry({
  onigLib,
  theme: { name: theme.name, settings: [{ settings: { foreground } }, ...theme.tokenColors] },
  loadGrammar: async (scopeName) => {
    const file = grammarPaths[scopeName];
    if (!file) return null;
    return vsctm.parseRawGrammar(file.startsWith('https://') ? await download(file) : fs.readFileSync(file).toString(), file);
  },
  getInjections: (scopeName) => (scopeName === languages.scope ? injectionScopes : []),
});

const FONT_STYLE_OFFSET = 11;
const FONT_STYLE_MASK = 0b1111 << FONT_STYLE_OFFSET;
const FOREGROUND_OFFSET = 15;
const FOREGROUND_MASK = 0b111111111 << FOREGROUND_OFFSET;
const ITALIC = 1;
const BOLD = 2;
const STRIKETHROUGH = 8;

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const LINE_HEIGHT = 28;
const PADDING = 24;
const WIDTH = 1010;

(async () => {
  const grammar = await registry.loadGrammar(languages.scope);
  const colorMap = registry.getColorMap();
  const lines = fs.readFileSync(path.join(ROOT, 'samples', languages.sample), 'utf8').replace(/\n$/, '').split('\n');
  if (languages.sample.includes('readme.') && lines.length !== 50) throw new Error(`${languages.sample}: ${lines.length} lines, README samples need 50`);
  let ruleStack = vsctm.INITIAL;
  const rows = lines.map((line, index) => {
    const { tokens, ruleStack: next } = grammar.tokenizeLine2(line, ruleStack);
    ruleStack = next;
    let html = `<span class="number">${index + 1}</span>`;
    for (let i = 0; i < tokens.length; i += 2) {
      const end = i + 2 < tokens.length ? tokens[i + 2] : line.length;
      const meta = tokens[i + 1];
      const style = (meta & FONT_STYLE_MASK) >>> FONT_STYLE_OFFSET;
      const color = colorMap[(meta & FOREGROUND_MASK) >>> FOREGROUND_OFFSET];
      const css = [`color:${color}`, style & ITALIC && 'font-style:italic', style & BOLD && 'font-weight:bold', style & STRIKETHROUGH && 'text-decoration:line-through'].filter(Boolean).join(';');
      html += `<span style="${css}">${escape(line.slice(tokens[i], end))}</span>`;
    }
    return `<div>${html}</div>`;
  });

  const page = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:${background}}
pre{margin:0;padding:12px 24px 12px 8px;font:16px/${LINE_HEIGHT}px "JetBrains Mono";color:${foreground};display:inline-block;font-variant-ligatures:none;font-feature-settings:"calt" 0,"liga" 0}
.number{color:${foreground}80;display:inline-block;width:2.5ch;text-align:right;margin-right:2ch}
</style><pre>${rows.join('')}</pre>`;

  const htmlFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'navigate-')), `${language}.html`);
  fs.writeFileSync(htmlFile, page);
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=2',
    `--window-size=${WIDTH},${lines.length * LINE_HEIGHT + PADDING}`,
    `--screenshot=${path.resolve(output)}`,
    `file://${htmlFile}`,
  ], { stdio: 'ignore' });
  console.log(`Written ${output}`);
})();
