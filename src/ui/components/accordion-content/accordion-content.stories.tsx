import type { Meta, StoryObj } from "@storybook/react-vite";
import { Accordion } from "../accordion";
import { AccordionItem } from "../accordion-item";
import { AccordionTrigger } from "../accordion-trigger";
import { AccordionContent } from ".";

const meta = {
  component: AccordionContent,
  args: { children: "They set the price of every other asset." },
  decorators: [
    (Story) => (
      <Accordion type="single" collapsible defaultValue="rates">
        <AccordionItem value="rates">
          <AccordionTrigger>Why do rates matter?</AccordionTrigger>
          <Story />
        </AccordionItem>
      </Accordion>
    ),
  ],
} satisfies Meta<typeof AccordionContent>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
