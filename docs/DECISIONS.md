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
