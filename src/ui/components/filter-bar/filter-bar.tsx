"use client";
import { Icon } from "../icon";
import { forwardRef } from "react";
import { resolveLoading, resolveLoadingClass } from "../../common/loading/resolver";
import { cn } from "../../util";
import { Button } from "../button";
import { Input } from "../input";
import { Select } from "../select";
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
      <Select
        aria-label="Value"
        placeholder="Choose a value"
        value={draft.value ?? ""}
        onValueChange={(value) => state.edit({ value })}
        options={(field.options ?? []).map((option) => ({ value: option.id, label: option.label }))}
      />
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
  (
    { loading, label = "Filters", fields, value, defaultValue, onValueChange, count, actions, className, ...props },
    ref,
  ) => {
    const state = useFilters({ fields, value, defaultValue, onValueChange });

    return (
      <div
        ref={ref}
        role="group"
        aria-label={label}
        className={cn(resolveLoadingClass(loading), "flex min-w-0 flex-col gap-2", className)}
        {...resolveLoading(loading)}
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
                <Icon name="plus" size={14} aria-hidden className="me-1" />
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
              <Select
                aria-label="Field"
                value={state.draft.field}
                onValueChange={state.pick}
                options={fields.map((field) => ({ value: field.key, label: field.label }))}
              />
              <Select
                aria-label="Condition"
                searchable={false}
                value={state.draft.operator}
                onValueChange={(operator) => state.edit({ operator: operator as FilterBarOperator })}
                options={state.operators.map((operator) => ({ value: operator, label: OPERATORS[operator] }))}
              />
              {valueInput(state)}
              <Button type="submit" disabled={!state.complete}>
                Add filter
              </Button>
            </form>
          </Popover>
          <ul className="contents">
            {state.filters.map((filter) => (
              <li key={filter.id} className="inline-flex animate-ui-pop-in items-center border border-border bg-base ps-2 text-sm">
                {describeFilter(filter, fields)}
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={"Remove filter: " + describeFilter(filter, fields)}
                  onClick={() => state.remove(filter.id)}
                >
                  <Icon name="x" size={14} aria-hidden />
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
