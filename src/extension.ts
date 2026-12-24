/********************************************************************************
 * Copyright (c) 2024 Contributors to the Eclipse Foundation
 *
 * See the NOTICE file(s) distributed with this work for additional
 * information regarding copyright ownership.
 *
 * This program and the accompanying materials are made available under the
 * terms of the Eclipse Public License v. 2.0 which is available at
 * http://www.eclipse.org/legal/epl-2.0, or the W3C Software Notice and
 * Document License (2015-05-13) which is available at
 * https://www.w3.org/Consortium/Legal/2015/copyright-software-and-document.
 *
 * SPDX-License-Identifier: EPL-2.0 OR W3C-20150513
 ********************************************************************************/

import { randomBytes } from "crypto";
import { basename } from "path";
import * as vscode from "vscode";

export function isThingDocument(fileName: string) {
  return /\.(td|tm)\.json(ld)?$/i.test(fileName);
}

export function activate(context: vscode.ExtensionContext) {
  let panel: vscode.WebviewPanel | undefined;
  let source: vscode.TextDocument | undefined;
  const assets = vscode.Uri.file(context.asAbsolutePath("out"));

  function update() {
    if (panel && source) {
      void panel.webview.postMessage({
        uri: source.uri.toString(),
        text: source.getText(),
      });
    }
  }

  function show(editor: vscode.TextEditor | undefined) {
    if (!editor || !isThingDocument(editor.document.fileName)) {
      return;
    }
    source = editor.document;
    const title = `Viewer: ${basename(source.fileName)}`;
    if (panel) {
      panel.title = title;
      if (!panel.visible) {
        panel.reveal(panel.viewColumn, true);
      }
      update();
      return;
    }
    panel = vscode.window.createWebviewPanel(
      "td-code.viewer",
      title,
      { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
      { enableScripts: true, localResourceRoots: [assets] },
    );
    panel.onDidDispose(() => {
      panel = undefined;
      source = undefined;
    });
    const webview = panel.webview;
    webview.onDidReceiveMessage((message) => {
      if (message === "ready") {
        update();
      }
    });
    const nonce = randomBytes(16).toString("hex");
    const resource = (name: string) =>
      webview.asWebviewUri(
        vscode.Uri.file(context.asAbsolutePath(`out/${name}`)),
      );
    webview.html = `<!doctype html>
<html><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<link rel="stylesheet" href="${resource("viewer.css")}">
</head><body>
<div id="root"></div>
<script nonce="${nonce}" src="${resource("viewer.js")}"></script>
</body></html>`;
  }

  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(show),
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (event.document === source && event.contentChanges.length) {
        update();
      }
    }),
    vscode.workspace.onDidCloseTextDocument((document) => {
      if (document === source) {
        panel?.dispose();
      }
    }),
    new vscode.Disposable(() => panel?.dispose()),
  );
  show(vscode.window.activeTextEditor);
}
