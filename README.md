# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Continuous integration

GitHub Actions runs the [CI workflow](.github/workflows/ci.yml) on every push and pull request to `main` (it can also be started manually from the **Actions** tab). It uses Node.js 24 with npm caching and runs:

```sh
npm ci
npm run lint   # oxlint
npm test       # vitest unit tests (single run)
npm run build  # tsc -b (typecheck) + vite build
```

Run the same commands locally to reproduce a CI failure.

Unit tests use [Vitest](https://vitest.dev) with jsdom and React Testing Library. Test files live next to the code they cover as `*.test.ts` / `*.test.tsx` and mock the Supabase client, so they don't need a network connection or credentials. Use `npm run test:watch` while developing.

No repository secrets are required: the build does not need `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (they are only checked at runtime in the browser).

Optional: to block merging when CI fails, add a branch protection rule or ruleset for `main` (**Settings → Rules → Rulesets**) that requires the **Lint & build** status check.
