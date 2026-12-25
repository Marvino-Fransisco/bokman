"use client";
import { Plus, X } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "../../util";
import { Button } from "../button";
import { Input } from "../input";
import { NativeSelect } from "../native-select";
import { Popover } from "../popover";
import { OPERATORS } from "./constants";
import { useFilters } from "./hook";
import { describeFilter } from "./resolver";
import type { FilterBarOperator, FilterBarProps } from "./type";

function valueInput(state: ReturnType<typeof useFilters>) {
  const { draft, field } = state;

  if (draft.operator === "isEmpty") {
    return null;
  }

  if (field?.type === "select") {
    return (
      <NativeSelect
        aria-label="Value"
        value={draft.value}
        onChange={(event) => state.edit({ value: event.target.value })}
      >
        <option value="">Choose a value</option>
        {(field.options ?? []).map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </NativeSelect>
    );
  }

  const type = field?.type === "number" ? "number" : "text";

  return (
    <>
      <Input
        type={type}
        aria-label={draft.operator === "between" ? "From" : "Value"}
        placeholder={draft.operator === "between" ? "From" : "Value"}
        value={draft.value}
        onChange={(event) => state.edit({ value: event.target.value })}
      />
      {draft.operator === "between" && (
        <Input
          type={type}
          aria-label="To"
          placeholder="To"
          value={draft.to}
          onChange={(event) => state.edit({ to: event.target.value })}
        />
      )}
    </>
  );
}

export const FilterBar = forwardRef<HTMLDivElement, FilterBarProps>(
  ({ label = "Filters", fields, value, defaultValue, onValueChange, count, actions, className, ...props }, ref) => {
    const state = useFilters({ fields, value, defaultValue, onValueChange });

    return (
      <div
        ref={ref}
        role="group"
        aria-label={label}
        className={cn("flex min-w-0 flex-col gap-2", className)}
        {...props}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Popover
            label="Add filter"
            align="start"
            open={state.open}
            onOpenChange={state.setOpen}
            trigger={
              <Button variant="outline" disabled={fields.length === 0}>
                <Plus size={14} aria-hidden className="me-1" />
                Filter
              </Button>
            }
          >
            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();

                if (state.complete) {
                  state.add();
                }
              }}
            >
              <NativeSelect
                aria-label="Field"
                value={state.draft.field}
                onChange={(event) => state.pick(event.target.value)}
              >
                {fields.map((field) => (
                  <option key={field.key} value={field.key}>
                    {field.label}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                aria-label="Condition"
                value={state.draft.operator}
                onChange={(event) => state.edit({ operator: event.target.value as FilterBarOperator })}
              >
                {state.operators.map((operator) => (
                  <option key={operator} value={operator}>
                    {OPERATORS[operator]}
                  </option>
                ))}
              </NativeSelect>
              {valueInput(state)}
              <Button type="submit" disabled={!state.complete}>
                Add filter
              </Button>
            </form>
          </Popover>
          <ul className="contents">
            {state.filters.map((filter) => (
              <li key={filter.id} className="inline-flex items-center border border-border bg-base ps-2 text-sm">
                {describeFilter(filter, fields)}
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={"Remove filter: " + describeFilter(filter, fields)}
                  onClick={() => state.remove(filter.id)}
                >
                  <X size={14} aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {count !== undefined && (
            <span role="status" className="me-auto text-muted tabular-nums">
              {count} {count === 1 ? "result" : "results"}
            </span>
          )}
          {state.filters.length > 0 && (
            <Button variant="ghost" onClick={state.clear}>
              Clear all
            </Button>
          )}
          {actions}
        </div>
      </div>
    );
  },
);
FilterBar.displayName = "FilterBar";
