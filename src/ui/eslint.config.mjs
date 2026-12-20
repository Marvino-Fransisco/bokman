import { react } from "../../dist/index.js";

const config = react({
  root: import.meta.dirname,
  architecture: "strict",
  sonar: "strict",
  style: "strict",
});

export default [
  ...config,
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            'Identifier[name="useEffect"], MemberExpression[property.value="useEffect"], ObjectPattern > Property[key.value="useEffect"], ImportSpecifier[imported.value="useEffect"]',
          message: "Bokman UI disallows useEffect. Prefer derived state, event handlers or callback refs.",
        },
      ],
    },
  },
];
