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
- Settings are parsed once into a `<Name>Options` type in a `configurations` folder (BKM009) and validated at startup.
- A value that was committed is no longer secret: rotate it.
