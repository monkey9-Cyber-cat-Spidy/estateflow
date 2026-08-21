import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "warn",
        {
          selector:
            "JSXAttribute[name.name='style'] Literal[value=/^#[0-9a-fA-F]{3,8}$/]",
          message:
            "Use a Tailwind class or CSS variable token instead of a hardcoded hex colour.",
        },
        {
          selector:
            "JSXAttribute[name.name='style'] Literal[value=/^rgb\\(/]",
          message:
            "Use a Tailwind class or CSS variable token instead of rgb() colour literals.",
        },
        {
          selector:
            "JSXAttribute[name.name='style'] Literal[value=/^rgba\\(/]",
          message:
            "Use a Tailwind class or CSS variable token instead of rgba() colour literals.",
        },
        {
          selector:
            "JSXAttribute[name.name='style'] Literal[value=/^hsl\\(/]",
          message:
            "Use a Tailwind class or CSS variable token instead of hsl() colour literals.",
        },
        {
          selector:
            "JSXAttribute[name.name='style'] Literal[value=/^hsla\\(/]",
          message:
            "Use a Tailwind class or CSS variable token instead of hsla() colour literals.",
        },
        {
          selector:
            "JSXAttribute[name.name='style'] Literal[value=/^oklch\\(\\s*[0-9]/]",
          message:
            "Use a Tailwind class or CSS variable token instead of oklch() colour literals with numeric arguments.",
        },
      ],
    },
  },
];
