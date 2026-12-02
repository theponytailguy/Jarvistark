# Specialist evaluation inputs

These raw requests exercise the four specialist skills without including candidate solutions. Run each case in a fresh worker context with its matching `SKILL.md` and applicable references. Give the worker only the case's inputs. Keep generated outputs in an isolated temporary workspace.

| Case | Inputs | Skill |
| --- | --- | --- |
| Prompt enhancement | `prompt/request.txt`, `prompt/environment.txt` | `jarvistark-prompt-enhancement` |
| Architecture | `architecture/request.txt` | `jarvistark-architecture` |
| Reasoning | `reasoning/request.txt` | `jarvistark-reasoning` |
| Logic correction | A disposable copy of `logic/` | `jarvistark-logic-improvement` |

The prompt, architecture and reasoning requests are standalone exercises. Their environment statements are supplied facts, with actual repository inspection and integration evidence reported separately. They authorize analysis and output artifacts.

For the logic case, copy `reservations.initial.mjs` to `reservations.mjs` in the disposable workspace. Initialize it from `idea.txt` using the built CLI, submit `claims.json`, obtain human acceptance of CLM-001, then submit `reservations.task.json` and obtain human acceptance of TSK-001. An isolated automated test harness may supply a synthetic reviewer during fixture setup. Preserve the original acceptance assertions throughout implementation. Obtain a current logic-improver handoff, reproduce the baseline, implement the approved correction and record runner checks. The implementation worker returns before an independent verifier inspects the code, reruns acceptance and records completion.

The initial implementation intentionally fails acceptance. Run checks only in the disposable copy. Do not copy a fixture ledger or generated output back into this repository. Behavioral evaluation results and limitations belong in the [evaluation record](../../docs/specialist-evaluation.md).
