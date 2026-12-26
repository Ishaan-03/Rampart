# Decisions

One short entry per decision: context, choice, reason.

## 2026-12-22: TypeScript 6.0, not 7.1
- Context: TypeScript 7 is the latest stable release. `eslint-config-next` 16.5 accepts only `<6.1.0`.
- Choice: stay on the 6.0 line.
- Reason: linting has to work. Move up when the Next.js lint config supports it.

## 2026-12-22: ts-fsrs 5.4, not 6.0
- Context: `ts-fsrs` 6 declares Node 24 or later. The build machine runs Node 22.
- Choice: 5.4.x, same FSRS scheduling.
- Reason: no engine mismatch. Revisit when CI and Vercel both run Node 24.

## 2026-12-22: `sharp` is overridden to a patched release
- Context: Velite pulls in a `sharp` version with known high-severity flaws. npm's own fix is a Velite downgrade to 0.0.0.
- Choice: an npm `overrides` entry for `sharp` ^0.35.5.
- Reason: clean audit without losing Velite. Remove the override once Velite updates.

## 2026-12-22: D3FEND data comes from the ontology's GitHub repo
- Context: the spec asks for a monthly D3FEND sync.
- Choice: parse `d3fend-protege.ttl` from `d3fend/d3fend-ontology` and keep only entries with a defensive tactic.
- Reason: it is the official source file. Entries with no tactic (such as D3-ARMA, a statistics model) are not countermeasures.

## 2026-12-22: KEV comes from CISA's GitHub mirror
- Context: CISA publishes the KEV JSON on cisa.gov and in `cisagov/kev-data`.
- Choice: read the GitHub copy.
- Reason: same publisher and same data, on a host that is reachable from every environment used here.

## 2026-12-22: The Claude job cannot write to the repository
- Context: the spec gives the Claude workflow write access and `id-token: write`, and allowlists tools in `.claude/settings.json`.
- Choice: Claude runs in a job with `contents: read` and the workflow's own read-only token. It hands over a patch. A second job, which never sees the Claude token, checks the paths again and commits. `scripts/claude-args.ts` prints the tool allowlist from `sources.yaml` and `citation-domains.yaml`.
- Reason: text from the web can never reach a job that is able to push. It also means the Claude GitHub App is not needed. The allowlist cannot drift from the source list.

## 2026-12-22: A blocked draft becomes a branch and an issue, not a pull request
- Context: the spec leaves a failed unit as an open pull request.
- Choice: the draft goes to `draft/<unit>` and an issue labelled `needs-attention` explains why.
- Reason: GitHub lets Actions open pull requests only after the owner changes a repository setting. An issue needs no extra step.

## 2026-12-22: A failed Wire run is redone, not repaired
- Context: the spec says the next run starts by repairing the failed output.
- Choice: nothing from a failed run reaches `main`, including the list of seen items. The next run therefore sees the same stories again and writes them fresh. The failed output stays on `wire/failed-<date>` for a look.
- Reason: same result with no extra prompt, and no draft with a known fault goes back in.

## 2026-12-22: Page text cannot contain code
- Context: MDX runs as code, and the pages are written by a model that reads the web.
- Choice: the content step rejects imports, exports, `{}` expressions, raw HTML, images, unknown components and links that are not `https://` or internal (`src/lib/safe-markdown.ts`). It also fails when any content file did not become a page.
- Reason: a poisoned source must not be able to run code during the build or in the reader's browser. Velite also skips a broken page and still reports success.

## 2026-12-22: Local actions use the `$/` path
- Context: GitHub recommends `$/` for an action in the same repository, because it is read from the running commit and not from the workspace that Claude writes to. actionlint 1.7.12 does not know the syntax.
- Choice: use it, with one narrow exception in `.github/actionlint.yaml`.
- Reason: safer. Remove the exception when actionlint catches up.

## 2026-12-22: GitHub's free allowance is now counted in dollars
- Context: the spec says 2,000 free minutes. GitHub now gives Free accounts 12 USD of compute a month for private repositories, at 0.006 USD a minute on standard Linux.
- Choice: keep the 1,600-minute guard.
- Reason: 12 / 0.006 is still 2,000 minutes. With no payment method on file, GitHub blocks further use and sends no bill.

## 2026-12-22: AWS commands are checked against the AWS CLI itself
- Context: every CLI command must match the current official reference.
- Choice: `scripts/cli-check.py` compares each `aws` command in the pages with the tables inside the official `awscli` package. Nothing is run against AWS. For `az` and `gcloud`, it asks the tool's own `--help`, and skips a tool that is not installed. The reviewer checks other tools by hand.
- Reason: a plain check catches an invented command or option every time. The playbooks are written for AWS first.

## 2026-12-22: The repository is public
- Context: the spec starts with a private repository. The owner chose to keep it public.
- Choice: public code, issues and job logs. Personal details were taken out of `docs/SPEC.md`.
- Reason: owner's call. Actions minutes are free and unlimited for a public repository, so the usage guard only reports. The site itself still tells search engines to stay away until `PUBLIC_LAUNCH` is on.

## 2026-12-22: Lighthouse uses the median of three runs
- Context: with one run per page, the same code scored 83 on a GitHub runner and 98 to 100 in 15 local runs. Only the script time moved.
- Choice: three runs per page, and the median must reach 95. CI keeps the reports of a failed run for seven days.
- Reason: shared runners are noisy. The target itself did not change.

## 2026-12-22: Workflows publish to the branch they run on
- Context: the workflows pushed to `main`, and that branch does not exist yet. Scheduled runs start from the default branch.
- Choice: push to `$GITHUB_REF_NAME`.
- Reason: works before and after the owner renames the default branch. A run started by hand on another branch cannot change the live site.

## 2026-12-22: Four major updates are held back
- Context: Dependabot proposed TypeScript 7, `ts-fsrs` 6, `@types/node` 26 and ESLint 10.
- Choice: ignore major versions of these four. Minor and patch updates still arrive.
- Reason: `eslint-config-next` does not accept TypeScript 7 yet, `ts-fsrs` 6 needs Node 24, and the types should match the Node 22 that CI uses. Two plugins inside `eslint-config-next` do not list ESLint 10 as supported yet.

## 2026-12-22: An unchecked cloud name is shown as unchecked
- Context: `learn.microsoft.com` was not reachable while the equivalents table was written. Most Azure pages could be read in Microsoft's public docs repositories, some could not.
- Choice: the table says "Not checked yet" for those names. Glossary entries show the page they were checked against, and the validator requires it. The citation allowlist can name one owner on github.com.
- Reason: no source means leave it out.

## 2026-12-22: People are not named in cases
- Context: some attackers were convicted, and some officials are named in reports.
- Choice: no names of convicted or accused individuals, victims or employees. Officials appear only by office. Threat groups appear only as officially attributed.
- Reason: the lesson does not need the name, and a person's page on the internet should not be a side effect of a study page.

## 2026-12-22: The theme menu opens only when it works
- Context: a choice made before the page was ready got lost.
- Choice: the menu is disabled until the script is ready. A browser test covers it.
- Reason: a control that ignores a click is worse than one that waits for a moment.

## 2026-12-22: Playbook DS5 uses the current CISA directive
- Context: the priority table for dependency alerts needs an official basis.
- Choice: BOD 26-04 and the KEV list, as cited in the playbook.
- Reason: it replaced the older rule with fixed deadlines, and its text is public.

## 2026-12-22: The phone test compares with the visible width
- Context: `innerWidth` grows with a page that is too wide on an emulated phone. The overflow test could never fail there.
- Choice: compare `scrollWidth` with `clientWidth`. The fixture has one very long name on purpose.
- Reason: a test that cannot fail tests nothing.

## 2026-12-22: Glossary links are set by the build
- Context: the spec wants glossary terms linked on first use. The reviewers found the same unexplained words on many pages, and links written by hand would be forgotten.
- Choice: each entry in `data/glossary.yaml` lists the words that belong to it (`match`). The build links the first use on each page, with the definition as its title. Headings, code and existing links stay as they are. 39 terms were added.
- Reason: new pages get the links without extra work, and a wrong definition is corrected in one place.

## 2026-12-22: Two more press sites for case studies
- Context: official pages do not report arrests or the end of a court case. Capital One and France Travail had open questions there.
- Choice: CyberScoop and Le Monde Informatique may be cited in case studies, in the group `press-for-case-studies` of `data/citation-domains.yaml`. They are not sources for the Wire.
- Reason: both name their own official source for these facts. Where the original can be opened, such as the opinion of the appeals court, the page cites the original.

## 2026-12-22: Searches must not give a false all-clear
- Context: the second review found commands that stop after 50 or 100 results, skip regions or hide an error. Their answer then looks clean.
- Choice: each search in a page covers everything, or says what it leaves out. "Not checked" is shown as its own result.
- Reason: a beginner trusts an empty list.

## 2026-12-22: Vercel publishes the folder `out` as it is
- Context: on the live site the search index was missing. Pagefind writes it after `next build`, and Vercel's Next.js mode did not pick it up. The tests could not see this, because they check the folder itself.
- Choice: `vercel.json` sets the framework to "Other" and the output to `out`. The weekly maintenance job asks the live site for its main pages and the search index.
- Reason: what goes online is now exactly what the tests check.

## 2026-12-22: What the first real runs with Claude taught us
- Context: the first content run could not save its result, because the branch had moved on while it was writing. Two of its three reviews left no file. The first news run kept feed headlines as titles, could not open GitHub for two Kubernetes notices, and was missing in the run log.
- Choice: each job checks out the newest version of the branch, and `scripts/push.sh` puts its commit on top of newer work. A review without a file is repeated once and never counts. Jobs without a command line no longer see that tool. Kubernetes notices come from the JSON feed with their full text, and headlines without a summary wait in `automation/state/pending.json` with the publisher's text.
- Reason: a result that took twenty minutes must not get lost, and a missing review must not cost a fix round.

## 2026-12-23: A blocked draft keeps its review
- Context: the first full content run was blocked three times because a claim was contradicted by its source. The writer was told to fix the blocking list only, so it never learned which claim. The spec asks for a retry "with fresh research".
- Choice: the review stays with the parked draft, and the issue shows it. The next run continues that draft before anything new, and opens the sources of the failed claims again. If it fails once more, the unit is parked.
- Reason: a second chance without the review repeats the first mistake.

## 2026-12-23: Eight stories a day also hold for headline mode
- Context: two news runs on one day published 16 stories, 8 of them bare headlines.
- Choice: headline mode counts what the day already has.
- Reason: no filler.

## 2026-12-23: A fix round must change something
- Context: the first automatic pages passed the review with 90 points, although one wrong claim was still in them. The first reviewer had found it, the writer's edits were refused, and the second reviewer overlooked it. The page was corrected by hand within the hour.
- Choice: if a review asks for changes and the draft comes out identical, the round does not count and nothing is published. Each new reviewer first goes through the findings of the one before. The log names each refused tool with the reason.
- Reason: a fresh pair of eyes is good, but it must not make a known error disappear.

## 2026-12-26: The relevance score sees attacks, not only cloud words
- Context: after four days, stories such as an exploited ServiceNow flaw, reported by two outlets, had a score of 0. The score only knew words such as "cloud" or "OAuth", and the writer skipped what was low.
- Choice: active exploitation in the words of a story counts like a KEV entry. Passwords, backdoors, supplier breaches and more SaaS names count too. A script marks other outlets with the same rare name in the title (`related`), which adds two points to a story that already has three. The writer goes through the whole inbox.
- Reason: the rules for publishing stay the same. Only the chance to be looked at is fairer.
