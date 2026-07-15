import type { Icon } from "@phosphor-icons/react";
import {
  Devices,
  Globe,
  ArrowsLeftRight,
  Plugs,
  PlugsConnected,
  Cube,
  Gear,
  ShieldCheck,
  Database,
  Stack,
  Lightning,
  HardDrives,
  MagnifyingGlass,
  Queue,
  Table,
  ChartLine,
} from "@phosphor-icons/react";

export type ConfigField =
  | { key: string; label: string; type: "select"; options: string[] }
  | { key: string; label: string; type: "number"; placeholder?: string }
  | { key: string; label: string; type: "text"; placeholder?: string };

export type CatalogItem = {
  key: string;
  label: string;
  icon: Icon;
  category: string;
  fields: ConfigField[];
};

export type CatalogGroup = {
  category: string;
  accent: string;
  soft: string;
  items: CatalogItem[];
};

const instances: ConfigField = { key: "instances", label: "Instances", type: "number", placeholder: "e.g. 3" };
const retryPolicy: ConfigField = {
  key: "retryPolicy",
  label: "Retry policy",
  type: "select",
  options: ["None", "Fixed interval", "Exponential backoff"],
};

export const CATALOG: CatalogGroup[] = [
  {
    category: "Traffic",
    accent: "var(--oct8-indigo)",
    soft: "var(--oct8-indigo-soft)",
    items: [
      {
        key: "client",
        label: "Client app",
        icon: Devices,
        category: "Traffic",
        fields: [
          { key: "platform", label: "Platform", type: "select", options: ["Web", "iOS", "Android", "Desktop"] },
          { key: "users", label: "Concurrent users", type: "number", placeholder: "e.g. 50000" },
        ],
      },
      {
        key: "cdn",
        label: "CDN",
        icon: Globe,
        category: "Traffic",
        fields: [
          { key: "provider", label: "Provider", type: "select", options: ["Cloudflare", "CloudFront", "Fastly", "Akamai"] },
          { key: "coverage", label: "Coverage", type: "select", options: ["Global", "Multi-region", "Single region"] },
          { key: "cacheTtl", label: "Edge cache TTL", type: "text", placeholder: "e.g. 5m" },
        ],
      },
      {
        key: "lb",
        label: "Load balancer",
        icon: ArrowsLeftRight,
        category: "Traffic",
        fields: [
          { key: "strategy", label: "Strategy", type: "select", options: ["Round robin", "Least connections", "IP hash", "Weighted"] },
          instances,
          { key: "healthCheck", label: "Health check", type: "select", options: ["HTTP", "TCP", "None"] },
        ],
      },
      {
        key: "gateway",
        label: "API gateway",
        icon: Plugs,
        category: "Traffic",
        fields: [
          { key: "apiStyle", label: "API style", type: "select", options: ["REST", "GraphQL", "gRPC", "WebSocket"] },
          { key: "rateLimit", label: "Rate limit", type: "text", placeholder: "e.g. 100 req/s per user" },
          { key: "authRequired", label: "Auth required", type: "select", options: ["Yes", "No"] },
        ],
      },
      {
        key: "websocket",
        label: "WebSocket",
        icon: PlugsConnected,
        category: "Traffic",
        fields: [
          { key: "protocol", label: "Protocol", type: "select", options: ["WebSocket", "SSE", "MQTT"] },
          { key: "maxConnections", label: "Max connections", type: "number", placeholder: "e.g. 100000" },
        ],
      },
    ],
  },
  {
    category: "Compute",
    accent: "var(--oct8-violet)",
    soft: "var(--oct8-violet-soft)",
    items: [
      {
        key: "service",
        label: "Service",
        icon: Cube,
        category: "Compute",
        fields: [
          instances,
          { key: "autoscaling", label: "Autoscaling", type: "select", options: ["None", "Horizontal", "Vertical"] },
          { key: "apiStyle", label: "API style", type: "select", options: ["REST", "GraphQL", "gRPC", "Internal"] },
        ],
      },
      {
        key: "worker",
        label: "Worker",
        icon: Gear,
        category: "Compute",
        fields: [
          instances,
          { key: "concurrency", label: "Concurrency", type: "number", placeholder: "e.g. 10" },
          retryPolicy,
        ],
      },
      {
        key: "auth",
        label: "Auth service",
        icon: ShieldCheck,
        category: "Compute",
        fields: [
          { key: "method", label: "Method", type: "select", options: ["JWT", "Session", "OAuth2", "API keys"] },
          { key: "mfa", label: "MFA", type: "select", options: ["Yes", "No"] },
        ],
      },
    ],
  },
  {
    category: "Data",
    accent: "var(--oct8-info)",
    soft: "var(--oct8-info-soft)",
    items: [
      {
        key: "sql",
        label: "SQL database",
        icon: Database,
        category: "Data",
        fields: [
          { key: "engine", label: "Engine", type: "select", options: ["PostgreSQL", "MySQL", "MariaDB", "CockroachDB"] },
          instances,
          { key: "replication", label: "Replication", type: "select", options: ["None", "Primary-replica", "Multi-primary"] },
          { key: "partitioning", label: "Partitioning", type: "select", options: ["None", "Range", "Hash", "List"] },
          { key: "shards", label: "Shards", type: "number", placeholder: "e.g. 4" },
        ],
      },
      {
        key: "nosql",
        label: "NoSQL database",
        icon: Stack,
        category: "Data",
        fields: [
          { key: "engine", label: "Engine", type: "select", options: ["MongoDB", "Cassandra", "DynamoDB", "ScyllaDB"] },
          instances,
          { key: "replicationFactor", label: "Replication factor", type: "number", placeholder: "e.g. 3" },
          { key: "sharding", label: "Sharding", type: "select", options: ["None", "Hash", "Range"] },
        ],
      },
      {
        key: "cache",
        label: "Cache",
        icon: Lightning,
        category: "Data",
        fields: [
          { key: "engine", label: "Engine", type: "select", options: ["Redis", "Memcached", "Valkey"] },
          { key: "strategy", label: "Strategy", type: "select", options: ["Cache-aside", "Write-through", "Write-behind", "Read-through"] },
          { key: "ttl", label: "TTL", type: "text", placeholder: "e.g. 60s" },
          { key: "eviction", label: "Eviction", type: "select", options: ["LRU", "LFU", "FIFO"] },
        ],
      },
      {
        key: "storage",
        label: "Object storage",
        icon: HardDrives,
        category: "Data",
        fields: [
          { key: "provider", label: "Provider", type: "select", options: ["S3", "GCS", "Azure Blob", "MinIO"] },
          { key: "redundancy", label: "Redundancy", type: "select", options: ["Single region", "Multi-region", "Cross-region replication"] },
        ],
      },
      {
        key: "search",
        label: "Search engine",
        icon: MagnifyingGlass,
        category: "Data",
        fields: [
          { key: "engine", label: "Engine", type: "select", options: ["Elasticsearch", "OpenSearch", "Meilisearch", "Typesense"] },
          { key: "shards", label: "Shards", type: "number", placeholder: "e.g. 3" },
          { key: "replicas", label: "Replicas", type: "number", placeholder: "e.g. 2" },
        ],
      },
    ],
  },
  {
    category: "Async",
    accent: "var(--oct8-warning)",
    soft: "var(--oct8-warning-soft)",
    items: [
      {
        key: "queue",
        label: "Message queue",
        icon: Queue,
        category: "Async",
        fields: [
          { key: "broker", label: "Broker", type: "select", options: ["Kafka", "RabbitMQ", "SQS", "NATS"] },
          { key: "delivery", label: "Delivery", type: "select", options: ["At-least-once", "At-most-once", "Exactly-once"] },
          { key: "ordering", label: "Ordering", type: "select", options: ["None", "Per-partition", "Global"] },
          retryPolicy,
        ],
      },
    ],
  },
  {
    category: "Schema",
    accent: "var(--oct8-success)",
    soft: "var(--oct8-success-soft)",
    items: [
      {
        key: "table",
        label: "Schema table",
        icon: Table,
        category: "Schema",
        fields: [
          { key: "primaryKey", label: "Primary key", type: "text", placeholder: "e.g. id uuid" },
          { key: "partitionKey", label: "Partition key", type: "text", placeholder: "e.g. tenant_id" },
          { key: "indexes", label: "Indexes", type: "text", placeholder: "e.g. (user_id, created_at)" },
          { key: "rows", label: "Estimated rows", type: "text", placeholder: "e.g. 10M" },
        ],
      },
    ],
  },
  {
    category: "Ops",
    accent: "var(--oct8-coral)",
    soft: "var(--oct8-coral-soft)",
    items: [
      {
        key: "observability",
        label: "Observability",
        icon: ChartLine,
        category: "Ops",
        fields: [
          { key: "stack", label: "Stack", type: "select", options: ["Prometheus + Grafana", "Datadog", "OpenTelemetry", "ELK"] },
          { key: "alerting", label: "Alerting", type: "select", options: ["Yes", "No"] },
        ],
      },
    ],
  },
];

export const CATALOG_BY_KEY = new Map(
  CATALOG.flatMap((group) =>
    group.items.map((item) => [item.key, { ...item, accent: group.accent, soft: group.soft }] as const)
  )
);
