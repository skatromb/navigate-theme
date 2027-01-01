const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const VSCODE_DIR = path.join(ROOT, 'vscode');
const PLUGIN_DIR = path.join(ROOT, 'plugins', 'navigate');
const OUT_DIR = path.join(PLUGIN_DIR, 'themes');

const VARIANTS = [
  { name: 'dark', base: 'midnight', dark: true, out: 'navigate-dark.json' },
  { name: 'light', base: 'mist', dark: false, out: 'navigate-light.json' },
];

for (const variant of VARIANTS) {
  const palette = readJson(path.join(VSCODE_DIR, 'src', 'palettes', `${variant.name}.json`));
  const ui = readJson(path.join(VSCODE_DIR, 'themes', palette.ui)).colors;
  const target = path.join(OUT_DIR, variant.out);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(target, JSON.stringify(buildTheme(variant, palette, ui), null, 2) + '\n');
  console.log(`Written ${path.relative(process.cwd(), target)}`);
}

function buildTheme(variant, palette, ui) {
  const colors = palette.colors;
  const background = colors.background;
  const solid = (key) => composite(requireColor(ui, key), background);

  return {
    name: palette.name,
    base: variant.base,
    dark: variant.dark,
    tintedTab: false,
    tintedRows: true,
    colors: {
      ...workbenchColors(background, solid),
      gutter: {
        normal: solid('editorLineNumber.foreground'),
        current: solid('editorLineNumber.activeForeground'),
      },
      git: gitColors(solid),
      find: {
        match: requireColor(ui, 'editor.findMatchHighlightBackground'),
        current: requireColor(ui, 'editor.findMatchBackground'),
      },
      terminal: {
        foreground: solid('terminal.foreground'),
        background: solid('terminal.background'),
      },
      editor: editorColors(ui),
      syntax: syntaxColors(colors),
      ansi: ansiColors(solid),
    },
    syntaxStyles: {
      comment: 'italic',
    },
    semanticTokenColors: semanticTokenColors(colors),
  };
}

function workbenchColors(background, solid) {
  return {
    frame: solid('titleBar.activeBackground'),
    card: background,
    popup: solid('quickInput.background'),
    text: solid('foreground'),
    textMuted: solid('descriptionForeground'),
    textDim: solid('input.placeholderForeground'),
    accent: solid('textLink.foreground'),
    accentFill: solid('button.background'),
    selection: solid('editor.selectionBackground'),
    error: solid('errorForeground'),
    warning: solid('editorOverviewRuler.warningForeground'),
  };
}

function gitColors(solid) {
  return {
    modified: solid('gitDecoration.modifiedResourceForeground'),
    added: solid('gitDecoration.addedResourceForeground'),
    deleted: solid('gitDecoration.deletedResourceForeground'),
    conflict: solid('gitDecoration.conflictingResourceForeground'),
    untracked: solid('gitDecoration.untrackedResourceForeground'),
  };
}

function editorColors(ui) {
  return {
    caret: requireColor(ui, 'editorCursor.foreground'),
    currentLine: requireColor(ui, 'editor.lineHighlightBackground'),
    selectionInactive: requireColor(ui, 'editor.inactiveSelectionBackground'),
    occurrence: requireColor(ui, 'editor.wordHighlightBackground'),
    occurrenceWrite: requireColor(ui, 'editor.wordHighlightStrongBackground'),
    matchBrace: requireColor(ui, 'editorBracketMatch.background'),
    indentGuide: requireColor(ui, 'editorIndentGuide.background'),
    indentGuideActive: requireColor(ui, 'editorIndentGuide.activeBackground'),
  };
}

function syntaxColors(colors) {
  return {
    text: colors.regular,
    keyword: colors.insignificant,
    type: colors.insignificant,
    string: colors.string,
    number: colors.regular,
    comment: colors.comment,
    function: colors.regular,
    decorator: colors.insignificant,
    property: colors.regular,
    interpolation: colors.insignificant,
    variable: colors.regular,
    parameter: colors.regular,
    constant: colors.regular,
    namespace: colors.insignificant,
    builtin: colors.regular,
    operator: colors.insignificant,
    tag: colors.insignificant,
    attribute: colors.insignificant,
    escape: colors.string,
    macro: colors.important,
    variant: colors.regular,
  };
}

function ansiColors(solid) {
  const names = [
    'black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
    'brightBlack', 'brightRed', 'brightGreen', 'brightYellow',
    'brightBlue', 'brightMagenta', 'brightCyan', 'brightWhite',
  ];

  return Object.fromEntries(
    names.map((name) => [name, solid(`terminal.ansi${name[0].toUpperCase()}${name.slice(1)}`)]),
  );
}

function semanticTokenColors(colors) {
  return {
    controlKeyword: colors.important,
    'comment.documentation': { foreground: colors.docComment, italic: true },
    punctuation: colors.insignificant,
    heading: { foreground: colors.header, bold: true },
    emphasis: { foreground: colors.regular, italic: true },
    strong: { foreground: colors.regular, bold: true },
    link: colors.insignificant,
    separator: colors.insignificant,
    'stringVerbatim:markdown': colors.inlineCode,
    'function.declaration': { foreground: colors.header, bold: true },
    'method.declaration': { foreground: colors.header, bold: true },
  };
}

function requireColor(map, key) {
  if (map[key]) return map[key];
  throw new Error(`Missing UI color for ${key}`);
}

function composite(hex, backgroundHex) {
  const [r, g, b, a] = parseHex(hex);
  if (a === 255) return formatHex(r, g, b);

  const [br, bg, bb] = parseHex(backgroundHex);
  const alpha = a / 255;
  const mix = (fg, base) => Math.round(fg * alpha + base * (1 - alpha));

  return formatHex(mix(r, br), mix(g, bg), mix(b, bb));
}

function parseHex(hex) {
  const raw = hex.replace('#', '');
  const pair = (i) => parseInt(raw.slice(i, i + 2), 16);
  const a = raw.length === 8 ? pair(6) : 255;

  return [pair(0), pair(2), pair(4), a];
}

function formatHex(r, g, b) {
  const byte = (n) => n.toString(16).padStart(2, '0');
  return `#${byte(r)}${byte(g)}${byte(b)}`;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
