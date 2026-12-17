# ZipHub

A desktop archive utility built with Electron and Next.js. The [React interface](src/app/page.tsx) sends archive operations to the [Electron main process](main.js), which handles file dialogs, filesystem access and progress updates.

## Development

Use Node.js 22.12 or newer and pnpm. Run from the repository root on a desktop with a graphical session.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The development script starts Next.js and Electron together. Electron loads `http://localhost:3000`. Keep that port free and reload the window once Next.js is ready if it opens early. Native file operations require the Electron window.

## Build and package

| Command | Output |
| --- | --- |
| `pnpm build` | Static export in `out/` using [next.config.ts](next.config.ts) |
| `pnpm run pack` | Unpacked desktop application via electron-builder |
| `pnpm run dist` | Distribution artifacts for the configured platform |

Packaged builds load the exported HTML locally. Check the packaged app with the development server stopped before distributing it.

## Test safely

Use a fresh temporary folder with two small text files. Create a ZIP, inspect its contents, extract it into another empty directory and compare both files. The renderer runs in a sandbox with context isolation. [The preload bridge](preload.cjs) exposes specific archive operations and passes opaque references for dropped files. Use trusted archives while testing.
