import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccordionContent } from "../accordion-content";
import { AccordionItem } from "../accordion-item";
import { AccordionTrigger } from "../accordion-trigger";
import { Accordion } from ".";

const meta = {
  component: Accordion,
  args: {
    type: "single",
    collapsible: true,
    children: (
      <>
        <AccordionItem value="rates">
          <AccordionTrigger>Why do rates matter?</AccordionTrigger>
          <AccordionContent>They set the price of every other asset.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="gold">
          <AccordionTrigger>When does gold rise?</AccordionTrigger>
          <AccordionContent>Mostly when real yields fall.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="closed" disabled>
          <AccordionTrigger>Not available yet</AccordionTrigger>
          <AccordionContent>Nothing here.</AccordionContent>
        </AccordionItem>
      </>
    ),
  },
} satisfies Meta<typeof Accordion>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Open: Story = { args: { type: "single", defaultValue: "rates" } };
export const Multiple: Story = { args: { type: "multiple", defaultValue: ["rates", "gold"] } };
