---
title: MongoDB Ops Manager has a critical flaw that can hand over admin control
firstSeen: 2026-12-26T14:00:00.000Z
published: 2026-12-23T12:00:00.000Z
trust: official
stage: confirmed
relevance: 5
top: false
role:
  - cloud-security
  - cloud-platform
theme:
  - misconfiguration
  - identity
concept:
  - detect.threat
  - posture.cspm
cves: []
kev: false
summary: CERT-FR lists a vulnerability in MongoDB Ops Manager that lets an attacker bypass a security control. BleepingComputer reports that MongoDB rates it critical and that an attacker could reset the Global Owner password and gain full admin rights. Rampart has not read MongoDB's own notice, so versions and fixes are not listed here, and no exploitation has been reported.
whyItMatters: Ops Manager controls backups and monitoring for many database clusters. Whoever owns it can reach the data and the settings of everything it manages.
whatToDo:
  - "Check whether you run MongoDB Ops Manager and which version."
  - "Read MongoDB's security notice for the fixed versions and apply them."
  - "Limit who can reach the Ops Manager interface, and review recent password-reset activity on the Global Owner account."
sources:
  - id: s1
    title: Vulnérabilité dans MongoDB Ops Manager (23 décembre 2026)
    url: https://www.cert.cyber.gouv.fr/avis/CERTFR-2026-AVI-1752
    publisher: CERT-FR (ANSSI)
    tier: T1
    published: 2026-12-23
    supports:
      - summary
  - id: s2
    title: MongoDB warns of critical flaw enabling admin password resets
    url: https://www.bleepingcomputer.com/news/security/critical-mongodb-ops-manager-flaw-lets-hackers-reset-admin-passwords
    publisher: BleepingComputer
    tier: T2
    published: 2026-12-24
    supports:
      - summary
      - whatToDo
story: mongodb-ops-manager-critical-flaw-admin-password-reset
updates: []
---
