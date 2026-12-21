import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type RunnerPort, checkArguments } from "@jarvistark/core";
import { workspaceHash } from "./source.js";

/** Checks are commands reviewed as part of task approval, executed in the workspace.
 * This is a local runner, not a sandbox. CLI invocation is an explicit execution action. */
export class LocalRunner implements RunnerPort {
	constructor(
		private cwd: string,
		private timeoutMs = 120000,
		private maxBytes = 1024 * 1024,
	) {}

	sourceHash() {
		return workspaceHash(this.cwd);
	}

	async run(command: string) {
		const [program, ...args] = checkArguments(command);
		const home = await mkdtemp(join(tmpdir(), "jarvistark-check-"));
		try {
			const env: NodeJS.ProcessEnv = {
				HOME: home,
				USERPROFILE: home,
				TMPDIR: home,
				TEMP: home,
				TMP: home,
				CI: "true",
			};
			for (const name of ["PATH", "SystemRoot", "WINDIR", "PATHEXT", "LANG", "LC_ALL", "TZ"]) {
				if (process.env[name]) env[name] = process.env[name];
			}
			return await this.execute(program, args, env);
		} finally {
			await rm(home, { recursive: true, force: true });
		}
	}

	private execute(
		program: string,
		args: string[],
		env: NodeJS.ProcessEnv,
	): Promise<{ exitCode: number; output: string; executedBy: string }> {
		return new Promise((resolve) => {
			const child = spawn(program, args, {
				cwd: this.cwd,
				shell: false,
				env,
				detached: process.platform !== "win32",
				stdio: ["ignore", "pipe", "pipe"],
			});
			let output = "";
			let bytes = 0;
			let stopped: string | undefined;
			let finished = false;
			const finish = (code: number | null, signal?: NodeJS.Signals | null) => {
				if (finished) return;
				finished = true;
				clearTimeout(timer);
				if (stopped) output += `\n${stopped}\n`;
				else if (signal) output += `\nTerminated by ${signal}\n`;
				resolve({
					exitCode: stopped || signal ? 1 : (code ?? 1),
					output,
					executedBy: "jarvistark:local-runner",
				});
			};
			const stop = (reason: string) => {
				if (finished) return;
				stopped = reason;
				try {
					if (process.platform !== "win32" && child.pid) process.kill(-child.pid, "SIGKILL");
					else child.kill("SIGKILL");
				} catch {
					/* Process may already have exited. */
				}
				// Detached descendants can keep these pipes open after the parent exits.
				child.stdout.destroy();
				child.stderr.destroy();
				finish(1);
			};
			const capture = (chunk: Buffer) => {
				bytes += chunk.length;
				if (bytes > this.maxBytes) {
					stop("Output limit exceeded");
					return;
				}
				output += chunk.toString("utf8");
			};
			child.stdout.on("data", capture);
			child.stderr.on("data", capture);
			const timer = setTimeout(() => stop("Check timed out"), this.timeoutMs);
			child.once("error", (error) => stop(`Runner error: ${error.message}`));
			child.once("close", finish);
		});
	}
}
