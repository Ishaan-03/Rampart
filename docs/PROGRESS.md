# Progress

Read this first, update it last. Last update: 2026-12-22.

## Now
- The repository is public by the owner's choice (docs/DECISIONS.md).
- All 24 launch pages are written and had a first independent review. Every blocking and important finding is corrected. The second review round is running. A page passes with 85 points and no blocking finding.
- The owner steps are in [issue 5](https://github.com/Ishaan-03/Rampart/issues/5).

## Phases
| Phase | State | Left to do |
|---|---|---|
| 0 Setup | Built. CI is green on the working branch | Vercel project (owner) |
| 1 Design system | Built. Lighthouse on real pages, mobile: performance 98 to 100 with compression, accessibility 100. axe clean in three themes | |
| 2 Content model | Built. Every validator rule has a failing test. 23 concepts, 78 glossary terms, each checked against an official page. The build links terms on first use |  |
| 3 Wire | Built. The run on GitHub without the owner's token publishes in headline mode (2026-12-22) | Three good daily runs in a row |
| 4 Launch content | 12 of 12 cases and 12 of 12 playbooks written, linked and validated | Second review round, then its fixes |
| 5 Drills | Built and tested, weekly quiz included | |
| 6 Self-running | Workflows written, linted and tested in parts on this machine. `ci` and `wire-daily` have run on GitHub | First real run of the content and maintenance workflows, after the owner's token is set |
| 7 Handover | Runbook written | Owner steps, launch issue |

## Known gaps
- The Claude steps in the workflows have never run. They need the owner's token.
- `az`, `gcloud` and Microsoft Graph commands have no script like `cli-check.sh`. All of them were checked by hand against the official reference on 2026-12-22.
- The full CNIL decision on France Travail is on Légifrance, which refuses automated readers. The page uses the CNIL's own summaries.
