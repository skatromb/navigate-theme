# Upstream work

Gaps in Winc (`0.4.408`) compared to the VS Code theme.

Default Winc setup (no language servers) matches `DESIGN.md` using the custom `.syntax` grammars in `plugins/navigate/syntax/`.

## Text styles and embedded grammars

- Strikethrough is not supported in Winc's `TokenStyle` (`crates/winc-theme/src/lib.rs` only has `bold` and `italic`), so Markdown `~~strikethrough~~` renders delimiters gray and text regular without a strike line.
- `embed` only terminates on fixed string or line delimiters (`crates/winc-syntax/src/runtime/scanner.rs`), not on indentation dedent or backslash line continuations. YAML `run:` blocks and Dockerfile shell-form `RUN` therefore inline a compact shell subset instead of embedding `shell.syntax`.
- `embed` reuses its opening rule kind both for the closing delimiter and as the fallback for plain embedded text, so `RUN <<EOF` delimiters in `dockerfile.syntax` stay gray (`punctuation`) rather than green (`string`).

## With an LSP enabled (`rust-analyzer`, `basedpyright`, etc.)

When a language server sends semantic tokens, `merge()` in `crates/winc-app/src/app/lsp/semantic.rs` overwrites lexer tokens (skipping only LSP `punctuation` tokens where the lexer already produced a token), and `decode()` / `crates/winc-syntax/src/scope.rs` currently drop several distinctions Navigate relies on:

- Declaration modifiers: only `function.declaration` and `method.declaration` exist in `SCOPES`. `class`, `struct`, `enum`, `interface` (trait), `typeAlias`, `union`, `namespace` (`mod`), and `macro` declarations lose `.declaration` and cannot be bolded separately from references.
- Control flow operators and `unsafe`: `operator.controlFlow` (`?`) and `keyword.unsafe` are not mapped in `semantic_kind()`, so LSP overwrites them with plain `operator` / `keyword`.
- Type positions vs return types: LSP reports all types as `class`/`struct`/`enum`/`builtinType`, overwriting lexer distinction between gray type annotations and regular return types / value-position types.

## Theme-scoped grammars

`contributes.languages` overrides the built-in language grammar globally while the plugin is enabled (`crates/winc-app/src/app/plugins/syntax.rs`). Winc has no theme-scoped grammar injection mechanism like VS Code's `injectTo`.
