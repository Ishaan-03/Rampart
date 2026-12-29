---
title: CISA lists exploited flaws in SonicWall SMA1000, Movable Type and Rocket Terminal Emulator
published: 2026-12-28T12:00:00.000Z
firstSeen: 2026-12-29T14:00:00.000Z
trust: official
stage: confirmed
relevance: 6
top: false
role:
  - cloud-security
  - devsecops
theme:
  - edge-devices
  - identity
concept:
  - detect.threat
  - posture.cspm
cves:
  - CVE-2026-139968
  - CVE-2026-152654
  - CVE-2026-155261
kev: true
summary: On December 28 CISA added three flaws to its Known Exploited Vulnerabilities catalog, citing active exploitation. They are a code injection in Six Apart Movable Type, an authentication bypass in SonicWall SMA1000 appliances, and a missing authentication flaw in Rocket Terminal Emulator. The CISA page gives no due date. BleepingComputer reports that federal agencies must fix the SonicWall flaw by Thursday.
whyItMatters: The SonicWall box is a remote-access gateway, so a bypass there can open the door to the internal network. Treat it as a front door with a broken lock.
whatToDo:
  - "Check whether you run SMA1000, Movable Type or Rocket Terminal Emulator, and apply the vendor fixes."
  - "If a gateway was exposed before patching, look for signs of a break-in, such as new accounts or unusual sign-ins."
sources:
  - id: s1
    title: CISA Adds Three Known Exploited Vulnerabilities to Catalog
    url: https://www.cisa.gov/news-events/alerts/2026/12/28/cisa-adds-three-known-exploited-vulnerabilities-catalog
    publisher: CISA
    tier: T1
    published: 2026-12-28
    supports:
      - summary
      - whatToDo
  - id: s2
    title: CISA confirms SonicWall auth bypass now exploited in attacks
    url: https://www.bleepingcomputer.com/news/security/cisa-confirms-sonicwall-auth-bypass-now-exploited-in-attacks
    publisher: BleepingComputer
    tier: T2
    published: 2026-12-29
    supports:
      - summary
story: cisa-adds-movable-type-sonicwall-sma1000-and-rocket-flaws-to-kev
---
