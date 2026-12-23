---
title: Node.js 26 flaw lets bad JSON crash or take over apps on Google Cloud
firstSeen: 2026-12-23T12:00:00.000Z
published: 2026-12-21T21:08:50.432Z
trust: official
stage: confirmed
relevance: 7
role:
  - cloud-platform
  - devsecops
theme:
  - supply-chain
concept:
  - supply.signing
  - detect.threat
cves:
  - CVE-2026-143945
kev: false
summary: Google Cloud rates CVE-2026-143945 Critical. In Node.js 26 before 26.15.1, malformed input to JSON.parse can corrupt memory. An unauthenticated remote user could crash the process or run code. Node.js 22 and 24 are not affected. Google says App Engine, Cloud Run, Cloud Run functions and its buildpacks are in scope, and patched runtimes are available.
whyItMatters: Almost every web API parses JSON from strangers, so one bad request could reach the bug.
whatToDo:
  - "Find workloads that run Node.js 26 below 26.15.1, including images that pin a version."
  - "With automatic base image updates on, Google says no action is needed. Otherwise rebuild and redeploy on 26.15.1 or later."
  - "Update any pinned version in package.json engines.node or build variables before you redeploy."
sources:
  - id: s1
    title: "GCP-2026-101"
    url: https://docs.cloud.google.com/support/bulletins/index
    publisher: Google Cloud security bulletins
    tier: T1
    published: 2026-12-21
    supports:
      - summary
      - whatToDo
story: nodejs-26-json-parse-flaw-affects-google-cloud-runtimes
---
