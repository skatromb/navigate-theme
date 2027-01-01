# Navigate for Winc

Dark and Light themes for [Winc](https://winc.si) that highlight code structure rather than syntax noise.

Supports **Rust**, **Python**, **SQL / dbt**, **Jinja**, **Shell / Bash**, **JSON**, **YAML** (including GitHub Actions `run:` and `${{ }}`), **TOML**, **Markdown**, and **Dockerfile** with custom `.syntax` grammars matching the [Navigate design](https://github.com/skatromb/navigate-theme/blob/main/DESIGN.md):

- **Bold** declaration and section names (`fn`, `struct`, `enum`, `trait`, `type`, `mod`, `impl`, `macro_rules!`, Python `def`/`class`/`type`, SQL `CREATE`/CTE names, Jinja `macro`/`test`/`snapshot`, Shell functions, Markdown headings, Dockerfile `FROM` images and stages)
- **Orange-brown** control flow (`if`, `else`, `match`, `case`, `loop`, `while`, `for … in`, `return`, `yield`, `raise`, `try`, `except`, `finally`, `break`, `continue`, `await`, `assert`, `unsafe`, `?`, Shell/Jinja control flow) and macros
- **Italic ochre** comments, **italic gray** doc comments and docstrings
- **Green** strings (interpolated code keeps its colors), **warm rust** Markdown inline code
- **Gray** keywords, operators, punctuation, attributes, decorators, flags, import paths, lifetimes, type annotations, and Markdown URLs
- **Regular** values, expressions, keys, commands, and return types

## Development install

In Winc: **Settings → Plugins → Add Plugin → Load Development Plugin** and select `plugins/navigate`.

## Known limitations

- Enabling this plugin overrides Winc's built-in grammars for the supported languages while the plugin is active.
- Designed for Winc's default setup (without language servers). With an LSP enabled, Winc's semantic token layer overrides part of the grammar colors (see [winc/UPSTREAM.md](https://github.com/skatromb/navigate-theme/blob/main/winc/UPSTREAM.md)).
