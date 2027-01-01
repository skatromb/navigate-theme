# Upstream work

Gaps in Winc (`0.4.408`) compared to the VS Code theme.

Default Winc setup (no language servers) matches `DESIGN.md` using the custom `syntax/rust.syntax` and `syntax/python.syntax` grammars in `plugins/navigate/`.

## With an LSP enabled (`rust-analyzer`, `basedpyright`, etc.)

When a language server sends semantic tokens, `merge()` in `crates/winc-app/src/app/lsp/semantic.rs` overwrites lexer tokens (skipping only LSP `punctuation` tokens where the lexer already produced a token), and `decode()` / `crates/winc-syntax/src/scope.rs` currently drop several distinctions Navigate relies on:

- Declaration modifiers: only `function.declaration` and `method.declaration` exist in `SCOPES`. `class`, `struct`, `enum`, `interface` (trait), `typeAlias`, `union`, `namespace` (`mod`), and `macro` declarations lose `.declaration` and cannot be bolded separately from references.
- Control flow operators and `unsafe`: `operator.controlFlow` (`?`) and `keyword.unsafe` are not mapped in `semantic_kind()`, so LSP overwrites them with plain `operator` / `keyword`.
- Type positions vs return types: LSP reports all types as `class`/`struct`/`enum`/`builtinType`, overwriting lexer distinction between gray type annotations and regular return types / value-position types.

## Theme-scoped grammars

`contributes.languages` overrides the built-in language grammar globally while the plugin is enabled (`crates/winc-app/src/app/plugins/syntax.rs`). Winc has no theme-scoped grammar injection mechanism like VS Code's `injectTo`.
