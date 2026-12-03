# Order Platform — TypeScript + Java (TS22_JV11)

One repository, two projects that work together:

| Language | Directory | Build | Purpose |
|---|---|---|---|
| TypeScript (Node 22, esbuild, npm) | [`typescript/`](typescript/README.md) | `cd typescript && npm ci && npm run build` | Gateway, order service, pricing facade |
| Java 11 (Maven, thin jar) | [`java/`](java/README.md) | `cd java && mvn -B verify` | Pricing engine, risk scoring |

## How they connect

The TypeScript gateway delegates pricing to the Java engine over HTTP
(`typescript/packages/domain/src/platform/java-pricing-client.ts` →
`java/.../PricingEndpoint.java`). Both projects validate orders against
the shared schema in `shared/schemas/order.schema.json`.

```
┌──────────────┐   HTTP /price   ┌──────────────┐
│  TS Gateway   │ ──────────────► │ Java Pricing  │
│  (port 3000)  │ ◄────────────── │  (port 8080)  │
└──────────────┘    JSON response └──────────────┘
```

## Quick start

```bash
make all          # build both projects
make test         # run both test suites
make docker       # start both via docker compose
```

## Project layout

```
├── typescript/              TypeScript project (Node 22, Microservices)
│   ├── packages/            domain logic (workspace)
│   ├── services/            gateway, order, pricing services
│   ├── tests/               *.spec.ts
│   ├── tool-triggering/     60 TS + shared analysis tools
│   └── package.json
├── java/                    Java project (Maven, JDK 11)
│   ├── src/main, src/test
│   ├── tool-triggering/     15 Java-only analysis tools
│   └── pom.xml
├── shared/schemas/          JSON schemas shared by both projects
├── .github/workflows/       CI: separate typescript and java jobs
├── infra/                   IaC test data (Terraform, CloudFormation)
├── docs/                    ADRs, threat model, incident response
├── docker-compose.yml       runs both services together
└── Makefile                 build / test / lint / docker shortcuts
```

Both git histories (TypeScript from `TS_V22_ESBUILD_BUN_MICRO` and Java
from `JV_V11_MAVEN_THINJAR_MONO_2`) are preserved.
