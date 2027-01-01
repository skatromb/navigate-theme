Take care about the DX/UI and its coherence, as professional designer would do.

Always look at https://github.com/pustota-theme/pustota as of reference implementation (including in repo tooling) before implementing anything.

Read DESIGN.md before changing the theme, always ask before changing this file.
Keep DESIGN.md short: general roles and a few examples, no per-language lists.
@DESIGN.md

We could also get some inspiration from https://github.com/tonsky/vscode-theme-alabaster.

The theme must work for anyone who just installs it.
Never change editor settings to get an effect.
Grammar is the base: the theme must look right without a language server.
Use semantic tokens only where the grammar cannot tell cases apart, and to undo VS Code default semantic colors.
Check claims about a language's syntax against its real parser, like CPython `Grammar/python.gram`, `rustc_parse` or `jinja2/parser.py`, not TextMate grammars.

Zed is not supported for now: skip `zed/` when making changes. [zed/UPSTREAM.md](zed/UPSTREAM.md) tracks gaps we fix upstream.

Review a change: after each theme change, install it in VS Code without asking: `just dev` (`just package`, then `just install` if sandboxed). Then open the sample, like `code samples/rust/sample.rs`. Do not render screenshots for review.

README screenshots: re-render before a release, so the repo and the Marketplace do not show old colors: `just render` (run `npm --prefix vscode install` first if `vscode/node_modules` is missing). Nothing checks it. [vscode/src/render.js](vscode/src/render.js) tokenizes the samples with the VS Code grammars and this theme, then screenshots the HTML with headless Chrome.

README screenshots render [samples/rust/readme.rs](samples/rust/readme.rs) and [samples/python/readme.py](samples/python/readme.py). Both must be exactly 50 lines, so the README rows match. `render.js` fails otherwise. Put the full syntax coverage in `sample.*`.

PRs are squash-merged, the repo allows nothing else: `gh pr merge --squash`.

Changelog: for every user-facing change, add a concise bullet under `## Unreleased` in [CHANGELOG.md](CHANGELOG.md) (create the heading above the latest version if missing). Skip internal/tooling changes.

Release: rename `## Unreleased` to `## <version>` in [CHANGELOG.md](CHANGELOG.md), bump `version` in [vscode/package.json](vscode/package.json), merge, then on `main` tag with notes and push: `python3 .github/release_notes.py --check v<version> && python3 .github/release_notes.py v<version> | git tag -a v<version> --cleanup=verbatim -F - && git push origin v<version>`. [.github/workflows/publish.yml](.github/workflows/publish.yml) publishes to the Marketplace with `vsce publish --oidc`, to Open VSX with `ovsx publish --trusted-publishing`, and creates the GitHub Release from [CHANGELOG.md](CHANGELOG.md), no secrets. If a publish step fails, use Re-run failed jobs.

After a release, wait 5 minutes, then replace the dev build with the Marketplace one, to check the published version. Uninstall first, as the dev build has the same version and `--force` keeps it: `code --uninstall-extension skatromb.navigate-theme && code --install-extension skatromb.navigate-theme@<version>`.

Winc plugin ([plugins/navigate/](plugins/navigate/)): versioned independently from VS Code. Track user-facing Winc changes under `## Unreleased` in [plugins/navigate/CHANGELOG.md](plugins/navigate/CHANGELOG.md); keep root [CHANGELOG.md](CHANGELOG.md) VS Code-only. After Winc, palette, or UI theme changes, run `just winc-check` (rebuilds themes and validates grammars); in Winc, toggle the dev plugin off and back on to reload. Track Winc limitations in [winc/UPSTREAM.md](winc/UPSTREAM.md).

Winc release: rename `## Unreleased` to `## <version>` in [plugins/navigate/CHANGELOG.md](plugins/navigate/CHANGELOG.md), set `version` in [plugins/navigate/plugin.json](plugins/navigate/plugin.json), run `just winc-check`, merge to `main`, then submit a PR to Winc Registry updating `plugins/skatromb.navigate-theme.toml` with the plugin folder, new version, and full `main` commit SHA.
