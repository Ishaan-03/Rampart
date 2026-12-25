---
title: Adoptium bot accounts leaked CI secrets and changed a signed Temurin download listing
firstSeen: 2026-12-25T12:00:00.000Z
published: 2026-12-24T17:33:41.000Z
trust: research
stage: developing
relevance: 7
role:
  - devsecops
  - cloud-security
theme:
  - supply-chain
  - ci-cd
concept:
  - supply.signing
  - secrets.store
cves: []
kev: false
summary: StepSecurity says two Adoptium bot accounts pushed 61 commits to 11 repositories on December 24. It says workflows printed release secrets in public logs, logged in to Azure, and a Temurin 17 Linux download link was changed for about four minutes with a valid signature. StepSecurity found no Adoptium statement and says it is unclear whether this was an authorised test. Adoptium has not confirmed the details.
whyItMatters: Build bots hold the keys that sign and publish software. If they are abused, users get trusted-looking downloads.
whatToDo:
  - "Keep signature checks on for apt, dnf, zypper and actions/setup-java. Pause apt installs from the Adoptium repository until Adoptium confirms its credentials are rotated."
  - "Verify any Temurin archive downloaded on or after December 24 against Adoptium's published signature and checksum."
  - "Limit publishing secrets to protected environments and prefer short-lived tokens over long-lived bot tokens."
sources:
  - id: s1
    title: "Adoptium CI Incident: Two Bot Accounts Exposed Release Secrets, Reached Azure, and Re-Signed a Temurin Marketplace Listing"
    url: https://www.stepsecurity.io/blog/adoptium-ci-compromise-bot-accounts-release-secrets-azure-temurin
    publisher: StepSecurity
    tier: T3
    published: 2026-12-24
    supports:
      - summary
      - whatToDo
story: adoptium-ci-bots-leak-secrets-temurin-listing
updates: []
---
