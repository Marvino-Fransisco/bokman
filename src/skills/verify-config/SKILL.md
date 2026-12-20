---
name: verify-config
description: Verify that no secret is committed in configuration or source and that no environment file is tracked. Run after adding or changing configuration.
---

# verify-config

```bash
bokman check config [dir]
```

It scans source, JSON, YAML, TOML, Dockerfiles and `.env.example` for passwords in connection strings and URIs, AWS keys and private keys (CFG001), and finds environment files tracked by Git (CFG002). It never opens a `.env` file. Tests are not scanned, and well-known local placeholders such as `postgres:postgres` are accepted.

- Secrets live in the environment: `.env` locally, a secret store elsewhere. `.env.example` lists every key with an empty or fake value.
- `bokman check env` names the keys of the local `.env` files that nothing reads, such as a misspelled one. It prints names and line numbers, never values, only warns, and skips a project without a `.env`. It searches the source for names, so check a key before you delete it.
- `bokman check env --list` prints every variable that options schemas and the code read, with its type, default and rules. `not validated` marks a variable read without a schema. It never opens `.env`.
- A schema that always passes hides a missing setting until it is used (BKM077): a required text is `z.string().min(1)`, a flag is `z.stringbool()`.
- Settings are parsed once into a `<Name>Options` type in a `configurations` folder (BKM009) and validated at startup.
- A value that was committed is no longer secret: rotate it.
