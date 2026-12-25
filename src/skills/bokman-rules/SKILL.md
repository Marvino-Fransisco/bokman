---
name: bokman-rules
description: Explain and fix a BKM violation (bokman architecture rules). Use when bokman check, ESLint or the editor reports a BKMnnn rule.
---

# bokman-rules

Every BKM message carries its own `Why:` and `Fix:`. The files below add a wrong and a right example; the examples show only what the rule checks.

- Never lower a severity, ignore a file or delete code under test to silence a rule.
- Many BKM028, BKM070 and BKM017 reports at once mean the project still has another layout: use the `legacy-refactor` skill.
- When a message and these files disagree, the installed package is newer or older than the skills: run `bokman setup` again.

| Rule | Topic |
| --- | --- |
| [BKM001](rules/BKM001.md) | Handlers expose handleAsync |
| [BKM002](rules/BKM002.md) | Queries implement Query<TInput, TOutput> |
| [BKM004](rules/BKM004.md) | Query implementations live in a postgresql queries folder |
| [BKM005](rules/BKM005.md) | One type per DTO file |
| [BKM006](rules/BKM006.md) | DTO type name matches the file name |
| [BKM007](rules/BKM007.md) | DTOs have no nested types |
| [BKM008](rules/BKM008.md) | Configuration is read only in configurations, registrations and hosts |
| [BKM009](rules/BKM009.md) | Options are *Options types in a configurations folder |
| [BKM010](rules/BKM010.md) | No hard-coded secrets |
| [BKM011](rules/BKM011.md) | Provider adapters are named <Provider><Capability> |
| [BKM012](rules/BKM012.md) | Contracts are technology-agnostic |
| [BKM013](rules/BKM013.md) | Controllers are served at /<module>/<controller> |
| [BKM014](rules/BKM014.md) | Action routes do not start with a literal |
| [BKM015](rules/BKM015.md) | No request or response DTOs in API |
| [BKM016](rules/BKM016.md) | No import aliases |
| [BKM017](rules/BKM017.md) | Application folders follow the standard layout |
| [BKM018](rules/BKM018.md) | A handler file holds one handler |
| [BKM019](rules/BKM019.md) | Work is awaited, not blocked on |
| [BKM020](rules/BKM020.md) | Promise-returning functions end with Async |
| [BKM021](rules/BKM021.md) | Async contract methods take an AbortSignal |
| [BKM022](rules/BKM022.md) | Database I/O is awaited |
| [BKM023](rules/BKM023.md) | Entities are created through create<Name> and are read-only outside their functions |
| [BKM024](rules/BKM024.md) | No string literals as arguments in API and Application |
| [BKM025](rules/BKM025.md) | Handlers and adapters stay inside their module |
| [BKM026](rules/BKM026.md) | Entities and database contexts stay inside their module |
| [BKM027](rules/BKM027.md) | Layers depend only on what they may use |
| [BKM028](rules/BKM028.md) | Types live in the folder their kind belongs to |
| [BKM029](rules/BKM029.md) | DTOs are used only on their own hop |
| [BKM030](rules/BKM030.md) | Repositories load and save one aggregate |
| [BKM031](rules/BKM031.md) | Outbound contracts that use domain entities are repositories |
| [BKM032](rules/BKM032.md) | Queries never write or lock |
| [BKM033](rules/BKM033.md) | Filter, sort, page and project in the database |
| [BKM034](rules/BKM034.md) | Entities extend BaseEntity |
| [BKM035](rules/BKM035.md) | One enum per file |
| [BKM036](rules/BKM036.md) | Use the enum from the innermost layer |
| [BKM037](rules/BKM037.md) | Infrastructure folders follow the standard layout |
| [BKM038](rules/BKM038.md) | Modules do not declare exceptions |
| [BKM039](rules/BKM039.md) | Domain errors are grouped by concept in an errors folder |
| [BKM040](rules/BKM040.md) | Tables are exported as <tableName>Table and live in the Postgres schema of their module |
| [BKM041](rules/BKM041.md) | Tables are named after their entity |
| [BKM042](rules/BKM042.md) | Check constraints are named ck_<table>_<description> |
| [BKM043](rules/BKM043.md) | Table schemas live in a postgresql configurations folder |
| [BKM044](rules/BKM044.md) | Mappers are pure to<Target> functions in a mappers folder |
| [BKM045](rules/BKM045.md) | Handlers do not return domain entities or query results |
| [BKM046](rules/BKM046.md) | Only workers switch the current user |
| [BKM047](rules/BKM047.md) | Background work is a worker in api/workers of its module |
| [BKM048](rules/BKM048.md) | Infrastructure declares no interfaces |
| [BKM049](rules/BKM049.md) | Infrastructure data types are limited to options and provider contracts |
| [BKM050](rules/BKM050.md) | An infrastructure type serves one module |
| [BKM051](rules/BKM051.md) | Controllers receive their dependencies through their factory |
| [BKM052](rules/BKM052.md) | Tests mirror the code they test, one suite per file |
| [BKM053](rules/BKM053.md) | Controller actions answer through one response helper |
| [BKM054](rules/BKM054.md) | Access is decided by permissions, never by role names |
| [BKM055](rules/BKM055.md) | Raw SQL is a constant in a sql folder and takes values only as parameters |
| [BKM056](rules/BKM056.md) | Adapters, handlers and workers declare no helper functions |
| [BKM057](rules/BKM057.md) | Log messages carry no passwords, tokens, secrets, codes or emails |
| [BKM058](rules/BKM058.md) | Entity properties with high-risk names use a value object |
| [BKM059](rules/BKM059.md) | Value objects add a rule, normalization or behavior |
| [BKM061](rules/BKM061.md) | Every column searched by trigram similarity has a trigram index |
| [BKM062](rules/BKM062.md) | Column lengths come from domain constants |
| [BKM063](rules/BKM063.md) | The domain checks every length it declares |
| [BKM064](rules/BKM064.md) | Every endpoint declares who may call it |
| [BKM065](rules/BKM065.md) | Module facades only hand the call to a handler |
| [BKM066](rules/BKM066.md) | A module exposes one facade implementing all its contracts |
| [BKM067](rules/BKM067.md) | Source files contain no comments |
| [BKM068](rules/BKM068.md) | A file implements one Query |
| [BKM069](rules/BKM069.md) | The current time comes from Clock |
| [BKM070](rules/BKM070.md) | Domain holds one folder per aggregate, shared and services |
| [BKM071](rules/BKM071.md) | Only an aggregate creates and changes its child entities |
| [BKM072](rules/BKM072.md) | A domain service is one stateless function over several aggregate roots |
| [BKM073](rules/BKM073.md) | Aggregates refer to each other by id |
| [BKM074](rules/BKM074.md) | Repositories only load roots to change them, add, save, remove and clean up |
| [BKM075](rules/BKM075.md) | Query handlers only read |
| [BKM076](rules/BKM076.md) | Business rules are checked in the domain |
| [BKM077](rules/BKM077.md) | An options schema rejects a missing or wrong value |
| [BKM078](rules/BKM078.md) | A query, its criteria and its parameter share one name |
| [BKM079](rules/BKM079.md) | A module implements only its own interfaces |
| [BKM080](rules/BKM080.md) | A column keeps the name of its property |
| [BKM081](rules/BKM081.md) | Outbound contracts are named after their role |
| [BKM082](rules/BKM082.md) | Outbound contracts declare only methods |
| [BKM083](rules/BKM083.md) | Every outbound contract is used by its module |
| [BKM084](rules/BKM084.md) | A serializers folder of a provider only reads and writes its wire format |
| [BKM085](rules/BKM085.md) | An external entity keeps the id of its source |
| [BKM086](rules/BKM086.md) | Repositories store the id and the audit stamps the entity carries |
| [BKM087](rules/BKM087.md) | A technical module uses no business module |
| [BKM088](rules/BKM088.md) | A transaction calls another module only where that module joins it |
| [BKM089](rules/BKM089.md) | An enumeration is stored by the name of its member |
