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

import * as assert from "assert";

import { isThingDocument } from "../../extension";

suite("Viewer activation", () => {
  test("accepts TD and TM documents in JSON and JSON-LD", () => {
    for (const name of [
      "lamp.td.json",
      "lamp.td.jsonld",
      "lamp.tm.json",
      "lamp.tm.jsonld",
      "LAMP.TD.JSON",
    ]) {
      assert.ok(isThingDocument(name), name);
    }
  });

  test("ignores unrelated documents and partial suffixes", () => {
    for (const name of [
      "lamp.json",
      "lamp.jsonld",
      "nottd.json",
      "lamp.tm.json.bak",
      "lamp.td.jsonc",
    ]) {
      assert.ok(!isThingDocument(name), name);
    }
  });
});
