# TD-code

TD-code is a simple VS Code extension that adds W3C Thing Description JSON Schema and some code snippets for `td.json` and `td.jsonld` files (and their TM counterparts).

## Features

For each TD file with `td.json` or `td.jsonld` or TM with `.tm.json` or `tm.jsonld` extension you will get intellisense code completion base on a modified version of the JSON Schema provided in the [W3C Thing Description](https://www.w3.org/TR/wot-thing-description/#json-schema-for-validation) specification page. VS Code will also validate your Thing Description following the rules described in the schema.  

For example, in this animation you can see the code completion in action:

![code completion](images/tdWoTCode.gif)

TD-code provide also some useful code snippets to accelerate Thing Description setting up and design time.

![code snippet](images/tdWoTCodeSnip.gif)

## Release Notes

### 0.5.1

Update of dependencies and tests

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
