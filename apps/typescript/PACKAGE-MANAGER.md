# Package manager

This TypeScript workspace uses **Bun** `1.3.13`, as declared in `package.json` (`packageManager` field) and enforced in CI (`bun install --frozen-lockfile`).

The authoritative lockfile is `bun.lock`. `package-lock.json` was removed from this monorepo because CI and local workflows use Bun, not npm.