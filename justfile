set quiet
set shell := ['bash', '-euo', 'pipefail', '-c']

# List available recipes.
[private]
default:
    just --list --unsorted

# Build the VS Code theme files.
[working-directory('vscode')]
build:
    npm run build

# Package the VS Code extension into vscode/navigate.vsix.
[working-directory('vscode')]
package:
    npm run package

# Install the packaged extension into VS Code.
install:
    code --install-extension vscode/navigate.vsix --force

# Package and install the extension into VS Code.
dev: package install

# Re-render README screenshots.
[working-directory('vscode')]
render:
    npm run render
