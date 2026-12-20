import type { Meta, StoryObj } from "@storybook/react-vite";
import { Accordion } from "../accordion";
import { AccordionContent } from "../accordion-content";
import { AccordionItem } from "../accordion-item";
import { AccordionTrigger } from ".";

const meta = {
  component: AccordionTrigger,
  args: { children: "Why do rates matter?" },
  decorators: [
    (Story) => (
      <Accordion type="single" collapsible defaultValue="rates">
        <AccordionItem value="rates">
          <Story />
          <AccordionContent>They set the price of every other asset.</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  ],
} satisfies Meta<typeof AccordionTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
