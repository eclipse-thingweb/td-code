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
import * as path from "path";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { buildSchema } = require(path.resolve(__dirname, "../../../merge-snippets.js"));

interface Snippet {
    location: string;
    file?: string;
    label: string;
    description?: string;
    body: Record<string, unknown>;
}

interface Schema extends Record<string, unknown> {
    defaultSnippets?: { label: string; body: Record<string, unknown> }[];
}

function deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
}

suite("buildSchema", () => {
    test("inserts snippet at root location", () => {
        const schema: Schema = { title: "test" };
        const snippets: Snippet[] = [{ location: "", label: "Root snippet", body: { key: "value" } }];

        buildSchema(schema, snippets, "any-file");

        assert.ok(Array.isArray(schema.defaultSnippets));
        assert.strictEqual(schema.defaultSnippets.length, 1);
        assert.strictEqual(schema.defaultSnippets[0].label, "Root snippet");
    });

    test("inserts snippet at nested JSON pointer location", () => {
        const schema: Schema = { definitions: { property_element: { type: "object" } } };
        const snippets: Snippet[] = [
            {
                location: "/definitions/property_element",
                label: "New Property",
                body: { type: "string" },
            },
        ];

        buildSchema(schema, snippets, "any-file");

        const element = (schema.definitions as Schema).property_element as Schema;
        assert.ok(Array.isArray(element.defaultSnippets));
        assert.strictEqual(element.defaultSnippets[0].label, "New Property");
    });

    test("strips location and file fields from inserted snippet", () => {
        const schema: Schema = { title: "test" };
        const snippets: Snippet[] = [
            {
                location: "",
                file: "./schemas/TD.schema.json",
                label: "My snippet",
                body: { a: 1 },
            },
        ];

        buildSchema(schema, snippets, "./schemas/TD.schema.json");

        const inserted = schema.defaultSnippets![0] as Record<string, unknown>;
        assert.strictEqual(inserted.location, undefined);
        assert.strictEqual(inserted.file, undefined);
        assert.strictEqual(inserted.label, "My snippet");
        assert.deepStrictEqual(inserted.body, { a: 1 });
    });

    test("filters snippets by file when file field is set", () => {
        const tdSchema: Schema = { title: "TD" };
        const tmSchema: Schema = { title: "TM" };
        const snippets: Snippet[] = [
            { location: "", file: "./schemas/TD.schema.json", label: "TD only", body: {} },
            { location: "", file: "./schemas/TM.schema.json", label: "TM only", body: {} },
        ];

        buildSchema(tdSchema, snippets, "./schemas/TD.schema.json");
        buildSchema(tmSchema, snippets, "./schemas/TM.schema.json");

        assert.strictEqual(tdSchema.defaultSnippets!.length, 1);
        assert.strictEqual(tdSchema.defaultSnippets![0].label, "TD only");
        assert.strictEqual(tmSchema.defaultSnippets!.length, 1);
        assert.strictEqual(tmSchema.defaultSnippets![0].label, "TM only");
    });

    test("includes snippets without file field in all schemas", () => {
        const tdSchema: Schema = { title: "TD" };
        const tmSchema: Schema = { title: "TM" };
        const snippets: Snippet[] = [{ location: "", label: "Universal snippet", body: {} }];

        buildSchema(tdSchema, deepClone(snippets), "./schemas/TD.schema.json");
        buildSchema(tmSchema, deepClone(snippets), "./schemas/TM.schema.json");

        assert.strictEqual(tdSchema.defaultSnippets![0].label, "Universal snippet");
        assert.strictEqual(tmSchema.defaultSnippets![0].label, "Universal snippet");
    });

    test("appends multiple snippets at the same location", () => {
        const schema: Schema = { title: "test" };
        const snippets: Snippet[] = [
            { location: "", label: "First", body: {} },
            { location: "", label: "Second", body: {} },
            { location: "", label: "Third", body: {} },
        ];

        buildSchema(schema, snippets, "any-file");

        assert.strictEqual(schema.defaultSnippets!.length, 3);
        assert.strictEqual(schema.defaultSnippets![0].label, "First");
        assert.strictEqual(schema.defaultSnippets![1].label, "Second");
        assert.strictEqual(schema.defaultSnippets![2].label, "Third");
    });

    test("preserves existing defaultSnippets array", () => {
        const schema: Schema = { title: "test", defaultSnippets: [{ label: "Existing", body: {} }] };
        const snippets: Snippet[] = [{ location: "", label: "New", body: {} }];

        buildSchema(schema, snippets, "any-file");

        assert.strictEqual(schema.defaultSnippets!.length, 2);
        assert.strictEqual(schema.defaultSnippets![0].label, "Existing");
        assert.strictEqual(schema.defaultSnippets![1].label, "New");
    });

    test("throws when JSON pointer does not resolve", () => {
        const schema: Schema = { title: "test" };
        const snippets: Snippet[] = [{ location: "/nonexistent/path", label: "Bad", body: {} }];

        assert.throws(() => buildSchema(schema, snippets, "any-file"), /not found/);
    });

    test("does not mutate the original snippet array", () => {
        const schema: Schema = { title: "test" };
        const snippets: Snippet[] = [{ location: "", file: "./schemas/TD.schema.json", label: "Test", body: { x: 1 } }];
        const originalSnippet = deepClone(snippets[0]);

        buildSchema(schema, snippets, "./schemas/TD.schema.json");

        assert.deepStrictEqual(snippets[0], originalSnippet);
    });

    test("works with the actual snippets.json against TD schema", () => {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const tdSchema: Schema = deepClone(require(path.resolve(__dirname, "../../../schemas/TD.schema.json")));
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const snippets: Snippet[] = deepClone(require(path.resolve(__dirname, "../../../schemas/snippets.json")));

        assert.doesNotThrow(() => buildSchema(tdSchema, snippets, "./schemas/TD.schema.json"));

        const tdSnippets = snippets.filter((s) => !s.file || s.file === "./schemas/TD.schema.json");
        assert.ok(tdSnippets.length > 0, "TD schema should have matching snippets");
    });

    test("works with the actual snippets.json against TM schema", () => {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const tmSchema: Schema = deepClone(require(path.resolve(__dirname, "../../../schemas/TM.schema.json")));
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const snippets: Snippet[] = deepClone(require(path.resolve(__dirname, "../../../schemas/snippets.json")));

        assert.doesNotThrow(() => buildSchema(tmSchema, snippets, "./schemas/TM.schema.json"));

        const tmSnippets = snippets.filter((s) => !s.file || s.file === "./schemas/TM.schema.json");
        assert.ok(tmSnippets.length > 0, "TM schema should have matching snippets");
    });
});
