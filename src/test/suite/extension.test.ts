/********************************************************************************
 * Copyright (c) 2026 Contributors to the Eclipse Foundation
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

import * as assert from "assert";
import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";
import * as os from "os";

suite("Extension Test Suite", function () {
    this.timeout(10000);

    let tmpDir: string;

    suiteSetup(() => {
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "td-code-test-"));
    });

    suiteTeardown(() => {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    });

    test("Extension is present", () => {
        const ext = vscode.extensions.getExtension("thingweb.td-code");
        assert.ok(ext, "Extension should be installed");
    });

    test("Extension activates", async () => {
        const ext = vscode.extensions.getExtension("thingweb.td-code");
        assert.ok(ext);
        await ext.activate();
        assert.ok(ext.isActive, "Extension should be active");
    });

    test("TD schema file exists", () => {
        const ext = vscode.extensions.getExtension("thingweb.td-code");
        assert.ok(ext);
        const schemaPath = path.join(ext.extensionPath, "schemas", "TD.schema.json");
        assert.ok(fs.existsSync(schemaPath), "TD.schema.json should exist");
    });

    test("TM schema file exists", () => {
        const ext = vscode.extensions.getExtension("thingweb.td-code");
        assert.ok(ext);
        const schemaPath = path.join(ext.extensionPath, "schemas", "TM.schema.json");
        assert.ok(fs.existsSync(schemaPath), "TM.schema.json should exist");
    });

    test("Valid TD file produces no errors", async () => {
        const validTd = JSON.stringify({
            "@context": "https://www.w3.org/2022/wot/td/v1.1",
            "@type": "Thing",
            title: "Test Thing",
            securityDefinitions: { no_sec: { scheme: "nosec" } },
            security: "no_sec",
        });

        const filePath = path.join(tmpDir, "valid.td.json");
        fs.writeFileSync(filePath, validTd);
        const uri = vscode.Uri.file(filePath);
        const doc = await vscode.workspace.openTextDocument(uri);
        await vscode.window.showTextDocument(doc);

        // Wait for JSON validation to run
        await new Promise((resolve) => setTimeout(resolve, 2000));

        const diagnostics = vscode.languages.getDiagnostics(uri);
        const errors = diagnostics.filter((d) => d.severity === vscode.DiagnosticSeverity.Error);
        assert.strictEqual(errors.length, 0, `Expected no errors but got: ${errors.map((e) => e.message).join(", ")}`);
    });

    test("Valid TM file produces no errors", async () => {
        const validTm = JSON.stringify({
            "@context": "https://www.w3.org/2022/wot/td/v1.1",
            "@type": "tm:ThingModel",
            title: "Test Model",
        });

        const filePath = path.join(tmpDir, "valid.tm.json");
        fs.writeFileSync(filePath, validTm);
        const uri = vscode.Uri.file(filePath);
        const doc = await vscode.workspace.openTextDocument(uri);
        await vscode.window.showTextDocument(doc);

        await new Promise((resolve) => setTimeout(resolve, 2000));

        const diagnostics = vscode.languages.getDiagnostics(uri);
        const errors = diagnostics.filter((d) => d.severity === vscode.DiagnosticSeverity.Error);
        assert.strictEqual(errors.length, 0, `Expected no errors but got: ${errors.map((e) => e.message).join(", ")}`);
    });
});
