.PHONY: build package install dev render

build:
	npm --prefix vscode run build

package:
	npm --prefix vscode run package

install:
	code --install-extension vscode/navigate.vsix --force

dev: package install

render:
	npm --prefix vscode run render
