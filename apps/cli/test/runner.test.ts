import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { LocalRunner } from "../src/runner.js";

it.skipIf(process.platform === "win32")(
	"finishes a timed-out check when a detached descendant keeps its output pipes open",
	async () => {
		const dir = await mkdtemp(join(tmpdir(), "jarvistark-runner-"));
		const pidFile = join(dir, "descendant.pid");
		const code = `const child = require('node:child_process').spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)'], { detached: true, stdio: ['ignore', process.stdout, process.stderr] }); require('node:fs').writeFileSync(${JSON.stringify(pidFile)}, String(child.pid)); child.unref();`;
		const command = `'${process.execPath.replaceAll("'", "'\\''")}' -e '${code.replaceAll("'", "'\\''")}'`;
		let deadline: NodeJS.Timeout | undefined;
		try {
			const result = await Promise.race([
				new LocalRunner(dir, 1500).run(command),
				new Promise<never>((_, reject) => {
					deadline = setTimeout(() => reject(new Error("Runner did not finish")), 5000);
				}),
			]);
			expect(result.exitCode).not.toBe(0);
			expect(result.output).toContain("Check timed out");
			expect(Number(await readFile(pidFile, "utf8"))).toBeGreaterThan(0);
		} finally {
			clearTimeout(deadline);
			const pid = Number(await readFile(pidFile, "utf8").catch(() => ""));
			if (pid > 0) {
				try {
					process.kill(-pid, "SIGKILL");
				} catch (error) {
					expect((error as NodeJS.ErrnoException).code).toBe("ESRCH");
				}
			}
			await rm(dir, { recursive: true, force: true });
		}
	},
	10000,
);
