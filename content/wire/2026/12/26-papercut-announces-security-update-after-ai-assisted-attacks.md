---
title: PaperCut NG and MF flaws are being attacked ahead of a December 29 fix
firstSeen: 2026-12-26T14:00:00.000Z
published: 2026-12-24T12:00:00.000Z
trust: official
stage: developing
relevance: 5
top: false
role:
  - cloud-security
  - devsecops
theme:
  - edge-devices
concept:
  - detect.threat
  - posture.cspm
cves: []
kev: false
summary: France's CERT-FR says PaperCut announced in advance a major security update for PaperCut NG and MF, planned for December 29. CVE numbers and technical details come with that release. BleepingComputer reports that PaperCut warns attackers are using AI tools against internet-facing NG and MF servers. Rampart has not read PaperCut's own notice, so the scope of the attacks is unconfirmed.
whyItMatters: Print servers often sit inside the network with wide reach. A server open to the internet during an announced but unfixed flaw is the exposure to reduce first.
whatToDo:
  - "Find every PaperCut NG and MF server and check whether it is reachable from the internet."
  - "Restrict access to trusted networks until the December 29 update is applied."
  - "Plan to apply the update the day it ships, then check the vendor's notes for indicators."
sources:
  - id: s1
    title: Multiples vulnérabilités dans les produits Papercut (24 décembre 2026)
    url: https://www.cert.cyber.gouv.fr/alerte/CERTFR-2026-ALE-025
    publisher: CERT-FR (ANSSI)
    tier: T1
    published: 2026-12-24
    supports:
      - summary
      - whatToDo
  - id: s2
    title: PaperCut NG, MF servers targeted in AI-assisted zero-day attacks
    url: https://www.bleepingcomputer.com/news/security/papercut-ng-mf-servers-targeted-in-ai-assisted-zero-day-attacks
    publisher: BleepingComputer
    tier: T2
    published: 2026-12-24
    supports:
      - summary
story: papercut-announces-security-update-after-ai-assisted-attacks
updates: []
---
