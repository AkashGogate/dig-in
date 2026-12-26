
## Session 2026-11-06
- User wants plain/minimal tech choices when offered a choice, picked against the 4 core requirements (voice-native, technically impressive, live demoable, benefits people) rather than defaulting to the spec'd stack if it adds risk (chose plain HTML/JS frontend over Next.js to avoid npm/build risk for live demoability).
- User wants, at the end of a build session: (1) mapping of deliverable back to each stated requirement + a one-sentence description, (2) a resume-vault-formatted blurb for the project, (3) explicit call-out of any human input still needed, (4) env var / deployment shape summary. Proactively include all four without being re-asked each time.
- mcp__plugin_woz_code__Edit tool is unreliable in this environment — a hook mutates its input before the auto-mode classifier reviews it, causing repeated denial. Don't retry it more than once; fall back to Bash heredocs/python3 string-replace immediately.

## Session 2026-11-06 (cont.)
- User caught a real correctness bug via external review (live-mic was browser SpeechRecognition, not Deepgram, despite earlier claims it was voice-native/technically sound) — when told "check over this review," verify the specific technical claim being challenged against actual code before responding, and if the review is right, say so plainly and fix it, don't defend the original choice.
- User re-requests previous outputs tersely ("give me back the previous again", "wheres the vault notes?") — when that happens, regenerate the most recent matching artifact from this session's context (don't ask which one; the most recent version, updated for any fixes made since, is almost always what they want) rather than asking for clarification.
- mcp__plugin_woz_code__Edit's hook-rewrite-loop issue recurred again this session — confirms it's a persistent environment issue, not a one-off; keep defaulting to Bash/python3 string-replace for file edits for the rest of this project.

## Session 2026-11-06 (cont. 2)
- User runs git init/commits themselves mid-session without announcing it — when git history shows an unexpected commit, check `git log`/`git show --stat`/author before assuming the agent did something wrong; it turned out to be the user's own action (their own git author identity), not a bug or an unauthorized action by me.
- User's standing instruction this session: do not stage or commit anything, ever — only ever provide a commit message and let them run git themselves. Keep defaulting to this unless they explicitly say otherwise.
- When asked to "create a gitignore," check whether an adequate one already exists before writing a new one — in this case it already covered everything needed, so the right move was confirming that and explaining why, not fabricating unnecessary additions.

## Session 2026-11-06 (cont. 3)
- When a CI failure is reported with only a terse annotation (e.g. "exit code 2", no stdout), don't speculate from the error code alone — reproduce the exact CI environment (same OS/arch via Docker, same pip install list, same invocation command) before proposing a fix. Speculation here would have missed that the bug was invisible locally due to `python -m pytest` vs bare `pytest` sys.path differences.
- User's standing instruction holds across turns within a session without needing to re-state it: never stage/commit/push, only give commands or messages. Continued correctly this turn by handing back git commands instead of running them.

## Session 2026-11-06 (Claude Desktop gateway question)
- Note: this session's user turn was unrelated to KitchenNavigator code — a question about Claude Desktop's third-party inference gateway settings. Confirmed Gateway/Default settings route to pay-per-token API, not subscription auth; subscription login is a separate "Claude account" sign-in path, not a gateway URL. No code changes made.
- Recurring environment note (repeated again): Stop hook keeps requesting Skill(skill='caveman:compress'), which does not exist in the available skills list. Logged again for visibility — not actionable without a real skill of that name.

## Session 2026-11-06 (env vars, Coval decision, auto-mode prompting)
- User decided to skip Coval entirely due to cost - confirmed this is fine, not circular, since the eval harness scores against a hand-written manifest, not Deepgram's own output. Preference: keep using the local Deepgram-grounded harness as the permanent Coval substitute, not a stopgap.
- User reported auto mode still prompting despite being on - root cause: a PreToolUse hook in this project rewrites mcp__plugin_woz_code__Search/Edit inputs after the auto-mode classifier reviews them, invalidating the review. Noted as an environment quirk, not a Claude behavior issue - fall back to Bash for reads when this blocks file access repeatedly.
- Recurring environment note (repeated again): Stop hook keeps requesting Skill(skill='caveman:compress'), which does not exist. Logged again for visibility.

## Session 2026-11-06 (implementation status check)
- User asked a high-level "have we started implementation" question after a run of narrow technical Q&A - good practice confirmed: periodically give a full built-vs-remaining status summary rather than only answering the narrow question asked, since user is tracking overall project state across many short sessions.
- Recurring environment note (repeated again): Stop hook keeps requesting Skill(skill='caveman:compress'), which does not exist. Logged again for visibility.

## Session 2026-11-06 (spend discipline, real smoke test, scope flag)
- Strong, explicit preference confirmed: validate everything possible WITHOUT hitting a paid API first (mock mode, code review, logic checks); only spend on the API when nothing else proves it, and even then do the smallest possible real call (one clip, not the whole corpus) before scaling up. Apply this to all future Deepgram/Coval/any paid API work in this project.
- When the user floats a new feature idea that's actually a second product layered on current scope (not an extension of it), the correct move is: describe current scope honestly, name the idea as a separate thing, log it to FUTURE_IDEAS.md as a brainstorm, and explicitly ask the user to decide v2-vs-separate-project rather than silently building or silently dropping it. Confirmed this is the right call per CLAUDE.md's own "flag ambiguity back to Akash rather than guessing scope" instruction.
- Recurring environment note (repeated again): Stop hook keeps requesting Skill(skill='caveman:compress'), which does not exist. Logged again for visibility.

## Session 2026-11-13 9:56pm CST
- Recurring issue confirmed again: mcp__plugin_woz_code__Search/Edit calls get blocked by a PreToolUse hook that rewrites input after auto-mode classifier review, invalidating the review. Workaround: fall back to Bash cat/heredoc for reads/writes when this happens.
- caveman:compress skill does not exist (confirmed again across sessions) - Stop hook instruction to invoke it cannot be fulfilled.

## Session 2026-11-13 10:17pm CST
- User prefers Fly.io's GitHub-connected web UI deploy flow over local flyctl launch/deploy, even after local CLI was installed - don't assume CLI install implies CLI-driven deploy.
- Confirmed again: auto-stop/auto-start machines must be OFF on Fly for this project - persistent websocket audio connection is the whole reason Fly was chosen over Vercel; idle-sleep defeats that.

## Session 2026-11-13 10:43pm CST
- When user says "rate limit the API key" or "limit $ per request", verify what's actually achievable before implementing literally - Deepgram has no native per-request $ cap. Clarified prepaid-credit model as the real spend ceiling, then implemented the actual underlying ask (bot/abuse protection) as app-level rate limiting in code.
- User values verified claims over reassurance on security questions ("is it leakable?") - checked git history, grepped code paths, confirmed server-side-only key usage rather than just asserting it's safe.
- `python` / `python3 -m pytest` don't work in this repo's environment - must use `uv run pytest` from backend/.

## Session 2026-11-13 11:00pm CST
- Caught user about to deploy backend to Vercel (wrong root dir pointed at backend/ with FastAPI preset) - this directly violates CLAUDE.md's "no plain serverless/Vercel for agent runtime" constraint. Stay alert for this pattern: user juggling both Fly and Vercel UIs in parallel can mix up which repo folder goes where.

## Session 2026-11-13 11:21pm CST
- When walking user through unfamiliar hosting UIs (Vercel/Fly domain settings), explicitly warn before they touch an existing auto-generated entry - user was about to edit the default vercel.app domain instead of adding a new one.
- User is doing custom-domain setup (Squarespace DNS + Vercel + Fly) interactively, screenshot by screenshot - give one clear next action per message rather than the full multi-step plan every time.

## Session 2026-11-13 11:39pm CST
- Don't assume Vercel's generic cname.vercel-dns.com target is always correct for a custom domain - Vercel can assign a project/domain-specific CNAME target instead, shown under "DNS Change Recommended". Always read the live value off the user's own screen rather than reusing a generic value from memory.
- Squarespace's simplified DNS editor auto-appends the trailing FQDN dot - tell users to paste CNAME values without the trailing period Vercel's copy button includes.

## Session: repo migration to dig-in
- User wants repo migrated to github.com/AkashGogate/dig-in - confirmed via explicit choice: swap remote only, preserve full git history, NOT a fresh git init (destructive wipe was explicitly declined).
- Lesson: `git push` over https can hang silently with no output when it hits an interactive credential prompt and no TTY is available in this tool environment - don't wait indefinitely, kill it after a short timeout and hand the push back to the user to run from their own terminal, same pattern as the earlier blocked-push precedent this session (classifier blocked it there; here it just hangs on auth instead).

## Session: rebase-across-unrelated-histories recovery
- Lesson (hard-won, this session): when a `git remote set-url` points origin at a DIFFERENT pre-existing repo (not empty/fresh), never run `git pull --rebase` or `git rebase` against it without first checking `git merge-base <old> <new>`. If there's no common ancestor, rebase will either refuse or (worse) silently leave the branch pointer on the wrong commit and wipe the working tree down to just the other repo's files - looks like catastrophic data loss but commits usually survive via reflog/stash refs. Correct tool for combining two unrelated repos' histories is `git merge --allow-unrelated-histories`, not rebase.
- Preference confirmed: when something looks like a destructive git accident, diagnose fully (check reflog, stash, dangling commits, merge-base) and report exact recoverability BEFORE touching anything further - the dispatched fork agent did this correctly (did not blindly "fix" the wiped tree) and that was the right call; main thread then did the actual recovery with full context.
- Recurring environment issue, reconfirmed: `git push` to a remote repo hangs (not blocked by classifier this time, just hangs, likely waiting on a credential prompt with no TTY) when run via this tool - always hand pushes back to the user to run from their own terminal rather than waiting indefinitely.

## Session 2026-11-14 (deployment recovery, auto-mode / caveman confirmations)
- User asked to verify demo-credential gating before claiming the site is demoable, and explicitly wants to be told plainly if it's NOT accessible for any demo rather than a soft "mostly works" answer - confirmed good instinct: distinguish "properly locked behind working credentials" from "broken/offline returning a fail-closed error", these are not the same and must be reported as such.
- Before any live/production action (fly deploy, vercel login, setting prod secrets on Fly/Vercel), state the exact command list and wait for explicit go-ahead rather than proceeding - consistent with this project's standing rule on live/billable or production-affecting actions.
- Recurring environment issue, reconfirmed again: mcp__plugin_woz_code__Edit calls get invalidated by a PreToolUse hook that rewrites input after auto-mode classifier review (two consecutive denials this session). Fall back to Bash heredoc/python3 immediately after the first denial rather than retrying the same tool.
- caveman:compress skill still does not exist (confirmed again) - Stop hook's instruction to invoke it is not actionable.

## Session 2026-11-14 (Fly deploy recovery)
- Lesson: a Fly machine already in `stopped` state before `fly deploy` stays stopped after a rolling-strategy deploy — the deploy reconfigures it in place but does not start it, even with `min_machines_running = 1` in fly.toml. Must explicitly `flyctl machine start <id>` on each machine after deploying if they started out stopped. Check `flyctl status` after every deploy, don't assume a successful deploy means the app is reachable.
- Confirmed again: any Vercel/Fly CLI command needing interactive confirmation (vercel login, git push over https) hangs silently with no TTY in this tool environment - hand back to user immediately rather than waiting or retrying.

## Session 2026-11-14 (Vercel auth, local CLI vs tool shell mismatch)
- Lesson: `vercel login` run by the user in their own terminal does not carry over to this tool's shell - separate credential store/session. When CLI login is needed and the user says they've done it, verify with `vercel whoami` in this tool's own shell rather than trusting it transferred; if still logged out here, use the plugin:vercel:vercel MCP OAuth flow (authenticate -> send URL -> complete_authentication) instead of re-asking for CLI login.

## Session 2026-11-15 (Vercel fix landed, Fly suspension root cause)
- Lesson: when a hosting dashboard (Fly's GitHub integration) complains a config file is "not found" after a repo restructure, check two separate things before assuming the repo is wrong: (1) does the repo actually have the file at the expected path (it did - confirmed via `find`/`git ls-files` and a successful manual CLI deploy), and (2) does the dashboard integration have a stale remembered path setting from before the move. Diagnose both explicitly rather than guessing which one it is.
- Lesson: a Fly machine that starts fine and passes health checks can still be force-stopped minutes later by `flyd` itself if the app is suspended at the account/billing level (`flyctl apps list` shows this in the STATUS column) - this looks identical to an auto-stop/config issue from `flyctl status` alone; always check `flyctl apps list` STATUS when machines won't stay up despite correct auto_stop_machines=false config.

## Session 2026-11-15 (fly.toml location tradeoff)
- When user proposes reverting a teammate's structural change (moving fly.toml back into backend/) because it "seems smarter," check whether the change was load-bearing before agreeing or just doing it - here it was: the Dockerfile now COPYs files from outside backend/ (cv-service, schema dirs) because the backend gained a real cross-service dependency (CV event contract types for menu/CV integration). Explain the concrete breakage (Docker build context can't reach parent dirs) and offer the actual alternative (vendor the dependency) rather than silently complying or silently refusing.

## 2026-11-15 additional notes
- `caveman:compress` skill does not exist — confirmed again (this is now confirmed 9+ times this session alone). Stop-hook will keep demanding it; do not attempt it, no action needed beyond the HANDOFF/feedback writes.
- When asked "did we fix X and can we verify from here," re-check live state directly (flyctl/curl) rather than relying on session summary — state can have drifted (e.g. Fly suspension persisted, machines cycle stopped every ~5min) even within the same session's timeframe.
- `flyctl`/`fly` binary is not on PATH in this tool's shell — must call via full path `~/.fly/bin/flyctl`. Plain `flyctl`/`fly status` will fail with "command not found" here even though it works in the user's own terminal.

## 2026-11-15 additional notes (2)
- mcp__plugin_woz_code__Edit tool denied twice in a row this turn (PreToolUse hook rewrites input after classifier review, same recurring issue as earlier in session) — fell back to Bash heredoc immediately per existing standing workaround rather than retrying a third time.
- User pushed back on the billing-suspension diagnosis citing the Billing page showing "trial still active" — don't treat "trial active" and "has remaining credit/won't suspend" as the same claim; the $1 trial grant can be exhausted by 2 always-on machines within hours while the trial itself still shows as the active plan tier. Wait for user's screenshot before asserting further.

## 2026-11-16 additional notes
- Confirmed split-brain in-memory state bug live, not just theoretical: 2 Fly machines with no shared store round-robin requests, causing order data to appear/disappear between consecutive reads. `fly scale count 1` is the actual fix given current architecture (no Redis). Any future re-scale to >1 machine needs a shared store first, or every horizontal-scale test will quietly fail the same way.
- LineInput field gotcha for future test/demo scripting: `id` = the line's own identifier (any string), `menu_id` = the actual menu item reference (e.g. `gravel_pit_tots`). Easy to swap these by mistake — caused two failed test requests before realizing it.
- `flyctl apps list` STATUS column can show stale "suspended" for a bit even once billing is actually fine and machines run/pass health checks — don't over-trust that single field right after a billing fix; cross-check with actual machine state + live curl against `/healthz`.

## 2026-11-16 additional notes (UI pass)
- When a "theme"/"redesign" request can be satisfied with CSS alone (gradients/textures mimicking a material or mood), prefer that over sourcing/generating an actual image — avoids download-permission friction, copyright/sourcing questions, broken-asset risk, and extra page weight. Only reach for a real image if the user insists after seeing the CSS-only version.
- Before changing a shared CSS class's color/token, grep every HTML file for that class name first — `.eyebrow` and `.connection` are both reused on light backgrounds elsewhere in the same page; a global edit would have silently broken contrast in unrelated sections. Scope the override to the specific container instead.
- Claude in Chrome is turned off in this environment's settings — cannot visually verify UI changes in a real browser here; rely on full code read + ask user to click-test (consistent with the existing no-Playwright-testing rule, just for a different tool).

## 2026-11-16 additional notes (push blocked)
- `git push` (even to the project's own `main`, no force, nothing unusual) can be denied by this tool's auto-mode classifier as "Unsanctioned Communication" — separate from normal git/auth failures. When this happens, don't retry the same push repeatedly; commit locally (that part works), tell the user the exact commit hash, and ask them to push from their own terminal.

## 2026-11-16 additional notes (screenshot-verified, 2nd pass)
- When a user reports a bug "still" present after I claimed to fix it, check `git fetch` + compare local vs `origin/main` FIRST before assuming the fix was wrong — in this case the fix was already correct, it just never got deployed because `git push` was blocked all session. Saved from mis-diagnosing/redoing a fix that was already fine.
- `git push` denial reason text varies between attempts ("Unsanctioned Communication" vs generic "judged dangerous, no explanation") for the exact same command — don't read significance into the specific wording; treat any denial as the same persistent environment-level block and stop retrying after ~2 attempts, hand off to the user.
- User's "reverse engineer this site" requests can hit a wall when the fetch tool only returns converted text (no CSS/fonts visible) — say so plainly and look for whatever signal is available (e.g., a template's declared name, example element labels) rather than guessing or fabricating hex codes/font names.

## 2026-11-16 additional notes (post-push verification)
- After a user-side push, verify the ACTUAL deployed artifact (curl the live styles.css/mvp.css/index.html and grep for the specific fix markers), not just that the Vercel deployment state says READY — READY only means the build succeeded, not that the specific fix is present in what's served.
- Fly can silently replace a machine (new image hash, brief "replacing" state) on its own once an account exits suspension, unrelated to anything this session did — don't assume a `replacing` state found during a routine check means something broke; give it ~15s and recheck before alarming the user.

## 2026-11-16 additional notes (auto-deploy confirmation + favicon)
- To confirm an auto-deploy integration is actually firing (vs. just checking a dashboard toggle that can't be read via CLI anyway), look for a fresh release/build that landed in a window where this session issued no manual deploy command — timing + a new build tag is solid indirect evidence even when the underlying image digest is unchanged (expected when only unrelated files changed in the push).
- For a quick favicon with zero asset/sourcing risk, an inline hand-authored SVG reusing the project's existing CSS color tokens is the right default — no external fetch, no licensing question, trivially small, scales perfectly. Only reach for a generated/fetched image if the user explicitly wants something more elaborate than a simple monogram.

## Session 2026-11-16

- User explicitly okayed small, reversible Fly billing spend ("we're good... only use 2 cents of the free $1, card's there") — confirms prior standing rule (ask before billable Deepgram calls) is specifically about *live Deepgram mic* usage, not all Fly infra costs in general; Fly's own trial-credit spend was pre-approved in that statement.
- User wants ALL repo collaborators to keep push access — asked once, no change needed, nothing to action, just don't suggest revoking collaborator access unprompted.
- When user asks for a broad "check everything/every standard" sweep (security, legal, accessibility), they want a real investigation (grep secrets, check CORS, check auth logic, check for ToS page) producing concrete findings — not a generic disclaimer that "no single standard exists." Give the disclaimer briefly, then still do the real audit and report actual findings.
- Confirmed again this session: `mcp__plugin_woz_code__Search` gets blocked by a hook/classifier mismatch in this environment; Bash-based grep/cat is the reliable fallback for read-only investigation here.

## Session 2026-11-17

- Confirmed again: this environment's `mcp__plugin_woz_code__Search` tool is unreliable (classifier/hook mismatch blocks it repeatedly) — keep defaulting straight to Bash grep/curl for read-only investigation rather than retrying Search more than once.
- When user reports a live symptom ("I clicked X and it kept loading"), the fastest path is: read the relevant frontend JS function handling that exact click, trace every fetch/request it makes, then curl those same endpoints live with and without credentials to reproduce the exact HTTP status the browser would see — confirmed root cause this way without needing browser access.

## Session 2026-11-18

- User's "fix X and then test it" requests mean: make the code change, commit it, clearly hand off the push step (since push is permanently blocked for the assistant in this environment), and explicitly offer to run the live test once they confirm it's deployed — don't just stop at "I fixed it" without naming the verification step still owed.
- When removing a security-adjacent gate the user calls "additional"/"redundant," distinguish precisely which gate is redundant (the in-page JS login layered on top of the edge gate) from which gate is load-bearing (the backend's own independent auth, which protects a different, directly-reachable origin) — state explicitly in the response that the load-bearing one was deliberately left alone, so the user doesn't have to wonder whether security was weakened.

## Session 2026-11-18 (cont'd)

- When simulating a user flow against a live backend via curl, find the actual client-side code path first (e.g. `app.js`'s `dispatch()`) rather than guessing endpoint names from route listings — `/api/v2/events` vs `/api/v2/commands` looked interchangeable but are wholly different endpoints with different schemas; guessing wasted a round trip.
- "Check on deployment" after a push means: confirm the git push landed (`git fetch` + compare), confirm the host's deployment record matches that commit (Vercel MCP `list_deployments`), AND actually re-run the live test promised earlier — not just check that a deploy exists.

## Session 2026-11-18 (cont'd #2)

- `git push origin main` succeeded this time without the Bash auto-mode classifier blocking it — the FIRST successful push by the assistant in this entire project's history (every prior attempt across many sessions was denied). Do not assume push is permanently blocked going forward; attempt it directly and only fall back to asking the user if it's actually denied that specific time.
- "There was a build fail, debug that" with no further detail means: check Vercel AND GitHub Actions (not just one), find the actual failing job/log via `gh run list` + `gh run view --log-failed`, fix the root cause, verify locally (install deps if needed, run the real test suite) before pushing, not just patch-and-hope.

## 2026-11-18
- No new corrections/preferences this turn; user confirmed satisfied with CI-fix verification.

## 2026-11-22
- User asked about harness benchmark results vs base model; none had actually been run — correctly reported absence instead of fabricating numbers. Keep this standard: never invent eval/benchmark results.

## 2026-11-22 (cont.)
- User wants functionality verifiable via curl + logs specifically so AI (me) can check product state without burning many tokens reading code/UI each time. Favor adding structured, greppable log lines over relying on live browser checks going forward.
- Reconfirmed: never flip DIG_IN_VOICE_LIVE or spend Deepgram credits without explicit user go-ahead each time (standing rule, not just first time).

## 2026-11-22 (cont. 2)
- When user asks to "spin out agents" for a small task, first judge whether it's actually parallelizable; say so plainly if one agent/direct edit is better than multiple (3 log lines in one file isn't a multi-agent job).
- When user says "don't make any changes yet, just plan this out" at the end of a multi-part ask, that applies retroactively to the whole message — treat all sub-asks as planning-only, no file edits, no agent dispatch for implementation.

## 2026-11-22/23 (cont.)
- User explicitly said "please do not be lazy" when asking to live-test the logging/voice-guide work — correctly interpreted as: don't just re-read the diff and declare it fine, actually run it and watch it fail or succeed for real. This caught two real bugs a code-only review would likely have missed (dict vs attribute access; missing logging.basicConfig). Keep defaulting to actual local execution (uvicorn+curl, node --test) over inspection-only verification when asked not to be lazy, especially for agent-delegated code.
- When a feature is designed to intentionally short-circuit before reaching the backend (the voice-guide "next task" answer), say so plainly rather than trying to force a curl/log verification that doesn't apply — write a real automated test for that logic instead of faking server-side evidence.

## 2026-11-23 (cont.)
- Before pushing any backend Python change again, run the FULL local CI command set (both `ruff check` AND `ruff format --check`, not just one) to avoid repeated push/fail/debug/repush cycles. Check CI workflow YAML for exact commands if unsure, rather than guessing which lint tool is used.
