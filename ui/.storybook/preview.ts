import type { Preview } from "@storybook/react-vite";
import "./theme.css";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: { a11y: { test: "error" } },
  globalTypes: {
    theme: {
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: ["system", "light", "dark"],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "system" },
  decorators: [
    (Story, { globals }) => {
      document.documentElement.style.colorScheme = globals["theme"] === "system" ? "light dark" : globals["theme"];

      return Story();
    },
  ],
};

export default preview;
