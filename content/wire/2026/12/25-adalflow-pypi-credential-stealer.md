---
title: Python package AdalFlow 1.1.5 to 1.1.13 carried a credential stealer, now removed
firstSeen: 2026-12-25T12:00:00.000Z
published: 2026-12-25T00:26:55.000Z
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
summary: StepSecurity reports that nine versions of adalflow, a Python framework for LLM apps, were published on December 24 with code that runs on import. It says the code takes AI and cloud keys, Git and registry tokens, SSH keys and browser data, and keeps running after uninstall. The malicious code was not in the project's GitHub repository, and StepSecurity says how the attacker got publish access is unknown. It reports PyPI removed the packages.
whyItMatters: Importing the package was enough to leak secrets, so any build job or laptop that installed it may have lost every key it could reach.
whatToDo:
  - "Search lockfiles, images, mirrors and CI logs for adalflow 1.1.5 to 1.1.13, and pin 1.1.4."
  - "Treat any host that imported an affected version as compromised. Rotate its reachable credentials from a clean machine, then rebuild it."
  - "Block the two related package names in your proxies and review outbound traffic from December 24."
sources:
  - id: s1
    title: "AdalFlow Compromised on PyPI: Versions 1.1.5 to 1.1.13 Ship a Credential Stealer That Runs on Import"
    url: https://www.stepsecurity.io/blog/adalflow-pypi-supply-chain-attack
    publisher: StepSecurity
    tier: T3
    published: 2026-12-25
    supports:
      - summary
      - whatToDo
story: adalflow-pypi-credential-stealer
updates: []
---
