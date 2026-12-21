import type { Preview } from "@storybook/react-vite";
import "./theme.css";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    a11y: { test: "error" },
    viewport: {
      options: {
        mobile: { name: "Mobile", styles: { width: "320px", height: "800px" } },
        tablet: { name: "Tablet", styles: { width: "768px", height: "800px" } },
        desktop: { name: "Desktop", styles: { width: "1024px", height: "800px" } },
      },
    },
  },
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
