# Navigate for Winc

Dark and Light themes for [Winc](https://winc.si) that highlight code structure rather than syntax noise.

Currently supports **Rust** and **Python** with custom `.syntax` grammars matching the [Navigate design](https://github.com/skatromb/navigate-theme/blob/main/DESIGN.md):

- **Bold** declaration names (`fn`, `struct`, `enum`, `union`, `trait`, `type`, `mod`, `impl` headers, `macro_rules!`, Python `def`, `class`, `type`)
- **Orange-brown** control flow (`if`, `else`, `match`, `case`, `loop`, `while`, `for … in`, `return`, `yield`, `raise`, `try`, `except`, `finally`, `break`, `continue`, `await`, `assert`, `unsafe`, `?`) and macros
- **Italic ochre** comments, **italic gray** doc comments and docstrings
- **Green** strings (code inside f-strings keeps its colors)
- **Gray** keywords, operators, punctuation, attributes, decorators, import path prefixes, lifetimes, and type annotations
- **Regular** values, expressions, and return types

## Development install

In Winc: **Settings → Plugins → Add Plugin → Load Development Plugin** and select `plugins/navigate`.

## Known limitations

- Enabling this plugin overrides Winc's built-in Rust and Python grammars while the plugin is active.
- Designed for Winc's default setup (without language servers). With an LSP enabled, Winc's semantic token layer overrides part of the grammar colors (see [winc/UPSTREAM.md](https://github.com/skatromb/navigate-theme/blob/main/winc/UPSTREAM.md)).
