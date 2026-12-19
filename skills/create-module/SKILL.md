---
name: create-module
description: Create a new business module with its first aggregate, public API, handler and tests. Use instead of creating module folders by hand.
---

# create-module

```bash
bokman add module <name> --aggregate <root> [--dry-run]
```

Run it from the folder that holds `modules`. It writes the module definition, the public interface and facade, the root with its repository contract and errors, one create handler with its DTOs and mapper, and two tests. It changes nothing when a file already exists.

The command needs the shared kernel. In an existing project without one, run `bokman add kernel` first; it keeps files that already exist.

Then:

1. Replace the sample `name` property with the real fields and rules.
2. Implement the repository with `create-infrastructure`.
3. Call `compose<Name>Module` in the host.
4. Add a controller in `api/http/controllers` that calls the public interface.
5. Run `bokman check` and the tests.

Two modules never import each other. Let one publish a message, or move the shared type to the shared kernel. Name a module in the singular, after the business and not after a technology.
