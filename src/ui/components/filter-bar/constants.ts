export const OPERATORS = {
  equals: "is",
  notEquals: "is not",
  contains: "contains",
  greaterThan: "is greater than",
  lessThan: "is less than",
  between: "is between",
  isEmpty: "is empty",
} as const;

export const FIELD_OPERATORS = {
  text: ["contains", "equals", "notEquals", "isEmpty"],
  number: ["equals", "notEquals", "greaterThan", "lessThan", "between", "isEmpty"],
  select: ["equals", "notEquals", "isEmpty"],
} as const;
