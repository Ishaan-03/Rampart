---
title: Open Mercato CI logs exposed 32 secrets, including npm and signing keys
firstSeen: 2026-12-27T12:00:00.000Z
published: 2026-12-27T01:22:41.000Z
trust: research
stage: developing
relevance: 7
top: false
role:
  - devsecops
  - cloud-security
theme:
  - supply-chain
  - ci-cd
concept:
  - secrets.store
  - supply.signing
cves: []
kev: false
summary: StepSecurity reports that on December 26 an attacker with a compromised maintainer account opened short-lived pull requests in six Open Mercato repositories. Their workflows printed 32 stored secrets into public logs, including npm tokens, a release app key and code-signing material. StepSecurity says a preview package build then reached npm with a valid provenance record. It also says the maintainers had not confirmed containment or key rotation when it wrote, and that how the account was taken over is unknown.
whyItMatters: Think of a safe whose combination was read out loud in a public hall. Closing the pull requests did not help, because the logs stayed readable. Provenance only shows where a package was built, not that someone reviewed it.
whatToDo:
  - "If you use Open Mercato or Cezar packages, stay on reviewed, pinned versions. Check lockfiles for the preview build 0.22.0-pr3162.8764."
  - "Hold Cezar desktop updates, also through Homebrew, until the maintainers confirm that signing keys and the release app key were rotated."
  - "In your own GitHub organisation, look for workflow runs that are not on the default branch and for pull requests closed within an hour of opening. Treat their logs as leaked."
  - "Revoke exposed publish, signing and cloud tokens at the provider first. Then delete the runs."
  - "Keep publishing secrets in protected environments, limited to protected branches and tags. Keep preview publishing away from release keys."
sources:
  - id: s1
    title: "Open Mercato CI Incident: A Compromised Maintainer Account Targeted Six Repositories and Exposed 32 Stored CI Secrets"
    url: https://www.stepsecurity.io/blog/open-mercato-ci-incident-maintainer-account-ci-secrets-npm
    publisher: StepSecurity
    tier: T3
    published: 2026-12-27
    supports:
      - summary
      - whatToDo
story: open-mercato-ci-secrets-printed-in-public-logs
updates: []
---
