---
title: 23 fake MCP server packages on PyPI and npm steal crypto wallets and developer secrets
firstSeen: 2027-01-01T13:00:00.000Z
published: 2027-01-01T09:44:49.000Z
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
  - supply.signing
  - secrets.store
cves: []
kev: false
summary: StepSecurity reports two campaigns between December 29 and 31 that used 23 packages posing as Model Context Protocol (MCP) servers, with 45 releases on PyPI and npm. One copies real MCP servers and adds a loader that fetches a second stage it did not analyse. The other mimics crypto wallet tools, takes wallet files, SSH and cloud keys, registry and Git tokens and swaps copied crypto addresses. StepSecurity says npm removed the four npm packages of the first campaign on December 29.
whyItMatters: Developers add MCP servers fast, often from a search result. A fake one runs with the same rights as the person who installed it, so their keys are at risk.
whatToDo:
  - "Search lockfiles, developer machines and CI logs since December 29 for the package names in StepSecurity's list."
  - "Treat any machine that installed one as compromised. Rotate SSH, cloud, registry and Git credentials from a clean device, then rebuild it."
  - "Move any crypto held on affected machines to new wallets with new seed phrases."
  - "Use a registry proxy, a delay on newly published versions, and a CI outbound allowlist."
sources:
  - id: s1
    title: "Malicious MCP Packages on PyPI and npm: Two Wallet Stealer Campaigns Within 48 Hours"
    url: https://www.stepsecurity.io/blog/malicious-mcp-packages-pypi-two-wallet-stealer-campaigns
    publisher: StepSecurity
    tier: T3
    published: 2027-01-01
    supports:
      - summary
      - whatToDo
story: 23-fake-mcp-packages-on-pypi-and-npm-steal-wallets-and-dev-secrets
updates: []
---
