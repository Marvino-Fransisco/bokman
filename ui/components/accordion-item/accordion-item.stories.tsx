import type { Meta, StoryObj } from "@storybook/react-vite";
import { Accordion } from "../accordion";
import { AccordionContent } from "../accordion-content";
import { AccordionTrigger } from "../accordion-trigger";
import { AccordionItem } from ".";

const meta = {
  component: AccordionItem,
  args: {
    value: "rates",
    children: (
      <>
        <AccordionTrigger>Why do rates matter?</AccordionTrigger>
        <AccordionContent>They set the price of every other asset.</AccordionContent>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <Accordion type="single" collapsible defaultValue="rates">
        <Story />
      </Accordion>
    ),
  ],
} satisfies Meta<typeof AccordionItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { value: "gold", disabled: true } };
