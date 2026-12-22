# Progress

Read this first, update it last. Last update: 2026-12-22.

## Now
- The repository is public by the owner's choice (docs/DECISIONS.md).
- Next: the launch content, one unit per commit. Then the owner steps in one GitHub issue.

## Phases
| Phase | State | Left to do |
|---|---|---|
| 0 Setup | Built. The first CI run passed everything except a noisy Lighthouse step | Green CI run, Vercel project (owner), one issue with the owner steps |
| 1 Design system | Built. Lighthouse on mobile: performance 97 to 100, accessibility 98 or more. axe clean in three themes | Same check on real content |
| 2 Content model | Built. Every validator rule has a failing test. 23 concepts, 39 glossary terms, each checked against an official page | Eight Azure names that could not be opened yet |
| 3 Wire | Built. CISA KEV and 20 feeds verified | Google Threat Intelligence feed, three good daily runs, one run without the token |
| 4 Launch content | In progress. `automation/backlog.yaml` shows which launch units are done | The other units marked `launch: true`, then a review round for each |
| 5 Drills | Built and tested, weekly quiz included | |
| 6 Self-running | Workflows written, linted and tested in parts on this machine | No workflow has run on GitHub yet |
| 7 Handover | Runbook written | Owner steps, launch issue |

## Known gaps
- The Claude steps in the workflows have never run. They need the owner's token.
- `az` and `gcloud` commands are checked by the reviewer, not by a script.
