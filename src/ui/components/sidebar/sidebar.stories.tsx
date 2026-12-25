import type { Meta } from "@storybook/react-vite";
import { Sidebar } from ".";
import { SidebarProvider } from "../sidebar-provider";
import { SidebarTrigger } from "../sidebar-trigger";
import { SidebarHeader } from "../sidebar-header";
import { SidebarContent } from "../sidebar-content";
import { SidebarGroup } from "../sidebar-group";
import { SidebarLink } from "../sidebar-link";
import { SidebarFooter } from "../sidebar-footer";
import { Navbar } from "../navbar";
import { NavbarBrand } from "../navbar-brand";
import { NavbarContent } from "../navbar-content";
import { NavbarLink } from "../navbar-link";
import { Card } from "../card";
import { Dialog } from "../dialog";
import { Button } from "../button";
import { Select } from "../select";
import { Tooltip } from "../tooltip";
import { Tabs } from "../tabs";
import { DataTable } from "../data-table";
import { SegmentedControl } from "../segmented-control";
import { SegmentedControlItem } from "../segmented-control-item";

export default { component: Sidebar } satisfies Meta<typeof Sidebar>;
export const Default = () => (
  <SidebarProvider>
    <SidebarTrigger />
    <Sidebar collapsible>
      <SidebarHeader>Workspace</SidebarHeader>
      <SidebarContent>
        <SidebarGroup label="Markets">
          <SidebarLink href="#home" active icon="home">
            Home
          </SidebarLink>
          <SidebarLink href="#orders" icon="receipt">
            Orders
          </SidebarLink>
          <SidebarLink href="#stock" icon="box">
            Stock
          </SidebarLink>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>Account</SidebarFooter>
    </Sidebar>
  </SidebarProvider>
);

const cities = Array.from({ length: 12 }, (_, index) => ({ id: String(index), city: "City " + (index + 1), count: index * 3 }));

export const AppShell = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="bg-background">
      <Navbar sticky className="border-b border-border px-4">
        <NavbarBrand>Brand</NavbarBrand>
        <NavbarContent>
          <NavbarLink href="#shop" active>
            Shop
          </NavbarLink>
          <NavbarLink href="#reports">Reports</NavbarLink>
        </NavbarContent>
      </Navbar>
      <SidebarProvider>
        <Sidebar collapsible>
          <SidebarHeader>Workspace</SidebarHeader>
          <SidebarContent>
            <SidebarGroup label="Catalogue">
              <SidebarLink href="#products" active icon="box">
                Products
              </SidebarLink>
              <SidebarLink href="#stock" icon="layers">
                Stock
              </SidebarLink>
            </SidebarGroup>
            <SidebarGroup label="Sales">
              <SidebarLink href="#orders" icon="receipt">
                Orders
              </SidebarLink>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>Account</SidebarFooter>
        </Sidebar>
        <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <SidebarTrigger />
            <SegmentedControl aria-label="Period" defaultValue="week">
              <SegmentedControlItem value="day">Day</SegmentedControlItem>
              <SegmentedControlItem value="week">Week</SegmentedControlItem>
              <SegmentedControlItem value="month">Month</SegmentedControlItem>
            </SegmentedControl>
            <Tooltip content="Opens a dialog with a select inside">
              <span>
                <Dialog trigger={<Button>New order</Button>} title="New order" description="Pick a product.">
                  <Select
                    aria-label="Product"
                    placeholder="Choose a product"
                    options={[
                      { value: "a", label: "Original" },
                      { value: "b", label: "Spicy" },
                    ]}
                  />
                </Dialog>
              </span>
            </Tooltip>
          </div>
          <Tabs
            label="Sections"
            items={[
              { value: "overview", label: "Overview", content: <Card interactive>Overview card</Card> },
              { value: "stock", label: "Stock levels", content: <Card>Stock card</Card> },
              { value: "log", label: "Log", content: <Card variant="muted">Log card</Card> },
            ]}
          />
          <DataTable
            label="Cities"
            defaultPageSize={12}
            columns={[
              { key: "city", label: "City" },
              { key: "count", label: "Count" },
            ]}
            rows={cities}
          />
          {cities.map((row) => (
            <Card key={row.id}>{row.city}</Card>
          ))}
        </main>
      </SidebarProvider>
    </div>
  ),
};
