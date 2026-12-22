# Progress

Read this first, update it last. Last update: 2026-12-22.

## Now
- The repository is public by the owner's choice (docs/DECISIONS.md).
- All 24 launch pages passed the independent review with 87 to 96 points. A page passes with 85 points and no blocking finding. Reviewers had fresh context, checked at least ten claims for each page, and there were two rounds.
- The site is live at https://rampart-red.vercel.app, still hidden from search engines. All 182 pages, the search and the drills were tried there on 2026-12-22.
- The owner steps are done ([issue 5](https://github.com/Ishaan-03/Rampart/issues/5)). The first real news run published five summaries on 2026-12-22. The first content run was blocked by the reviewer and lost its draft. The reasons are fixed (docs/DECISIONS.md).

## Phases
| Phase | State | Left to do |
|---|---|---|
| 0 Setup | Done. CI is green, and Vercel publishes each push | |
| 1 Design system | Built. Lighthouse on real pages, mobile: performance 98 to 100 with compression, accessibility 100. axe clean in three themes | |
| 2 Content model | Built. Every validator rule has a failing test. 23 concepts, 78 glossary terms, each checked against an official page. The build links terms on first use |  |
| 3 Wire | Built. The run on GitHub without the owner's token publishes in headline mode (2026-12-22) | Three good daily runs in a row |
| 4 Launch content | Done. 12 of 12 cases and 12 of 12 playbooks passed the review | |
| 5 Drills | Built and tested, weekly quiz included | |
| 6 Self-running | Workflows written, linted and tested in parts on this machine. `ci`, `wire-daily`, `maintenance-weekly` and `attack-sync-monthly` have run on GitHub | First real run of the content workflow, after the owner's token is set |
| 7 Handover | Runbook written | Owner steps, launch issue |

## Known gaps
- No page has been published by an unattended content run yet. The gates were tested by hand on 2026-12-22: one good draft and eleven bad ones went through the real gates, and only the good one passed. The publish step ran against a throwaway repository for the results pass, paused, blocked and a forbidden file.
- Microsoft Graph commands have no automatic check. All of them were compared with the official reference by hand on 2026-12-22.
- The full CNIL decision on France Travail is on Légifrance, which refuses automated readers. The page uses the CNIL's own summaries.
