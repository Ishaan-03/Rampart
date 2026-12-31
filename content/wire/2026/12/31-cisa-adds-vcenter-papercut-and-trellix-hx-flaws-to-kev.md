---
title: CISA lists exploited flaws in VMware vCenter, PaperCut and Trellix HX Console
published: 2026-12-30T12:00:00.000Z
firstSeen: 2026-12-31T12:00:00.000Z
trust: official
stage: confirmed
relevance: 7
top: false
role:
  - cloud-platform
  - cloud-security
  - devsecops
theme:
  - edge-devices
  - identity
concept:
  - detect.threat
  - posture.cspm
cves:
  - CVE-2026-149566
  - CVE-2026-13403
  - CVE-2026-107101
  - CVE-2026-107105
  - CVE-2026-94182
  - CVE-2026-160616
  - CVE-2026-160618
  - CVE-2026-160619
kev: true
summary: On December 30 CISA added eight flaws to its Known Exploited Vulnerabilities catalog, citing active exploitation. One is an OS command injection in Broadcom VMware vCenter. Three are in the Trellix HX Console, a server-side request forgery and two authentication bypasses. Four are in PaperCut NG/MF, covering weak authentication, weak access control, file path control and unsafe deserialization. The CISA page lists no due date.
whyItMatters: vCenter controls whole fleets of virtual machines. Print and endpoint consoles often hold admin rights. A flaw known to be used in attacks is a door that is already being tried.
whatToDo:
  - "Check whether you run vCenter, Trellix HX Console or PaperCut NG/MF, and apply the vendor fixes."
  - "Keep management consoles off the open internet. Allow only admin networks or a VPN."
  - "After patching, look for unknown admin accounts, new scheduled jobs and unusual sign-ins that began before the fix."
sources:
  - id: s1
    title: CISA Adds Eight Known Exploited Vulnerabilities to Catalog
    url: https://www.cisa.gov/news-events/alerts/2026/12/30/cisa-adds-eight-known-exploited-vulnerabilities-catalog
    publisher: CISA
    tier: T1
    published: 2026-12-30
    supports:
      - summary
      - whatToDo
story: cisa-adds-vcenter-papercut-and-trellix-hx-flaws-to-kev
updates: []
---
