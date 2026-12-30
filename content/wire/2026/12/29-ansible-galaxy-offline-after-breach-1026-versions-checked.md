---
title: Ansible Galaxy is offline after a breach, and users should check what they pulled
firstSeen: 2026-12-29T14:00:00.000Z
published: 2026-12-28T21:39:48.000Z
trust: research
stage: developing
relevance: 7
top: false
role:
  - devsecops
  - cloud-platform
theme:
  - supply-chain
  - ci-cd
concept:
  - secrets.store
  - detect.threat
cves: []
kev: false
summary: StepSecurity says malicious uploads reached Ansible Galaxy from December 7. They aimed at Galaxy's own credentials and at the GitHub tokens of its users, not at people who install collections. StepSecurity checked 1,026 collection versions published since then and found no harmful change in what users install. It says this is not an all-clear. Galaxy has been offline since December 26, and BleepingComputer reports that Red Hat took it down while it investigates. Red Hat has not yet published a cause.
whyItMatters: Galaxy is a shared warehouse for automation code. If the warehouse is broken into, every build that fetched from it needs a second look. Your pipeline may hold keys to many servers.
whatToDo:
  - "List every build or job that downloaded from Galaxy since December 7. Keep your cached copies and do not purge them yet."
  - "Compare the collections you use with the publisher's own git tags or a trusted mirror. Galaxy community content is unsigned."
  - "If you ever signed in to Galaxy with GitHub, revoke the Ansible Galaxy OAuth app and rotate any publishing token."
  - "Wait for Red Hat's list of affected versions before you download from Galaxy again."
sources:
  - id: s1
    title: "Ansible Galaxy Compromise: What We Verified Across 1,026 Collection Versions, and How to Check Your Exposure"
    url: https://www.stepsecurity.io/blog/ansible-galaxy-compromise-what-we-verified-how-to-check-exposure
    publisher: StepSecurity
    tier: T3
    published: 2026-12-28
    supports:
      - summary
      - whatToDo
  - id: s2
    title: Red Hat takes Ansible Galaxy offline following security breach
    url: https://www.bleepingcomputer.com/news/security/red-hat-takes-ansible-galaxy-offline-following-security-breach
    publisher: BleepingComputer
    tier: T2
    published: 2026-12-29
    supports:
      - summary
story: ansible-galaxy-offline-after-breach-1026-versions-checked
updates:
  - { date: 2026-12-30, note: "SecurityWeek reports that Red Hat is investigating. Its summary says a zero-day flaw let an attacker run code during collection imports and expose API tokens, GitHub tokens and admin credentials in public logs. Only the summary was read, as the page did not open. Red Hat's own notice is still awaited." }
---
