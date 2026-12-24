# TD-code

TD-code adds schema validation, completion and live previews for Web of Things Thing Descriptions (TDs) and Thing Models (TMs) in VS Code.

## Features

Open a `.td.json`, `.td.jsonld`, `.tm.json` or `.tm.jsonld` file to see the bundled `@editdor/viewer` beside the editor. The preview follows the active TD or TM and updates as you type, before saving. Incomplete JSON shows an error until the next valid edit. To reopen a closed preview, switch to another editor and back.

For each file with `td.json` or `td.jsonld` extension you will get intellisense code completion base on a modified version of the JSONSchema provided in the [W3C Thing Description](https://www.w3.org/TR/wot-thing-description/#json-schema-for-validation) specification page. VSCode will also validate your Thing Description following the rules described in the schema.

For example, in this animation you can see the code completion in action:

![code completion](images/tdWoTCode.gif)

TD-code provide also some useful code snippets to accelerate Thing Description setting up and design time.

![code snippet](images/tdWoTCodeSnip.gif)

## Release Notes

### 0.6.0

Live TD and TM previews with `@editdor/viewer`.

### 0.5.0

Support for 1.1 TD version.

### 0.4.0

Experimental support for Thing Models

### 0.3.0

Additional snippets for: events,properties,actions,securitySchema,and links

### 0.2.3

Update release notes

### 0.2.2

Fix TD JSONSchema location
Fix typos in the package description

### 0.2.1

Fix up minor publishing material

### 0.2.0

Initial release
