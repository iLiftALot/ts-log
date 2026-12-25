/**
 * Node.js development logger. Create an instance for everyday use:
 *
 *     import { Logger } from "@dev-md/ts-log";
 *     const logger = new Logger();
 *     logger.info("Loaded %d records", 12);
 *     logger.error("Import failed", new Error("Invalid row"));
 *
 * Preview every level with `npm run dev` or call
 * `testLogger({ colors: false })` for plain output. Run `npm test`
 * for assertions instead. Importing loads dotenv quietly but does not run the demo.
 */
import path from "node:path";
import { formatWithOptions, type InspectOptions } from "node:util";

import { config } from "dotenv";

import { getCallerInfo } from "./caller";
import { LOG_LEVEL_APPEARANCE, ansiColorDepth, ansiText, type ANSIDepth, type LogLevel } from "./color";
import { TimeZonedDate } from "./date";
import { FileURL } from "./url";


config({ quiet: true });

/** Node inspection options apply to this instance only, not global console output. */
export interface LoggerOptions extends InspectOptions {
    /** Emit VS Code file links on color-enabled TTYs (default true). Disable for unsupported terminals. */
    hyperlinks?: boolean;
}

/**
 * All six levels are silent when NODE_ENV is "production" at construction.
 * Otherwise each Node message includes local time, level and caller when available.
 * Inspection defaults to unlimited depth and length; avoid logging secrets.
 *
 * @example
 * const plain = new Logger({ colors: false, depth: 1, maxArrayLength: 5 });
 * plain.debug("Queue: %O", { pending: [ 1, 2, 3 ] });
 */
export class Logger {
    private readonly isProduction = process.env.NODE_ENV === "production";
    private readonly DEFAULT_INSPECT_OPTIONS: InspectOptions = {
        showHidden: !this.isProduction,
        depth: Infinity,
        maxArrayLength: Infinity,
        maxStringLength: Infinity,
        compact: false,
        sorted: false,
        numericSeparator: true,
        showProxy: !this.isProduction // Internal structure of Proxy-wrapped objects
    };

    private readonly inspectOptions: InspectOptions;
    private readonly hyperlinks: boolean;

    /**
     * @param options Override inspection and link defaults. Omit colors for per-stream
     * detection; false disables generated ANSI styling and links, true forces color.
     */
    constructor(options: LoggerOptions = {}) {
        const { hyperlinks = true, ...inspectOptions } = options;
        this.inspectOptions = { ...this.DEFAULT_INSPECT_OPTIONS, ...inspectOptions };
        this.hyperlinks = hyperlinks;
    }

    /** Resolve prefix and inspection colors for the destination stream. */
    private colorDepth(stream: NodeJS.WriteStream): ANSIDepth {
        if (this.inspectOptions.colors === false) {
            return 1;
        }
        const depth = ansiColorDepth(stream);
        return this.inspectOptions.colors === true && depth === 1 ? 4 : depth;
    }

    /**
     * Build the prefix directly from the level method to preserve caller stack depth.
     * @param logLevel The log level for which to generate the prefix
     * @returns Timestamp and level, plus a best-effort source label in Node.
     */
    private getPrefix(logLevel: LogLevel): string {
        if (!Object.hasOwn(LOG_LEVEL_APPEARANCE, logLevel)) {
            throw new Error(`Invalid log level: ${logLevel}`);
        }

        const timestamp = new TimeZonedDate().toISOString({ fractionalSecondDigits: 3 });
        const levelText = logLevel.toUpperCase();

        if (typeof window !== "undefined") {
            return `[${timestamp}] [${levelText}]:`;
        }

        let srcUrl: FileURL | undefined;
        let label = "<unknown>";
        try {
            const caller = getCallerInfo();
            if (path.isAbsolute(caller.file)) {
                srcUrl = FileURL.fromCallerInfo(caller);
                label = `${srcUrl.baseName}:${
                    caller.functionName ? caller.functionName + ":" : ""
                }${srcUrl.lineNumber}`;
            }
        } catch {
            // Optional source metadata must never prevent a message from being logged.
        }

        const stream = logLevel === "warn" || logLevel === "error"
            ? process.stderr
            : process.stdout;

        const depth = this.colorDepth(stream);
        const maxWidth = Math.max(
            ...Object.keys(LOG_LEVEL_APPEARANCE).map((key) => key.length)
        );
        const padding = " ".repeat(maxWidth - levelText.length);

        const location = this.hyperlinks && stream.isTTY && depth >= 4 && srcUrl
            ? srcUrl.oscHyperLink(label)
            : label;

        const coloredTimestamp = ansiText(
            timestamp,
            { foreground: "FG_GREEN", styles: [ "DIM" ] },
            depth
        );
        const level = ansiText(
            levelText,
            LOG_LEVEL_APPEARANCE[logLevel],
            depth
        );
        const source = ansiText(
            location,
            {
                foreground: depth >= 24 ? { kind: "rgb", value: [ 128, 128, 128 ] } : "FG_BRIGHT_BLACK",
                styles: [ "DIM", "ITALIC" ]
            },
            depth
        );

        return `${coloredTimestamp} [${level}]${padding} ${source} -`;
    }

    /** Apply Node format substitutions and inspect remaining arguments together. */
    private formatArgs(
        stream: NodeJS.WriteStream,
        args: unknown[]
    ): string {
        return formatWithOptions(
            {
                ...this.inspectOptions,
                colors: this.colorDepth(stream) >= 4
            },
            ...args
        );
    }

    /** Write general output to stdout. Pass values directly or start with a format string. */
    log(...args: unknown[]): void {
        if (this.isProduction) {
            return;
        }
        console.log(this.getPrefix("log"), this.formatArgs(process.stdout, args));
    }

    /** Inspect diagnostic state on stdout, e.g. `logger.debug("State: %O", state)`. */
    debug(...args: unknown[]): void {
        if (this.isProduction) {
            return;
        }
        console.debug(this.getPrefix("debug"), this.formatArgs(process.stdout, args));
    }

    /** Report progress on stdout, e.g. `logger.info("Read %d rows", count)`. */
    info(...args: unknown[]): void {
        if (this.isProduction) {
            return;
        }
        console.info(this.getPrefix("info"), this.formatArgs(process.stdout, args));
    }

    /** Report a recoverable issue on stderr. Pass context after the message. */
    warn(...args: unknown[]): void {
        if (this.isProduction) {
            return;
        }
        console.warn(this.getPrefix("warn"), this.formatArgs(process.stderr, args));
    }

    /** Write a failure to stderr without throwing. Pass the Error itself to retain its stack. */
    error(...args: unknown[]): void {
        if (this.isProduction) {
            return;
        }
        console.error(this.getPrefix("error"), this.formatArgs(process.stderr, args));
    }

    /**
     * Report completion on stdout via console.log, with CSS styling in a window context.
     * @param message Required format string, e.g. "Saved %d files".
     * @param args Substitution values followed by any additional context.
     */
    success(message: string, ...args: unknown[]): void {
        if (this.isProduction) {
            return;
        }

        if (typeof window !== "undefined") {
            // Advanced CSS styling strictly for Browser Developer Tools
            console.log(
                `%c${this.getPrefix("success")} %c${message}`,
                "color: #0edd98; font-weight: bold;", // Prefix style
                "color: inherit;", // Message style
                ...args
            );
        } else {
            // Node.js fallback
            console.log(this.getPrefix("success"), this.formatArgs(process.stdout, [ message, ...args ]));
        }
    }

    /**
     * Preview all six levels using a fresh instance. The warning and error are
     * simulated; no files are read, no exception is thrown and no assertions run.
     * @param options Try `{ depth: 0, colors: false }` to compare nested output.
     */
    static test(options: LoggerOptions = {}): void {
        const instance = new Logger(options);
        const batch = {
            file: "example.csv",
            rows: [ { id: 1 }, { id: 2 }, { id: 3 } ],
            settings: { validation: { strict: true } }
        };

        instance.log("Starting import:", batch.file);
        instance.debug("Batch: %O", batch);
        instance.info("Checking %d rows from %s", batch.rows.length, batch.file);
        instance.warn("Skipping duplicate row", { row: 2, id: 2 });
        instance.error("Demo validation failure", new Error("Missing name on row 3"));
        instance.success("Imported %d of %d rows", 1, batch.rows.length);
    }
}

/** Shared instance configured at import time. Use new Logger(options) for custom output. */
const logger = new Logger();
export default logger;

/**
 * Run the same visual preview as Logger.test(options), without changing the singleton.
 * @example
 * testLogger({ colors: true, hyperlinks: false, maxArrayLength: 2 });
 */
export function testLogger(options: LoggerOptions = {}): void {
    Logger.test(options);
}

if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) {
    testLogger();
}
