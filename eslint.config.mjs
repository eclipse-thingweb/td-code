import tseslint from "typescript-eslint";

export default tseslint.config(
    {
        files: ["src/**/*.ts"],
        extends: [tseslint.configs.recommended],
        rules: {
            "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
            curly: "warn",
            eqeqeq: "warn",
            "no-throw-literal": "warn",
            semi: "off",
        },
    },
    {
        ignores: ["out", "node_modules", ".vscode-test"],
    }
);
