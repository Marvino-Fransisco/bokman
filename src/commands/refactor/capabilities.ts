import ts from "typescript";
import type { Module } from "../structure/imports";

export type Capability = { id: string; files: string[]; users: string[] };

const TECHNOLOGIES: Record<string, readonly string[]> = {
  "blob-storage": ["@azure/storage-blob"],
  "cloud-storage": ["@google-cloud/storage"],
  email: ["nodemailer", "resend", "@sendgrid/mail", "postmark", "mailgun.js", "@aws-sdk/client-ses", "@react-email"],
  grpc: ["@grpc/grpc-js", "nice-grpc", "@connectrpc/connect"],
  "job-queue": ["bullmq", "bull", "bee-queue", "pg-boss", "agenda"],
  kafka: ["kafkajs", "@confluentinc/kafka-javascript", "@platformatic/kafka"],
  "language-model": ["openai", "@anthropic-ai/sdk", "@google/genai", "ai"],
  "minio-storage": ["minio"],
  mqtt: ["mqtt"],
  nats: ["nats", "@nats-io"],
  push: ["firebase-admin", "web-push", "expo-server-sdk"],
  "rabbit-mq": ["amqplib", "amqp-connection-manager", "rabbitmq-client", "@cloudamqp/amqp-client"],
  redis: ["redis", "@redis", "ioredis", "@upstash/redis", "iovalkey"],
  "s3-storage": ["@aws-sdk/client-s3", "@aws-sdk/lib-storage", "@aws-sdk/s3-request-presigner"],
  search: ["@elastic/elasticsearch", "@opensearch-project/opensearch", "meilisearch", "typesense", "algoliasearch"],
  sms: ["twilio", "@vonage/server-sdk"],
  sns: ["@aws-sdk/client-sns"],
  sqs: ["@aws-sdk/client-sqs"],
  stripe: ["stripe"],
  websocket: ["ws", "socket.io"],
};
const BUN: Record<string, string> = {
  redis: "redis",
  RedisClient: "redis",
  s3: "s3-storage",
  S3Client: "s3-storage",
};
const FROM_BUN = /^Bun\.(redis|RedisClient|s3|S3Client)$/;

const packageOf = (specifier: string) =>
  Object.keys(TECHNOLOGIES).find((name) =>
    TECHNOLOGIES[name]!.some((item) => specifier === item || specifier.startsWith(`${item}/`)),
  );

function fromBun(module: Module): string[] {
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === "bun"
    ) {
      const names = node.importClause?.namedBindings;
      if (names && ts.isNamedImports(names))
        for (const item of names.elements) found.push(BUN[(item.propertyName ?? item.name).text] ?? "");
    }
    const match = ts.isPropertyAccessExpression(node) ? FROM_BUN.exec(node.getText(module.source)) : null;
    if (match) found.push(BUN[match[1]!]!);
    ts.forEachChild(node, visit);
  };
  visit(module.source);
  return found.filter(Boolean);
}

const technologiesOf = (module: Module): string[] => [
  ...new Set([
    ...module.references.flatMap((item) => (item.target ? [] : (packageOf(item.specifier) ?? []))),
    ...fromBun(module),
  ]),
];

export function capabilitiesOf(
  modules: Module[],
  tables: ReadonlySet<string>,
  usesTables: ReadonlySet<string>,
): Capability[] {
  const found = new Map<string, Capability>();
  for (const module of modules)
    for (const name of technologiesOf(module)) {
      const id = tables.has(name) ? `${name}-capability` : name;
      const capability = found.get(id) ?? { id, files: [], users: [] };
      (usesTables.has(module.file) ? capability.users : capability.files).push(module.file);
      found.set(id, capability);
    }
  return [...found.values()].sort((a, b) => a.id.localeCompare(b.id));
}
