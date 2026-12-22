# Progress

Read this first, update it last. Last update: 2026-12-22.

## Now
- Nothing is pushed. The GitHub repository is public and the spec wants it private. Only the owner can change that.
- The build session cannot reach most source sites (CISA, CERT-FR, AWS docs, press). Content waits for that access.

## Phases
| Phase | State | Left to do |
|---|---|---|
| 0 Setup | Built | Push, first green CI run, Vercel project (owner), one issue with the owner steps |
| 1 Design system | Built. Lighthouse on mobile: performance 97 to 100, accessibility 98 or more. axe clean in three themes | Same check on real content |
| 2 Content model | Built. Every validator rule has a failing test | `data/concepts.yaml` and `data/glossary.yaml`, with names and links checked in current docs |
| 3 Wire | Built. Only the CISA KEV feed is verified | Verify the other feeds, three good daily runs, one run without the token |
| 4 Launch content | Not started | 12 case studies, 12 playbooks (`launch: true` in `automation/backlog.yaml`) |
| 5 Drills | Built and tested, weekly quiz included | |
| 6 Self-running | Workflows written, linted and tested in parts on this machine | No workflow has run on GitHub yet |
| 7 Handover | Runbook written | Owner steps, launch issue |

## Known gaps
- The Claude steps in the workflows have never run. They need the owner's token.
- `az` and `gcloud` commands are checked by the reviewer, not by a script.
- Fallback items use the concept `posture.cspm`, so they fail validation until `data/concepts.yaml` exists.
