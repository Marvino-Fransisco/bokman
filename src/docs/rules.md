# bokman rules

## BKM001: Handlers expose handleAsync

**Why:** A handler in commands or queries is called through handleAsync; without it the file is not a handler or is not callable.

**Fix:** Return { handleAsync } from create<Name>Handler, or move the file out of commands or queries.

## BKM002: Queries implement Query<TInput, TOutput>

**Why:** Infrastructure queries are used through one shared contract.

**Fix:** Declare the return type Query<TInput, TOutput> on the factory, or move the file out of queries.

## BKM004: Query implementations live in a postgresql queries folder

**Why:** A read query is database code and lives with the module's infrastructure, in the folder of its aggregate.

**Fix:** Move it to modules/<module>/infrastructure/postgresql/<aggregate>/queries.

## BKM005: One type per DTO file

**Why:** A DTO file holds one contract so it is easy to find, review and change.

**Fix:** Move each extra type to its own file named after it. A provider wire type in infrastructure/<provider>/v<N>/dtos may keep helper schemas that are not exported.

## BKM006: DTO type name matches the file name

**Why:** The file name is how a DTO is found.

**Fix:** Rename the file to <kebab-name>.<kind>.ts or rename the type.

## BKM007: DTOs have no nested types

**Why:** A nested type hides a contract inside another contract.

**Fix:** Move the nested object type to its own file and reference it.

## BKM008: Configuration is read only in configurations, registrations and hosts

**Why:** Reading the environment all over the code hides keys and missing settings until runtime.

**Fix:** Parse the environment once in a configurations folder and pass typed options.

## BKM009: Options are *Options types in a configurations folder

**Why:** Options sit with the area that uses them.

**Fix:** Name the type <Name>Options in configurations/<name>.options.ts.

## BKM010: No hard-coded secrets

**Why:** A secret in source code stays in git history forever.

**Fix:** Load it from the environment through typed options and rotate the exposed value.

## BKM011: Provider adapters are named <Provider><Capability>

**Why:** The name shows which provider implements which capability.

**Fix:** Name the factory create<Provider><Capability> and the file after it.

## BKM012: Contracts are technology-agnostic

**Why:** A contract must survive a change of provider.

**Fix:** Name and shape the contract after the capability and keep provider types in infrastructure.

## BKM013: Controllers are served at /<module>/<controller>

**Why:** Every URL starts with the module and then names the controller, so a URL says who owns it and two modules never claim the same path. A controller named after its module is served at /<module>, and a controller name that starts with its module drops that part (firewall-bans in firewall is /firewall/bans). Another prefix duplicates or breaks that.

**Fix:** Use new Elysia({ prefix: "/<module>/<controller-name>" }), without repeating the module in the controller part, and mount the controller in the host without a prefix of its own. bokman fix writes the prefix.

## BKM014: Action routes do not start with a literal

**Why:** A literal first segment is a separate resource hidden inside an action.

**Fix:** Leave the route empty or start it with a parameter, and move the resource to its own controller.

## BKM015: No request or response DTOs in API

**Why:** Request and response DTOs are Application contracts shared by every entry point.

**Fix:** Move the DTO to application/<aggregate>/dtos/request or response.

## BKM016: No import aliases

**Why:** An alias hides which type is used.

**Fix:** Use the exported name; rename a clashing export instead of aliasing it.

## BKM017: Application folders follow the standard layout

**Why:** A fixed layout keeps logic in handlers and the domain, and gives Application the same aggregate folders as Domain.

**Fix:** Use application/<aggregate or common>/{commands,queries,constants,contracts/{inbound,outbound},dtos/{message,params,query,request,response,result},enumerations,mappers,permissions}.

## BKM018: A handler file holds one handler

**Why:** One file, one use case: the handler is easy to find and test.

**Fix:** Move other declarations to their own files and split a second handler.

## BKM019: Work is awaited, not blocked on

**Why:** A synchronous call blocks the event loop for every request.

**Fix:** Use the asynchronous version and await it.

## BKM020: Promise-returning functions end with Async

**Why:** The suffix tells callers to await the call.

**Fix:** Rename the function to <name>Async with its callers and implementations.

## BKM021: Async contract methods take an AbortSignal

**Why:** Callers must be able to cancel I/O.

**Fix:** Add signal?: AbortSignal to the contract and its implementations and pass it on.

## BKM022: Database I/O is awaited

**Why:** A statement nobody awaits runs late, or not at all, and its failure is lost.

**Fix:** Await or return the statement.

## BKM023: Entities are created through create<Name> and are read-only outside their functions

**Why:** No caller can write an entity property directly or skip the rules of its factory.

**Fix:** Mark every property readonly and export create<Name>; change state through functions of the entity that return a new one.

## BKM024: No string literals as arguments in API and Application

**Why:** Literals passed around drift apart and hide their meaning.

**Fix:** Move the literal to a constant in a constants folder and pass the constant. Files in constants, errors and configurations folders are not checked.

## BKM025: Handlers and adapters stay inside their module

**Why:** Other code uses the public API of a module, not its implementation.

**Fix:** Expose the operation through api/public.

## BKM026: Entities and database contexts stay inside their module

**Why:** Module state stays inside the module.

**Fix:** Return a Response DTO through api/public.

## BKM027: Layers depend only on what they may use

**Why:** Dependencies that point inward let a layer change without breaking the ones below it.

**Fix:** Add the operation to api/public, depend on a contract in contracts/outbound, or map domain types to DTOs.

## BKM028: Types live in the folder their kind belongs to

**Why:** A type is found from its kind.

**Fix:** Move it: constants to constants, enums to enumerations, controllers to api/http/controllers, and code to modules, shared-kernel or hosts. A platform folder becomes technical modules (connections and providers), the hosts (the HTTP pipeline) and shared-kernel/modules (what entry points share).

## BKM029: DTOs are used only on their own hop

**Why:** Each DTO kind belongs to one hop, so a change on one side never leaks to the other.

**Fix:** Map between kinds in a mapper and use each kind only on its hop.

## BKM030: Repositories load and save one aggregate

**Why:** A join or projection is a read model and belongs in a query.

**Fix:** Move the read to a Query that returns a Result.

## BKM031: Outbound contracts that use domain entities are repositories

**Why:** A contract that hands out entities under another name hides a second data access path.

**Fix:** Name it <Root>Repository next to its root, or move the read to a Query.

## BKM032: Queries never write or lock

**Why:** Queries only read, so they can be repeated and cached.

**Fix:** Move the statement to a repository.

## BKM033: Filter, sort, page and project in the database

**Why:** After the await every row is already in memory.

**Fix:** Move the filter, order, limit and projection into the statement.

## BKM034: Entities extend BaseEntity

**Why:** BaseEntity carries the id and the audit fields every entity needs.

**Fix:** Intersect the type with BaseEntity from shared-kernel/domain/entities, or extend it.

## BKM035: One enum per file

**Why:** One enum per file keeps enums easy to find.

**Fix:** Move each extra enum to its own file in the same enumerations folder.

## BKM036: Use the enum from the innermost layer

**Why:** One meaning has one enum, owned by the innermost layer.

**Fix:** Delete the outer enum and use the inner one.

## BKM037: Infrastructure folders follow the standard layout

**Why:** An adapter is found from its module, technology and aggregate.

**Fix:** Use infrastructure/<technology>/<aggregate>/{configurations,constants,enumerations,queries,repositories,scripts,sql}. A project has no platform folder: a connection or provider is a technical module in modules, and the HTTP pipeline belongs to its host.

## BKM038: Modules do not declare exceptions

**Why:** One exception with a typed catalog entry lets the HTTP layer map every failure the same way.

**Fix:** Throw new ErrorException(<Concept>Error.<reason>) from the shared kernel.

## BKM039: Domain errors are grouped by concept in an errors folder

**Why:** Errors of one responsibility stay together and keep stable public codes.

**Fix:** Export one <Concept>Error catalog of defineError(category, "<Module>.<Concept>.<Reason>", message) from errors/<concept>.error.ts.

## BKM040: Tables are exported as <tableName>Table and live in the Postgres schema of their module

**Why:** The export always tells which table it maps, and one schema per module shows who owns a table and keeps modules out of each other's data.

**Fix:** Name the export after the table, declare <module>Schema = snakeCase.schema("<module>") in infrastructure/postgresql/configurations/<module>.schema.ts and create every table and enum from it.

## BKM041: Tables are named after their entity

**Why:** The table name always matches the entity.

**Fix:** Use the snake_case plural of the entity in <entity>.schema.ts.

## BKM042: Check constraints are named ck_<table>_<description>

**Why:** A failing constraint says what it protects.

**Fix:** Rename the constraint and generate a migration.

## BKM043: Table schemas live in a postgresql configurations folder

**Why:** The mapping of an entity is always found in the same place.

**Fix:** Move it to infrastructure/postgresql/<aggregate>/configurations/<entity>.schema.ts, one table per file.

## BKM044: Mappers are pure to<Target> functions in a mappers folder

**Why:** Mappers only transform data; they do no I/O and make no decisions.

**Fix:** Export synchronous to<Target> functions from application/<aggregate>/mappers/<name>.mapper.ts and load data in the handler.

## BKM045: Handlers do not return domain entities or query results

**Why:** Returning internal types couples callers to the database shape.

**Fix:** Map to a Response in a mapper and return that.

## BKM046: Only workers switch the current user

**Why:** Code that calls runAs can act as any user.

**Fix:** Read the user through CurrentUser, or do the work in a message or job.

## BKM047: Background work is a worker in api/workers of its module

**Why:** A worker is an entry point like a controller and only calls the public API of its module.

**Fix:** Move it to api/workers/<name>.worker.ts and call the module through api/public.

## BKM048: Infrastructure declares no interfaces

**Why:** Contracts belong to Application or Domain so the dependency points inward.

**Fix:** Move the interface to application/<aggregate or common>/contracts/outbound.

## BKM049: Infrastructure data types are limited to options and provider contracts

**Why:** Data that crosses layers belongs in Application.

**Fix:** Move the type to application dtos, or to v<N>/dtos/{request,response} for a provider wire type.

## BKM050: An infrastructure type serves one module

**Why:** An adapter that reaches another module bypasses its public API.

**Fix:** Split the adapter per module, or call the other module through api/public from a handler. An adapter may call the api/public of a technical module.

## BKM051: Controllers receive their dependencies through their factory

**Why:** The factory parameters show in one place what a controller depends on.

**Fix:** Add the module interface to create<Name>Controller and remove the context dependency.

## BKM052: Tests mirror the code they test, one suite per file

**Why:** A test is found from its subject.

**Fix:** Use tests/<module>/{domain,application,infrastructure,api/public,api/http,api/workers,integration}/<subject>.test.ts, tests/hosts/<host> or tests/shared-kernel/<layer>.

## BKM053: Controller actions answer through one response helper

**Why:** A client parses every JSON reply the same way, and a file or a reply a third party dictates is named as the exception it is.

**Fix:** Return apiResponses.of(value) or apiResponses.empty(); fileResponses.download(file) or fileResponses.inline(file) for a file; rawResponses.empty(), text or json only when a third party dictates the reply, such as a webhook, and name that party as the value of raw in the route options. Use one helper per action and throw an ErrorException for failures.

## BKM054: Access is decided by permissions, never by role names

**Why:** Code that names a role breaks when roles are renamed or split.

**Fix:** Declare a permission in application/<aggregate>/permissions and check that.

## BKM055: Raw SQL is a constant in a sql folder and takes values only as parameters

**Why:** SQL assembled from strings invites injection and spreads statements across adapters.

**Fix:** Move the statement to a constant in a sql folder and pass values as parameters.

## BKM056: Adapters, handlers and workers declare no helper functions

**Why:** Helpers hide rules and computations where nobody looks for them and nothing else can reuse or test them.

**Fix:** Move a rule to the domain, mapping to a mapper, an I/O step to the outbound contract and a shared step to its own handler.

## BKM057: Log messages carry no passwords, tokens, secrets, codes or emails

**Why:** Logs are copied to places many people can read.

**Fix:** Log an identifier instead of the value.

## BKM058: Entity properties with high-risk names use a value object

**Why:** Emails, prices, currencies and URLs carry rules that a bare primitive does not enforce.

**Fix:** Use or create a value object for the property.

## BKM059: Value objects add a rule, normalization or behavior

**Why:** A value object that only wraps one value costs mapping code and protects nothing.

**Fix:** Add the invariant, normalization or behavior the value needs, or use the primitive.

## BKM061: Every column searched by trigram similarity has a trigram index

**Why:** A similarity search without a gin_trgm_ops index scans the whole table.

**Fix:** Add a gin index with gin_trgm_ops for the column in its schema.

## BKM062: Column lengths come from domain constants

**Why:** A length only the database knows turns long input into a failed save instead of a validation error.

**Fix:** Use a constant from a domain constants folder and check it in the domain.

## BKM063: The domain checks every length it declares

**Why:** A length that sizes a column but is never checked means the domain accepts values the column rejects.

**Fix:** Reject, cut or guard with the constant in an entity or value object, or delete it.

## BKM064: Every endpoint declares who may call it

**Why:** A forgotten permission looks the same as an endpoint open to every signed-in user.

**Fix:** Add access: hasPermission(X), authenticated or allowAnonymous to the route options or the controller guard.

## BKM065: Module facades only hand the call to a handler

**Why:** Logic in api/public is not covered by the handlers' tests and grows into a second application layer.

**Fix:** Give the operation one handler that does every step and make the facade member a single call to it.

## BKM066: A module exposes one facade implementing all its contracts

**Why:** One facade keeps the entry point of a module in one place.

**Fix:** Keep create<Module>Module in api/public/<module>.module.ts and one capability interface per other file.

## BKM067: Source files contain no comments

**Why:** Names and small functions explain intent without drifting from the code.

**Fix:** Remove the comment; use a descriptive name or extract a function.

## BKM068: A file implements one Query

**Why:** A query is one read model: one input, one result.

**Fix:** Split it into one file per Query, named after its read model.

## BKM069: The current time comes from Clock

**Why:** Code that reads the system clock cannot be tested at the moment that matters.

**Fix:** Inject Clock from the shared kernel and call now().

## BKM070: Domain holds one folder per aggregate, shared and services

**Why:** One folder with one root per aggregate shows what is changed and saved together.

**Fix:** Use domain/<plural-root>/<root>.entity.ts with <root>-repository.ts beside it and entities, value-objects, enumerations, errors, constants below it, or domain/shared or domain/services.

## BKM071: Only an aggregate creates and changes its child entities

**Why:** A child created or changed from outside skips the rules of the root.

**Fix:** Add a function to the root and call it.

## BKM072: A domain service is one stateless function over several aggregate roots

**Why:** With state, data access or several functions it turns into a second application layer.

**Fix:** Export one synchronous function that takes at least two roots.

## BKM073: Aggregates refer to each other by id

**Why:** An object reference loads, changes and saves two aggregates as one.

**Fix:** Store the id of the other root and move shared types to domain/shared.

## BKM074: Repositories only load roots to change them, add, save, remove and clean up

**Why:** Other reads are read models and belong in queries. A raw INSERT, UPDATE or MERGE in a repository changes rows without the root, so its rules are skipped.

**Fix:** Use get…, add, save, remove, delete… or purge…; move everything else to a Query. Replace a raw write by adding the root, or by loading it, calling its method and saving it.

## BKM075: Query handlers only read

**Why:** Callers rely on a query to change nothing, so it can be repeated, cached and called from a command.

**Fix:** Read through a Query; when the handler changes something, move it to commands.

## BKM076: Business rules are checked in the domain

**Why:** A rule checked in a handler is skipped by the next handler that changes the same data.

**Fix:** Move the check into the root, a value object or a domain service.

## BKM077: An options schema rejects a missing or wrong value

**Why:** A check that always passes lets the host start with an empty or wrong setting, and the error shows up later in a request or a job.

**Fix:** Use z.stringbool() for a flag, z.string().min(1) for a required text, z.string() instead of z.coerce.string(), and default or optional instead of catch.

## BKM078: A query, its criteria and its parameter share one name

**Why:** The shared name leads from a handler to its query, and an input type of its own keeps two queries from being taken for each other.

**Fix:** Name the file <name>.query.ts, its factory create<Name>Query and its input <Name>Criteria in dtos/query, also for a single id, and name a parameter that takes it <name> or <name>Query. A query without input takes void.

## BKM079: A module implements only its own interfaces

**Why:** An interface in api/public is what a module offers: others call it and its own module implements it. When another module implements it, the two depend on each other without an import showing it.

**Fix:** Let the module that owned the interface publish a message that the other one handles, move shared logic to a module below both, or move the flow to a module above both. Contracts of the shared kernel may be implemented.

## BKM080: A column keeps the name of its property

**Why:** A column under another name has to be looked up in the schema every time a query, an index or a migration names it.

**Fix:** Remove the name from the column so it follows the property, or rename the column in a migration.

## BKM081: Outbound contracts are named after their role

**Why:** Port says where an interface sits, not what it does; a role such as Store, Reader, Gateway, Queue or Sender tells a handler what it gets.

**Fix:** Rename the contract after its role, such as PaymentGateway or ReceiptStore, with its file.

## BKM082: Outbound contracts declare only methods

**Why:** A property on a contract is state an adapter has to keep, and a caller cannot await or cancel it.

**Fix:** Turn the property into a method, or move the data to a DTO the method returns.

## BKM083: Every outbound contract is used by its module

**Why:** A contract only infrastructure knows is no contract: nothing in the module depends on it, so it is dead code or a second way around the handlers.

**Fix:** Let a handler take the contract, or remove it with its adapter.

## BKM084: A serializers folder of a provider only reads and writes its wire format

**Why:** Mapping hidden in a serializer is not found where mappers are, and a wire format mixed with mapping changes for two reasons.

**Fix:** Keep serialize…, deserialize…, parse…, encode… and decode… functions in v<N>/serializers and move to<Target> functions to v<N>/mappers.

## BKM085: An external entity keeps the id of its source

**Why:** A copy of a record another system owns is found again by the id of that system; an id made here breaks the link.

**Fix:** Take id as a parameter of create<Name> and pass it on unchanged.

## BKM086: Repositories store the id and the audit stamps the entity carries

**Why:** An id, a creation date or a deletion date written by a repository is a change the root never made, so its rules and its events are skipped.

**Fix:** Set the value in a function of the root and store what the entity holds, such as deletedAt: order.deletedAt.

## BKM087: A technical module uses no business module

**Why:** A technical module offers one capability to every module; when it knows a business module, the two depend on each other and the capability cannot be reused.

**Fix:** Use the shared kernel or the api/public of another technical module, and let the business module call the technical one from its infrastructure.

## BKM088: A transaction calls another module only where that module joins it

**Why:** A call that opens its own connection commits or fails apart from the transaction around it, and half of the work stays when the other half is rolled back.

**Fix:** Let the owner declare the member as JoinsCallerTransaction<…> in its api/public after checking that it really uses the caller's transaction, or make the call before or after the transaction. Never remove or split a transaction to pass this rule.

## BKM089: An enumeration is stored by the name of its member

**Why:** A number in a column means nothing without the code, and it changes meaning when a member is inserted or reordered.

**Fix:** Declare the members as text, such as ["Draft", "Paid"] as const or Draft = "Draft", and store the column as text; a column that holds numbers needs a migration that also rewrites the rows.

## BKU001: A component folder is complete

**Why:** Every component is read the same way: index.ts exports it, type.ts holds its props, variants.ts its looks, the story shows it.

**Fix:** Create it with bokman add component <name>, or add the missing file and use the names index, type, variants, context, hook, resolver, constants, scale and <name>.stories, without folders inside

## BKU002: Variants live in variants.ts

**Why:** The looks of a component change in one place and can be reused without the component.

**Fix:** Move the cva call to variants.ts of the component

## BKU003: Library components forward their ref and have a displayName

**Why:** Forms, focus handling and tooltips need the DOM element, and React DevTools shows the name.

**Fix:** Write export const Name = forwardRef<Element, NameProps>(...) and Name.displayName = "Name"

## BKU004: Props are named after their component

**Why:** The props of a component are found by its name, and a library component keeps them in type.ts.

**Fix:** Name the type <Component>Props; in the library move every type to type.ts

## BKU005: Colors come from design tokens

**Why:** Tokens give every screen the same colors in light and dark mode; a fixed color breaks one of them.

**Fix:** Use a token such as bg-muted, text-success or var(--chart-1), or add a token to the theme

## BKU006: Controls come from the UI library

**Why:** A raw control misses the focus ring, the sizes and the error state every other control has.

**Fix:** Import the component from bokman-ui/<name>; run bokman add ui when the project does not have it

## BKU007: One exported component per file

**Why:** A component is found by its file name and changed without touching another one.

**Fix:** Move the other component to its own file

## BKU008: Class names are joined with cn

**Why:** cn lets a later class replace an earlier one; text joined by hand keeps both and the result depends on CSS order.

**Fix:** Write className={cn(base, condition && extra, className)}

## BKU009: Routes only compose views

**Why:** A route that holds state or loads data cannot be reused or tested without Next.js.

**Fix:** Move the code to a view in src/modules/<module>/views and render it in the route

## BKU010: Modules are used through their index

**Why:** A module can change its inside when nothing outside imports its files.

**Fix:** Export it from src/modules/<module>/index.ts and import @/modules/<module>

## BKU011: "use client" is there when it is needed

**Why:** Hooks, event handlers and Radix only run in the browser; a directive without them sends code to the browser for nothing.

**Fix:** Add "use client" as the first line of a file with hooks, event handlers or a radix-ui import, or remove it

## BKU012: Requests live in the api folder of a module

**Why:** The address, the types and the error handling of an endpoint are written once.

**Fix:** Move the request to src/modules/<module>/api and call that function

## BKU013: File and folder names are kebab-case

**Why:** Names that differ only in case break on Linux, and one style makes a file easy to guess.

**Fix:** Rename it, such as series-chart.tsx

## BKU014: Inline styles only set CSS variables

**Why:** An inline style beats every class, so variants, dark mode and className no longer work.

**Fix:** Use classes, or pass the number as a variable: style={{ "--width": value }}

## BKU015: A context is made in context.ts and read in hook.ts

**Why:** The shared state of a component has one definition and one hook that checks it, so nobody reads a missing context.

**Fix:** Put createContext in context.ts, its value type in type.ts and useContext in hook.ts, and call that hook

## BKU016: A component is used through its index

**Why:** A component can change its files when nothing outside its folder imports them.

**Fix:** Import ../<name>, export what others need from its index.ts, and keep only exports in index.ts

## BKU017: A component has one entry point, its index.ts

**Why:** A project that only knows the public API keeps working when the inside of a component changes.

**Fix:** Import from "bokman-ui/<name>"; in the library export the component, its props and what projects need by name from index.ts, and keep nothing else there

## BKU018: Shared UI files belong in a named folder under common

**Why:** Keeping each shared concern together makes its types and variants easy to find.

**Fix:** Use common/<name>/<file>, for example common/radius/variants.ts and common/radius/type.ts

## BKU019: A story file shows its own component

**Why:** The story is where a component is seen, clicked and measured in every state; an empty story file leaves the component unchecked.

**Fix:** Import the component from ".", set component: <Name> on the default export and export one story per variant and state
