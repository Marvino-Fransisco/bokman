---
name: bokman-check
description: Run and read the bokman checks (architecture, quality, style and types). Use after every code change and before saying a change is done.
---

# bokman-check

```bash
bokman check [dir]
```

It lints the project, runs its TypeScript compiler and, when the project has a Prettier config, checks the format (`bokman format` fixes it), then ends with `CHECK OK` or `CHECK FAILED`. Warnings come from groups in `report` mode and do not fail the check; errors do.

- Fix the cause in the code. Never turn a group down, add an ignore or delete a test to get `CHECK OK`. Inline `eslint-disable` comments have no effect.
- Do not add warnings to a project in `report` mode: compare the count before and after your change.
- `bokman format` also adds the blank lines that `padding-line-between-statements` asks for: around blocks, declarations and statements of several lines, and before `return`.
- `eslint . --fix` fixes imports, braces and shorthand.
- Say which checks you ran and what they printed. When the command is missing, run `bokman setup` or the `lint` script of the project.
