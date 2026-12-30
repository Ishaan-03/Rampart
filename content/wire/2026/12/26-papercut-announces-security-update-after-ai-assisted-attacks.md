---
title: PaperCut NG and MF flaws are being attacked ahead of a December 29 fix
firstSeen: 2026-12-26T14:00:00.000Z
published: 2026-12-24T12:00:00.000Z
trust: official
stage: developing
relevance: 8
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
summary: France's CERT-FR warns that PaperCut NG and MF servers are under attack. PaperCut plans the fix for December 29, in versions 26.0.8 and 25.0.15. The update of December 10 (26.0.7 and 25.0.14) is not enough. According to PaperCut, targeted attacks on servers open to the internet have been seen, with attack chains built by AI. It also says that the campaign is timed for the holidays.
whyItMatters: Print servers often sit inside the network with wide reach. A server open to the internet during an announced but unfixed flaw is the exposure to reduce first.
whatToDo:
  - "Find every PaperCut NG and MF server and check whether it is reachable from the internet."
  - "Block all connections from the internet to these servers now, also through a reverse proxy. Use a VPN for remote work. A new port or a hidden address does not protect."
  - "Look for signs of a break-in: unknown admin or user accounts, plugin files in server/lib-ext that nobody installed, a missing or shortened server.log, restarts without a reason."
  - "Install 26.0.8 or 25.0.15 on December 29."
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
updates:
  - { date: 2026-12-30, note: "BleepingComputer and SecurityWeek report that PaperCut has now released emergency updates for NG and MF. They cover seven flaws, and some were used in attacks on servers open to the internet. Their pages did not open, so only their own summaries were read. Check PaperCut's notice for the exact versions." }
  - { date: 2026-12-28, note: "SecurityWeek's summary says patches arrive on December 28. CERT-FR, reread today, still says December 29 (versions 26.0.8 and 25.0.15). The date stays December 29 until PaperCut's own notice says otherwise." }
  - { date: 2026-12-26, note: "Added the advice from the full CERT-FR alert: block access from the internet now, what to look for, and which versions bring the fix." }
---
