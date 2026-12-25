export type Source = { path: string; code: string; also?: Record<string, string> };
export type Case = { bad: Source; good: Source };

const source = (path: string, code: string, also?: Record<string, string>): Source => ({
  path,
  code,
  ...(also ? { also } : {}),
});
const of = (path: string, bad: string, good: string, also?: Record<string, string>): Case => ({
  bad: source(path, bad, also),
  good: source(path, good, also),
});
const moved = (badPath: string, goodPath: string, code: string, also?: Record<string, string>): Case => ({
  bad: source(badPath, code, also),
  good: source(goodPath, code, also),
});

const app = "modules/order/application/orders";
const domain = "modules/order/domain/orders";
const pg = "modules/order/infrastructure/postgresql/orders";
const http = "modules/order/api/http/controllers/order.controller.ts";
const pub = "modules/order/api/public";
const handler = app + "/commands/cancel-order.handler.ts";
const reader = app + "/queries/get-order.handler.ts";
const route = (action: string, options = "{}") =>
  `export const createOrderController = (orders: OrderModule) => new Elysia({ prefix: "/order" }).get("/:id", ${action}, ${options});`;

export const cases: Record<string, Case> = {
  BKM001: of(
    handler,
    "export const createCancelOrderHandler = () => ({ execute: async () => {} });",
    "export const createCancelOrderHandler = () => ({ handleAsync: async () => {} });",
  ),
  BKM002: of(
    pg + "/queries/search-orders.query.ts",
    "export function createSearchOrdersQuery() { return {}; }",
    "export function createSearchOrdersQuery(): Query<A, B> { return {}; }",
  ),
  BKM004: moved(
    app + "/queries/search.query.ts",
    pg + "/queries/search.query.ts",
    "export function createSearchQuery(): Query<A, B> { return {}; }",
  ),
  BKM005: of(
    app + "/dtos/request/create-order.request.ts",
    "export type CreateOrderRequest = { a: string }; export type Tag = string;",
    "export type CreateOrderRequest = { a: string };",
  ),
  BKM006: of(
    app + "/dtos/request/create-order.request.ts",
    "export type OrderRequest = { a: string };",
    "export type CreateOrderRequest = { a: string };",
  ),
  BKM007: of(
    app + "/dtos/request/create-order.request.ts",
    "export type CreateOrderRequest = { paging: { page: number } };",
    "export type CreateOrderRequest = { paging: Paging };",
  ),
  BKM008: moved(
    app + "/commands/a.handler.ts",
    "hosts/api/http/configurations/http.options.ts",
    "export const port = process.env.PORT;",
  ),
  BKM009: moved(
    "modules/order/infrastructure/smtp/mail.ts",
    "modules/order/infrastructure/smtp/configurations/smtp.options.ts",
    "export type SmtpOptions = { host: string };",
  ),
  BKM010: of("hosts/api/http/a.ts", 'const apiKey = "s3cret";', "const apiKey = options.apiKey;"),
  BKM011: of(
    "modules/order/infrastructure/s3/s3-object-storage.ts",
    'import type { ObjectStorage } from "../../application/common/contracts/outbound/object-storage"; export function createStorage(): ObjectStorage { return {}; }',
    'import type { ObjectStorage } from "../../application/common/contracts/outbound/object-storage"; export function createS3ObjectStorage(): ObjectStorage { return {}; }',
  ),
  BKM012: of(
    app + "/contracts/outbound/object-storage.ts",
    "export interface S3Storage { putAsync(): void }",
    "export interface ObjectStorage { putAsync(): void }",
  ),
  BKM013: of(http, 'new Elysia({ prefix: "/api/orders" });', 'new Elysia({ prefix: "/order" });'),
  BKM014: of(http, 'app.get("/me", run);', 'app.get("/:id", run);'),
  BKM015: moved(
    "modules/order/api/http/request/a.request.ts",
    app + "/dtos/request/a.request.ts",
    "export type ARequest = { a: string };",
  ),
  BKM016: of("hosts/api/http/a.ts", 'import { a as b } from "x";', 'import { a } from "x";'),
  BKM017: moved(app + "/services/a.ts", app + "/commands/a.ts", "export const a = 1;", {
    [domain + "/order.entity.ts"]: "",
  }),
  BKM018: of(
    handler,
    "export const createAHandler = () => ({}); export type Command = { a: string };",
    "export const createAHandler = () => ({});",
  ),
  BKM019: of("hosts/api/a.ts", 'readFileSync("a");', 'await readFile("a");'),
  BKM020: of("hosts/worker/a.ts", "export async function count() {}", "export async function countAsync() {}"),
  BKM021: of(
    domain + "/order-repository.ts",
    "export interface OrderRepository { getAsync(id: string): Promise<Order> }",
    "export interface OrderRepository { getAsync(id: string, signal?: AbortSignal): Promise<Order> }",
  ),
  BKM022: of(
    pg + "/repositories/order-repository.ts",
    "async () => { db.insert(a).values(b); };",
    "async () => { await db.insert(a).values(b); };",
  ),
  BKM023: of(
    domain + "/order.entity.ts",
    "export type Order = BaseEntity & { name: string };",
    "export type Order = BaseEntity & { readonly name: string }; export function createOrder() {}",
  ),
  BKM024: of(handler, 'fail("Order was not found");', "fail(OrderMessages.notFound);"),
  BKM025: of(
    "modules/shipping/application/common/commands/a.handler.ts",
    'import { createCancelOrderHandler } from "@/modules/order/application/orders/commands/cancel-order.handler";',
    'import type { OrderModule } from "@/modules/order/api/public/order-module";',
  ),
  BKM026: of(
    "modules/shipping/application/common/commands/a.handler.ts",
    'import type { Order } from "@/modules/order/domain/orders/order.entity";',
    'import type { OrderResponse } from "@/modules/order/application/orders/dtos/response/order.response";',
  ),
  BKM027: of(
    domain + "/order.entity.ts",
    'import { db } from "@/modules/persistence/api/public/database";',
    'import type { BaseEntity } from "@/shared-kernel/domain/entities/base.entity";',
  ),
  BKM028: of(handler, "const MAX_LENGTH = 3;", "const limit = OrderConstants.limit;"),
  BKM029: of(
    http,
    'import type { OrderResult } from "../../../application/orders/dtos/result/order.result";',
    'import type { OrderResponse } from "../../../application/orders/dtos/response/order.response";',
  ),
  BKM030: of(pg + "/repositories/a.ts", "db.select().from(a).leftJoin(b, c);", "db.select().from(a);"),
  BKM031: of(
    app + "/contracts/outbound/order-store.ts",
    'import type { Order } from "../../../../domain/orders/order.entity"; export interface OrderStore { findAsync(): Promise<Order> }',
    "export interface OrderStore { findAsync(): Promise<string> }",
  ),
  BKM032: of(pg + "/queries/a.query.ts", "db.update(a).set(b);", "db.select().from(a);"),
  BKM033: of(
    pg + "/queries/a.query.ts",
    "async () => { const rows = await db.select().from(a); return rows.filter(f); };",
    "async () => { const rows = await db.select().from(a).where(f); return rows; };",
  ),
  BKM034: of(
    domain + "/order.entity.ts",
    "export type Order = { readonly id: string };",
    "export type Order = BaseEntity & { readonly id: string };",
  ),
  BKM035: of(
    domain + "/enumerations/order-status.ts",
    "export type A = (typeof X)[number]; export type B = (typeof Y)[number];",
    "export type A = (typeof X)[number];",
  ),
  BKM036: {
    bad: source(app + "/enumerations/order-status.ts", "export enum OrderStatus { A }", {
      [domain + "/enumerations/order-status.ts"]: "export enum OrderStatus { A }",
    }),
    good: source(app + "/enumerations/order-sort.ts", "export enum OrderSort { A }", {
      [domain + "/enumerations/order-status.ts"]: "export enum OrderStatus { A }",
    }),
  },
  BKM037: moved("modules/order/infrastructure/helpers/a.ts", pg + "/queries/a.ts", "export const a = 1;", {
    [domain + "/order.entity.ts"]: "",
  }),
  BKM038: of(
    domain + "/errors/order.error.ts",
    "class OrderError extends Error {}",
    "throw new ErrorException(OrderError.notFound);",
  ),
  BKM039: of(
    domain + "/errors/order.error.ts",
    'export const OrderError = { a: defineError("NotFound", "not-found", "x") };',
    'export const OrderError = { a: defineError("NotFound", "Order.NotFound", "x") };',
  ),
  BKM040: of(
    pg + "/configurations/order.schema.ts",
    'export const items = pgTable("orders", {});',
    'import { orderSchema } from "../../configurations/order.schema"; export const ordersTable = orderSchema.table("orders", {});',
  ),
  BKM041: of(pg + "/configurations/order.schema.ts", 'pgTable("order", {});', 'pgTable("orders", {});'),
  BKM042: of(
    pg + "/configurations/order.schema.ts",
    'pgTable("orders", {}, () => [check("positive", x)]);',
    'pgTable("orders", {}, () => [check("ck_orders_positive", x)]);',
  ),
  BKM043: moved(pg + "/order.ts", pg + "/configurations/order.schema.ts", 'pgTable("orders", {});'),
  BKM044: of(
    app + "/mappers/order.mapper.ts",
    "export async function mapOrder() {}",
    "export function toOrderResponse() {}",
  ),
  BKM045: of(
    reader,
    'import type { OrderResult } from "../dtos/result/order.result"; export const createGetOrderHandler = () => ({ handleAsync: async (): Promise<OrderResult> => x });',
    'import type { OrderResponse } from "../dtos/response/order.response"; export const createGetOrderHandler = () => ({ handleAsync: async (): Promise<OrderResponse> => x });',
  ),
  BKM046: moved(handler, "modules/order/api/workers/a.worker.ts", "scope.runAs(user);"),
  BKM047: moved(
    "modules/order/infrastructure/jobs/expiry.ts",
    "modules/order/api/workers/expiry.worker.ts",
    "export const createExpiryWorker = () => {};",
  ),
  BKM048: moved(
    "modules/order/infrastructure/stripe/gateway.ts",
    app + "/contracts/outbound/gateway.ts",
    "export interface Gateway { a: string }",
  ),
  BKM049: moved(
    "modules/order/infrastructure/stripe/charge.ts",
    "modules/order/infrastructure/stripe/v1/dtos/request/stripe-charge.request.ts",
    "export type StripeChargeRequest = { a: string };",
  ),
  BKM050: of(
    pg + "/repositories/a.ts",
    'import { x } from "@/modules/firewall/domain/shared/constants/x";',
    'import { x } from "@/modules/order/domain/shared/constants/x";',
  ),
  BKM051: of(http, 'app.decorate("orders", orders);', 'new Elysia({ prefix: "/order" });'),
  BKM052: moved(
    "modules/order/domain/orders/order.test.ts",
    "tests/order/domain/order.test.ts",
    'describe("order", () => {});',
  ),
  BKM053: of(
    http,
    route("({ params }) => orders.getAsync(params.id)"),
    route("async ({ params }) => apiResponses.of(await orders.getAsync(params.id))"),
  ),
  BKM054: of(
    handler,
    'if (user.role === "admin") run();',
    "if (await users.hasPermissionAsync(OrderPermissions.manage)) run();",
  ),
  BKM055: of(
    pg + "/repositories/a.ts",
    "db.execute(sql.raw(text));",
    'import { OrderSql } from "../sql/order.sql"; db.execute(sql.raw(OrderSql.selectDue));',
  ),
  BKM056: of(
    handler,
    "const parse = () => 1; export const createAHandler = () => ({ handleAsync: async () => {} });",
    "export const createAHandler = () => ({ handleAsync: async () => {} });",
  ),
  BKM057: of("hosts/api/http/a.ts", "logger.info({ email });", "logger.info({ accountId });"),
  BKM058: of(
    domain + "/order.entity.ts",
    "export type Order = { readonly totalPrice: number };",
    "export type Order = { readonly totalPrice: Money };",
  ),
  BKM059: of(
    domain + "/value-objects/sku.ts",
    "export function createSku(value: string) { return value as Sku; }",
    "export function createSku(value: string) { if (!value) throw x; return value as Sku; }",
  ),
  BKM061: {
    bad: source(pg + "/queries/a.query.ts", "db.select().from(ordersTable).where(sql`${ordersTable.name} % ${term}`);"),
    good: source(
      pg + "/queries/a.query.ts",
      "db.select().from(ordersTable).where(sql`${ordersTable.name} % ${term}`);",
      {
        [pg + "/configurations/order.schema.ts"]: 'index("i").using("gin", t.name.op("gin_trgm_ops"))',
      },
    ),
  },
  BKM062: of(
    pg + "/configurations/order.schema.ts",
    'varchar("name", { length: 100 });',
    'import { NAME_MAX_LENGTH } from "@/shared-kernel/domain/constants/name"; varchar("name", { length: NAME_MAX_LENGTH });',
  ),
  BKM063: {
    bad: source(domain + "/constants/order.ts", "export const NAME_MAX_LENGTH = 3;"),
    good: source(domain + "/constants/order.ts", "export const NAME_MAX_LENGTH = 3;", {
      [domain + "/value-objects/name.ts"]: "if (a.length > NAME_MAX_LENGTH) throw x;",
    }),
  },
  BKM064: of(http, route("() => x"), route("() => x", "{ access: allowAnonymous }")),
  BKM065: of(
    pub + "/order.module.ts",
    "export const createOrderModule = (a, b) => ({ cancelAsync: async (r) => { await a.handleAsync(r); await b.handleAsync(r); } });",
    "export const createOrderModule = (a) => ({ cancelAsync: (r) => a.handleAsync(r) });",
  ),
  BKM066: of(
    pub + "/order-module.ts",
    "export const helper = 1;",
    "export interface OrderModule { cancelAsync(): void }",
  ),
  BKM067: of("hosts/api/http/a.ts", "// note\nconst a = 1;", 'const a = "// note";'),
  BKM068: of(
    pg + "/queries/a.query.ts",
    "export function createA(): Query<A, B> { return x; } export function createB(): Query<C, D> { return x; }",
    "export function createA(): Query<A, B> { return x; }",
  ),
  BKM069: of(handler, "const now = new Date();", "const now = clock.now();"),
  BKM070: moved(
    "modules/order/domain/entities/order.entity.ts",
    domain + "/order.entity.ts",
    "export type Order = BaseEntity;",
  ),
  BKM071: of(
    handler,
    'import { createOrderLine } from "../../../domain/orders/entities/order-line.entity";',
    'import { addLine } from "../../../domain/orders/order.entity";',
  ),
  BKM072: of(
    "modules/order/domain/services/ship-order.ts",
    'import type { Order } from "../orders/order.entity"; export async function shipOrder(order: Order) {}',
    'import type { Order } from "../orders/order.entity"; import type { Shipment } from "../shipments/shipment.entity"; export function shipOrder(order: Order, shipment: Shipment) {}',
  ),
  BKM073: of(
    "modules/order/domain/shipments/shipment.entity.ts",
    'import type { Order } from "../orders/order.entity";',
    'import type { Money } from "../shared/value-objects/money";',
  ),
  BKM074: of(
    domain + "/order-repository.ts",
    "export interface OrderRepository { existsAsync(): Promise<boolean> }",
    "export interface OrderRepository { getByIdAsync(): Promise<Order> }",
  ),
  BKM075: of(
    reader,
    'import type { OrderRepository } from "../../../domain/orders/order-repository";',
    'import type { Query } from "@/shared-kernel/application/contracts/outbound/query";',
  ),
  BKM077: of(
    "hosts/api/http/configurations/http.options.ts",
    "const schema = z.object({ API_URL: z.string(), LOCAL_ACCESS: z.coerce.boolean() });",
    "const schema = z.object({ API_URL: z.string().min(1), LOCAL_ACCESS: z.stringbool().default(false), NOTE: z.string().optional() });",
  ),
  BKM078: of(
    pg + "/queries/get-order.query.ts",
    "export function createGetOrderQuery(): Query<string, B> { return x; }",
    "export function createGetOrderQuery(): Query<GetOrderCriteria, B> { return x; }",
  ),
  BKM079: of(
    "modules/shipping/application/shipments/commands/order-runner.ts",
    'import type { OrderRunner } from "@/modules/order/api/public/order-runner"; export function createOrderRunner(): OrderRunner { return x; }',
    'import type { OrderModule } from "@/modules/order/api/public/order-module"; export function createShipHandler(orders: OrderModule) { return { handleAsync: async () => orders }; }',
    {
      "modules/order/api/public/order-runner.ts": "export interface OrderRunner {}",
      "modules/order/api/public/order-module.ts": "export interface OrderModule {}",
    },
  ),
  BKM076: of(
    handler,
    "throw new ErrorException(OrderError.shipped);",
    "throw new ErrorException(OrderError.missing);",
    {
      [domain + "/errors/order.error.ts"]:
        'export const OrderError = { shipped: defineError("BusinessRule", "Order.Shipped", "x"), missing: defineError("NotFound", "Order.Missing", "x") };',
    },
  ),
  BKM080: of(
    pg + "/configurations/order.schema.ts",
    'export const ordersTable = orderSchema.table("orders", { customerName: text("buyer") });',
    'export const ordersTable = orderSchema.table("orders", { customerName: text() });',
  ),
  BKM081: of(
    app + "/contracts/outbound/payment-gateway.ts",
    "export interface PaymentPort { chargeAsync(signal?: AbortSignal): Promise<void> }",
    "export interface PaymentGateway { chargeAsync(signal?: AbortSignal): Promise<void> }",
  ),
  BKM082: of(
    app + "/contracts/outbound/payment-gateway.ts",
    "export interface PaymentGateway { isLive: boolean }",
    "export interface PaymentGateway { isLiveAsync(signal?: AbortSignal): Promise<boolean> }",
  ),
  BKM083: {
    bad: source(app + "/contracts/outbound/payment-gateway.ts", "export interface PaymentGateway {}"),
    good: source(app + "/contracts/outbound/payment-gateway.ts", "export interface PaymentGateway {}", {
      [handler]:
        "export const createCancelOrderHandler = (payments: PaymentGateway) => ({ handleAsync: async () => payments });",
    }),
  },
  BKM084: of(
    "modules/order/infrastructure/stripe/v1/serializers/stripe-charge.ts",
    "export function toCharge(reply: unknown) { return reply; }",
    "export function parseCharge(reply: unknown) { return reply; }",
  ),
  BKM085: of(
    domain + "/order.entity.ts",
    "export type Order = ExternalEntity & { readonly name: string }; export function createOrder(name: string): Order { return { id: randomUUID(), name }; }",
    "export type Order = ExternalEntity & { readonly name: string }; export function createOrder(id: string, name: string): Order { return { id, name }; }",
  ),
  BKM086: of(
    pg + "/repositories/order-repository.ts",
    "async () => { await db.update(ordersTable).set({ deletedAt: clock.now() }); };",
    "async () => { await db.update(ordersTable).set({ deletedAt: order.deletedAt }); };",
  ),
  BKM087: of(
    "modules/persistence/infrastructure/postgresql/postgres.connection.ts",
    'import type { OrderModule } from "@/modules/order/api/public/order-module";',
    'import type { KeyValueModule } from "@/modules/key-value/api/public/key-value-module";',
  ),
  BKM088: {
    bad: source(
      handler,
      'import type { StockModule } from "@/modules/stock/api/public/stock-module"; export const createCancelOrderHandler = (unitOfWork: UnitOfWork, stock: StockModule) => ({ handleAsync: async () => unitOfWork.runAsync(async () => { await stock.releaseAsync(); }) });',
      { "modules/stock/api/public/stock-module.ts": "export interface StockModule { releaseAsync(): Promise<void> }" },
    ),
    good: source(
      handler,
      'import type { StockModule } from "@/modules/stock/api/public/stock-module"; export const createCancelOrderHandler = (unitOfWork: UnitOfWork, stock: StockModule) => ({ handleAsync: async () => unitOfWork.runAsync(async () => { await stock.releaseAsync(); }) });',
      {
        "modules/stock/api/public/stock-module.ts":
          "export interface StockModule { releaseAsync: JoinsCallerTransaction<() => Promise<void>> }",
      },
    ),
  },
  BKM089: of(
    domain + "/enumerations/order-status.ts",
    "export enum OrderStatus { Draft = 0, Paid = 1 }",
    'export const ORDER_STATUSES = ["Draft", "Paid"] as const; export type OrderStatus = (typeof ORDER_STATUSES)[number];',
  ),
};
