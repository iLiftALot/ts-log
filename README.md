# @dev-md/ts-log

[![npm version](https://img.shields.io/npm/v/@dev-md/ts-log.svg)](https://www.npmjs.com/package/@dev-md/ts-log)
[![Node.js version](https://img.shields.io/node/v/@dev-md/ts-log.svg)](https://www.npmjs.com/package/@dev-md/ts-log)
[![License](https://img.shields.io/npm/l/@dev-md/ts-log.svg)](https://www.npmjs.com/package/@dev-md/ts-log)

A development logging utility for Node.js, written in TypeScript. Adds timestamps, colored log levels, source locations, and optional VS Code hyperlinks to console output.

**All logging is disabled when `NODE_ENV` is exactly `"production"`, including warnings and errors.**

<!-- TOC -->

- [Features](#features)
- [Installation](#installation)
- [Quick start](#quick-start)
    - [Shared logger](#shared-logger)
- [Logging methods](#logging-methods)
- [Configuration](#configuration)
    - [Default options](#default-options)
- [Environment behavior](#environment-behavior)
    - [Production mode](#production-mode)
    - [Automatic .env loading](#automatic-env-loading)
- [Colors and terminal links](#colors-and-terminal-links)
    - [Color controls](#color-controls)
    - [Source hyperlinks](#source-hyperlinks)
- [Timestamps and source locations](#timestamps-and-source-locations)
- [Package exports](#package-exports)
- [Development](#development)
    - [Check source types](#check-source-types)
    - [Check tests and compile-time type assertions](#check-tests-and-compile-time-type-assertions)
    - [Run tests](#run-tests)
    - [Build](#build)
    - [Formatting](#formatting)
- [License](#license)

<!-- /TOC -->

## Features

- Six logging methods: `log`, `debug`, `info`, `warn`, `error`, and `success`.
- ISO timestamps with millisecond precision in the `America/New_York` time zone.
- Caller information containing the file name, function name when available, and line number.
- Terminal colors adapted independently to standard output and standard error.
- OSC 8 source hyperlinks that open files in VS Code.
- Configurable object inspection through Node.js `InspectOptions`.
- Per-instance inspection settings without changing global inspection defaults.
- CommonJS JavaScript and TypeScript declarations.

## Installation

```sh
npm install @dev-md/ts-log
```

Use Node.js 24 or newer as the development baseline; the release workflow targets Node.js 24. Source-location discovery uses Node.js [`util.getCallSites()`](https://nodejs.org/download/release/v26.8.2/docs/api/util.html#utilgetcallsitesframecount-options).

For TypeScript, install `@types/node` in your project and include `"node"` in `compilerOptions.types` if your configuration does not load the Node types automatically.

The package depends on Node.js built-in modules and `process`. Although the source contains browser-specific formatting branches, the package is intended for Node.js usage.

## Quick start

```ts
import { Logger } from "@dev-md/ts-log";

const logger = new Logger();

logger.log("Application starting");
logger.debug("Configuration:", { retries: 3, timeout: 5_000 });
logger.info("Listening on port %d", 3_000);
logger.warn("Retrying request %d", 2);
logger.error("Request failed:", new Error("Connection refused"));
logger.success("Connected to %s", "database");
```

Output follows this structure, with colors and hyperlinks omitted here:

```text
2026-11-13T09:30:00.123-05:00 [INFO]    server.ts:startServer:12 - Listening on port 3000
```

The function name is omitted when unavailable. If source information cannot be resolved, the source label becomes `<unknown>` and the message is still logged.

### Shared logger

The default export is a shared `Logger` instance. In CommonJS:

```js
const { default: logger } = require("@dev-md/ts-log");

logger.info("Using the shared logger");
```

In native ESM, use the named `Logger` import shown above. Create separate instances when different parts of an application need different inspection settings.

## Logging methods

| Method | Arguments | Console method | Output stream |
| --- | --- | --- | --- |
| `log` | `...args: unknown[]` | `console.log` | stdout |
| `debug` | `...args: unknown[]` | `console.debug` | stdout |
| `info` | `...args: unknown[]` | `console.info` | stdout |
| `warn` | `...args: unknown[]` | `console.warn` | stderr |
| `error` | `...args: unknown[]` | `console.error` | stderr |
| `success` | `message: string, ...args: unknown[]` | `console.log` | stdout |

Every method returns `void`.

Messages use Node.js `util.formatWithOptions()`, supporting format substitutions and inspected objects:

```ts
import { Logger } from "@dev-md/ts-log";

const logger = new Logger({ colors: false });

logger.info("User %s completed %d tasks", "Alex", 4);
logger.debug({ userId: 42, settings: { notifications: true } });
logger.success("Processed %d records", 250);
```

The method names identify the output level; there is no configurable minimum-level filter.

## Configuration

The constructor accepts `LoggerOptions`, which extends Node.js `InspectOptions` with a `hyperlinks` option.

```ts
import { Logger, type LoggerOptions } from "@dev-md/ts-log";

const options = {
    hyperlinks: false,
    colors: false,
    depth: 4,
    maxArrayLength: 100,
    maxStringLength: 2_000,
    showHidden: false,
    showProxy: false,
    compact: true,
    sorted: true,
    numericSeparator: true
} satisfies LoggerOptions;

const logger = new Logger(options);

logger.debug("Payload:", {
    requestId: "request-123",
    items: [1, 2, 3]
});
```

Options apply only to that logger instance. Creating a logger does not mutate `util.inspect.defaultOptions`.

### Default options

| Option | Default | Behavior |
| --- | --- | --- |
| `hyperlinks` | `true` | Allows VS Code source links when terminal and color conditions are met. |
| `colors` | Automatic | Detects color support separately for stdout and stderr. |
| `showHidden` | `true` outside production | Includes non-enumerable properties in inspected objects. |
| `depth` | `Infinity` | Removes the configured object-inspection depth limit. |
| `maxArrayLength` | `Infinity` | Removes the configured array-length limit. |
| `maxStringLength` | `Infinity` | Removes the configured string-length limit. |
| `compact` | `false` | Uses expanded object formatting. |
| `sorted` | `false` | Leaves inspected properties unsorted. |
| `numericSeparator` | `true` | Adds separators to inspected numeric values. |
| `showProxy` | `true` outside production | Includes proxy target and handler information. |

`showHidden` and `showProxy` default to `false` in production, where all logging methods are also disabled.

Other inspection settings follow Node.js defaults unless supplied in the constructor.

## Environment behavior

### Production mode

Each instance captures whether `NODE_ENV === "production"` when it is constructed. In production mode, every logging method returns without producing output.

Set `NODE_ENV` before starting the application:

```sh
NODE_ENV=production node dist/app.js
```

Changing `NODE_ENV` after an instance has been created does not change that instance’s behavior. The shared default instance captures its environment during the first import.

### Automatic `.env` loading

Importing the package calls `dotenv.config({ quiet: true })` before creating the shared logger.

By default, dotenv reads `.env` from the process’s current working directory and preserves environment variables that are already set. The `quiet` option suppresses dotenv’s runtime loading message. See the [dotenv configuration documentation](https://github.com/motdotla/dotenv/blob/v17.4.2/README.md#config).

For example:

```dotenv
NODE_ENV=development
```

The logger does not require a `.env` file.

## Colors and terminal links

By default, the logger detects color support for the stream used by each method. Redirected output is uncolored unless color is explicitly forced.

### Color controls

| Setting | Effect |
| --- | --- |
| `colors: false` | Disables generated ANSI styling for both prefixes and inspected values, even when `FORCE_COLOR` is set. |
| `colors: true` | Enables at least basic 16-color styling, including for redirected output. |
| `FORCE_COLOR=""`, `"true"`, or `"1"` | Forces basic 16-color support during automatic detection. |
| `FORCE_COLOR="2"` | Forces 256-color support during automatic detection. |
| `FORCE_COLOR="3"` | Forces true-color support during automatic detection. |
| Other `FORCE_COLOR` values, including `"0"` | Disable color during automatic detection. |
| Nonempty `NO_COLOR` or `NODE_DISABLE_COLORS` | Disable automatic color detection when `FORCE_COLOR` is unset. |

An explicit `colors` constructor option takes precedence over automatic detection. Within automatic detection, `FORCE_COLOR` takes precedence over the disabling variables.

### Source hyperlinks

The source label becomes an OSC 8 hyperlink to a `vscode://file` URL when:

- `hyperlinks` is enabled.
- The output stream is a TTY.
- The effective color depth supports at least basic ANSI colors.
- An absolute caller file path is available.

The logger does not separately detect OSC 8 support. Disable hyperlinks when the terminal does not support them:

```ts
import { Logger } from "@dev-md/ts-log";

const logger = new Logger({ hyperlinks: false });

logger.info("Source labels without embedded terminal hyperlinks");
```

Setting `colors: false` also prevents source hyperlinks from being generated.

## Timestamps and source locations

Timestamps use `America/New_York` regardless of the host’s local time zone. They include three fractional-second digits and the applicable UTC offset, which changes with daylight saving time.

The time zone is fixed by the implementation and is not a constructor option.

Caller discovery requests source-map resolution. When source maps are available, source labels can point to the original TypeScript files. Keep source maps available when running compiled applications if those locations are needed.

Source labels normally use:

```text
filename:functionName:line
```

The visible label includes the line number; generated VS Code links include both line and column coordinates.

## Package exports

| Export | Description |
| --- | --- |
| Default export | Shared `Logger` instance. |
| `Logger` | Class for creating independently configured logger instances. |
| `LoggerOptions` | TypeScript interface extending Node.js `InspectOptions` with `hyperlinks?: boolean`. |
| `testLogger(options?)` | Emits a sample message at every level using a new instance with optional `LoggerOptions`. |

`Logger.test()` provides the same demonstration:

```ts
import { Logger } from "@dev-md/ts-log";

Logger.test();
```

Both demonstration helpers respect production mode.

Date, ANSI, caller, URL, and numeric-type helpers exist in separate source modules; they are not re-exported from the package root.

## Development

Clone the repository and install dependencies:

```sh
git clone https://github.com/iLiftALot/ts-log.git
cd ts-log
npm ci
```

The `prepare` lifecycle script runs the build during installation.

### Check source types

```sh
npm run typecheck
```

### Check tests and compile-time type assertions

```sh
npm run typecheck:test
```

### Run tests

```sh
npm test
```

The runtime runner also discovers the type-test file, but executing that file does not validate its compile-time assertions. Run the separate TypeScript check as well.

### Build

```sh
npm run build
```

The build writes CommonJS JavaScript, TypeScript declarations, source maps, and declaration maps to `dist/`.

### Formatting

```sh
npm run fmt:check
```

Formatting uses a Zsh wrapper around a host-installed `dprint`. The checked-in configuration extends an absolute path to the maintainer’s personal dprint configuration, so formatting requires that configuration to be available.

## License

[MIT](LICENSE).
