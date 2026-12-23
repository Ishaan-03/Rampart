---
title: Python package pymilvus 3.0.6 carried a credential stealer, now removed from PyPI
firstSeen: 2026-12-23T10:00:00.000Z
published: 2026-12-22T09:43:15.000Z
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
summary: StepSecurity reports that pymilvus 3.0.6, the Milvus Python SDK, shipped on December 22 with code that runs on import and tries to collect environment variables and cloud, Git and AI-tool credentials. It says the project's own automation account pushed the change and its own publish workflow released it. StepSecurity says two bugs stop the data being sent, but they are easy to fix. It reports PyPI has removed the version.
whyItMatters: The release came through the project's own trusted pipeline, so signature and source checks would not have flagged it.
whatToDo:
  - "Search lockfiles, images and CI logs for pymilvus 3.0.6 or 3.1.0rc122, and pin 3.0.5."
  - "Rebuild affected images and clear package caches and mirrors."
  - "As a precaution, rotate credentials that jobs importing the package could reach."
sources:
  - id: s1
    title: "pymilvus Compromised on PyPI: Version 3.0.6 Ships a Credential Stealer Through the Project's Own Release Pipeline"
    url: https://www.stepsecurity.io/blog/pymilvus-compromised-pypi-3-0-6-credential-stealer
    publisher: StepSecurity
    tier: T3
    published: 2026-12-22
    supports:
      - summary
      - whatToDo
story: pymilvus-3-0-6-pypi-credential-stealer
---
