---
name: create-infrastructure
description: Create a provider adapter, repository, query or table schema of a module, or a technical module. Use before adding files to infrastructure or adding a connection several modules share.
---

# create-infrastructure

Check the technical modules in `modules` first (persistence, key-value, caching, messaging, email, object-storage): a capability that already exists there only needs a contract in your module and an adapter in its infrastructure that calls the `api/public` of the technical module. A project has no `platform` folder.

| What | Where |
| --- | --- |
| Postgres schema | `<module>Schema` in `infrastructure/postgresql/configurations/<module>.schema.ts`; every table and enum is created from it |
| Table | `infrastructure/postgresql/<aggregates>/configurations/<entity>.schema.ts` |
| Repository | `infrastructure/postgresql/<aggregates>/repositories` |
| Read model | `infrastructure/postgresql/<aggregates>/queries`, one `Query<TInput, TOutput>` per file |
| Raw SQL | a constant in `infrastructure/postgresql/<aggregates>/sql` |
| Provider of a module | `infrastructure/<provider>/<provider>-<capability>.ts`, or in `v<N>` when it uses wire types |
| Provider wire types | `infrastructure/<provider>/v1/dtos/{request,response}` |
| Script of a technology, such as Lua for Redis | a constant in `infrastructure/<technology>/scripts` |
| Connection or provider several modules use | a technical module: `modules/<capability>/api/public` for what adapters call, `modules/<capability>/infrastructure/<technology>` for its options and constants |

1. Write the contract in `application/<aggregate or common>/contracts/outbound`, or use the repository contract beside the root. Name it after the capability, never after the provider.
2. Return the contract from a factory: `createS3ObjectStorage(...): ObjectStorage`.
3. Pass typed options in. Only `configurations`, registrations and hosts read the environment.
4. Pass the `AbortSignal` on, and translate an expected provider failure to an `ErrorException` with the original as its cause.
5. Compose the adapter in the host or in `infrastructure/<module>.registration.ts`.

`bokman add firewall` writes the technical module `modules/key-value` and a complete module on Redis; read it as an example.

An adapter serves one module, declares no interface and has no helper functions.
