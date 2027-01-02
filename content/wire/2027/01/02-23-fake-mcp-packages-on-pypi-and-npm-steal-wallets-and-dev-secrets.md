---
title: 23 fake MCP packages on PyPI and npm steal crypto wallets and developer secrets
published: 2027-01-01T09:44:49.000Z
firstSeen: 2027-01-02T12:00:00.000Z
trust: research
stage: confirmed
relevance: 6
top: false
role:
  - devsecops
  - cloud-security
theme:
  - supply-chain
concept:
  - supply.signing
  - secrets.store
cves: []
kev: false
summary: StepSecurity reports two separate campaigns between December 29 and 31. Eight npm packages copied real MCP servers, which are plugins that AI coding tools run, and added a loader. npm removed them the same day. Fifteen PyPI packages posed as wallet tools and took wallet files, SSH keys, cloud and registry credentials and .env files. StepSecurity believes the two campaigns are unrelated.
whyItMatters: Developer laptops hold keys to build systems and clouds. An AI plugin that looks useful runs with those same rights.
whatToDo:
  - "Search install logs and CI job logs for the package names in StepSecurity's list."
  - "If one was installed, treat the machine as compromised: rotate SSH keys, cloud and registry tokens and .env secrets, then consider a rebuild."
  - "Block ntfy.sh on networks that do not use it, and check MCP servers against the publisher before you install."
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
