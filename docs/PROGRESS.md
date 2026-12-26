# Progress

Read this first, update it last. Last update: 2026-12-26.

## Now
- The repository is public by the owner's choice (docs/DECISIONS.md).
- All 24 launch pages passed the independent review with 87 to 96 points. A page passes with 85 points and no blocking finding. Reviewers had fresh context, checked at least ten claims for each page, and there were two rounds.
- The site is live at https://rampart-red.vercel.app, still hidden from search engines. All 182 pages, the search and the drills were tried there on 2026-12-22.
- The owner steps are done ([issue 5](https://github.com/Ishaan-03/Rampart/issues/5)). The first real news run published five summaries on 2026-12-22. The first unattended content run published CP2 and CP3 on 2026-12-23, after the reviewer had blocked earlier versions. What went wrong on the way is fixed (docs/DECISIONS.md).

## Phases
| Phase | State | Left to do |
|---|---|---|
| 0 Setup | Done. CI is green, and Vercel publishes each push | |
| 1 Design system | Built. Lighthouse on real pages, mobile: performance 98 to 100 with compression, accessibility 100. axe clean in three themes | |
| 2 Content model | Built. Every validator rule has a failing test. 23 concepts, 78 glossary terms, each checked against an official page. The build links terms on first use |  |
| 3 Wire | Done. Good runs on 23, 24, 25 and 26 December, all started by the schedule. The run on GitHub without the owner's token publishes in headline mode (2026-12-22) | |
| 4 Launch content | Done. 12 of 12 cases and 12 of 12 playbooks passed the review | |
| 5 Drills | Built and tested, weekly quiz included | |
| 6 Self-running | Done. All five workflows have run on GitHub. CP2 and CP3 (23 December) and IA6 and IA7 (26 December, started by the schedule) were written, reviewed and published without a person. Bad drafts are blocked | |
| 7 Handover | Done. Runbook, owner steps and a user guide for the owner | Public launch, whenever the owner wants it |

## Known gaps
- In one writer session on 2026-12-23, all edits to a playbook were refused for a reason the log did not show. It did not happen again on 2026-12-26, and the log now prints the reason. The gates were tested by hand on 2026-12-22: one good draft and eleven bad ones went through the real gates, and only the good one passed. The publish step ran against a throwaway repository for the results pass, paused, blocked and a forbidden file.
- Microsoft Graph commands have no automatic check. All of them were compared with the official reference by hand on 2026-12-22.
- The full CNIL decision on France Travail is on Légifrance, which refuses automated readers. The page uses the CNIL's own summaries.
