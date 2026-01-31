const eslint = require("@eslint/js");
const tseslint = require("@typescript-eslint/eslint-plugin");
const prettier = require("eslint-plugin-prettier");
const security = require("eslint-plugin-security");
const parser = require("@typescript-eslint/parser");

module.exports = [
    eslint.configs.recommended,
    {
        files: ["src/**/*.ts"],
        plugins: {
            "@typescript-eslint": tseslint,
            prettier,
            security,
        },
        languageOptions: {
            parser: parser,
            globals: {
                console: true,
                setTimeout: true,
                performance: true,
                process: true,
                Buffer: true,
                URL: true,
                __dirname: true,
                require: true,
                fetch: true,
                RequestInit: true,
                fhir4: true,
                DOMException: true,
                clearTimeout: true,
                AbortController: true,
            },
        },
        rules: {
            "no-unused-vars": "off",
            "@typescript-eslint/no-unused-vars": [
                "error",
                { argsIgnorePattern: "^_", varsIgnorePattern: "^_", varsIgnorePattern: "^enum$" },
            ],
            "prettier/prettier": "error",
            "security/detect-object-injection": "warn",
            "security/detect-unsafe-regex": "warn",
            "security/detect-buffer-noassert": "warn",
            "security/detect-eval-with-expression": "warn",
            "security/detect-non-literal-require": "warn",
            "security/detect-possible-timing-attacks": "warn",
            "security/detect-pseudoRandomBytes": "warn",
            "security/detect-new-buffer": "warn",
            "security/detect-disable-mustache-escape": "warn",
            "security/detect-no-csrf-before-method-override": "warn",
            "security/detect-non-literal-fs-filename": "warn",
            "security/detect-non-literal-regexp": "warn",
            "@typescript-eslint/no-explicit-any": "warn",
        },
    },
];
