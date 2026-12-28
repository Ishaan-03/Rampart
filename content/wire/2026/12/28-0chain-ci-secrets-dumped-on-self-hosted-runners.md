---
title: 0chain CI jobs dumped secrets on self-hosted runners in 13 repositories
firstSeen: 2026-12-28T14:00:00.000Z
published: 2026-12-28T05:36:46.000Z
trust: research
stage: developing
relevance: 7
top: false
role:
  - devsecops
  - cloud-security
theme:
  - ci-cd
  - supply-chain
concept:
  - secrets.store
  - detect.threat
cves: []
kev: false
summary: StepSecurity reports that from December 21, workflows in 13 0chain repositories ran on newly registered self-hosted runners and wrote repository secrets to files there. It counts 73 secret names, including cloud keys, Docker Hub passwords, and GPG and SSH private keys. Later pull requests, on December 22 and 26, tried to plant SSH keys on the runners, but no job ran. StepSecurity believes a maintainer account was taken over. It has not confirmed this.
whyItMatters: Think of a stranger who gets a spare key cut for your workshop, then copies every key on your board. A runner you registered yourself runs whatever the workflow says. New runners nobody asked for are the warning sign.
whatToDo:
  - "Alert on every new self-hosted runner registration in your GitHub organisations. Ask who added it."
  - "Treat any runner that ran unknown code as lost. Rebuild it from a clean image."
  - "Rotate secrets that such a workflow could read, starting with cloud keys, registry passwords and signing keys."
  - "Keep deployment secrets in environments with branch rules and required reviewers. Set the default GITHUB_TOKEN to read-only."
  - "Limit runner groups and require approval for workflows from outside contributors. Use strong multi-factor sign-in for admins."
sources:
  - id: s1
    title: "0chain CI Incident: Secret Dumping Workflows Targeted Self Hosted Runners Across 13 Repositories"
    url: https://www.stepsecurity.io/blog/0chain-ci-incident-self-hosted-runner-secrets
    publisher: StepSecurity
    tier: T3
    published: 2026-12-28
    supports:
      - summary
      - whatToDo
story: 0chain-ci-secrets-dumped-on-self-hosted-runners
updates: []
---
