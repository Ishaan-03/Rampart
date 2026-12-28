---
title: Proxmox VE console flaw lets a container user run commands as root on the host
firstSeen: 2026-12-28T14:00:00.000Z
published: 2026-12-25T17:52:36.000Z
trust: research
stage: developing
relevance: 5
top: false
role:
  - cloud-platform
  - cloud-security
theme:
  - misconfiguration
concept:
  - detect.threat
  - posture.cspm
cves:
  - CVE-2026-157312
kev: false
summary: StepSecurity reports CVE-2026-157312, a critical integer overflow in spiceterm, the console component of Proxmox VE. A user with console access to one container can run commands as root on the host. It rates the flaw 9.9 out of 10. Fixed in spiceterm 3.4.3, shipped with vncterm 1.9.3. StepSecurity found no known exploitation. It says Proxmox VE 8 and 7 had no fixed package when it wrote.
whyItMatters: Think of an apartment block where one tenant's door key also opens the building's boiler room. Container walls only hold if the host stays out of reach. Console rights on one container should not mean control of all of them.
whatToDo:
  - "Upgrade spiceterm and vncterm on every Proxmox VE host. Then close consoles that were open before the upgrade."
  - "Review who holds the VM.Console privilege, and remove it where it is not needed."
  - "If you cannot patch yet, block port 3128 from users you do not trust."
  - "Plan a move off Proxmox VE 8 and 7 if no fixed package arrives."
sources:
  - id: s1
    title: "Proxmox VE CVE-2026-157312: Console Flaw Lets Container Users Run Commands as Root on the Host"
    url: https://www.stepsecurity.io/blog/proxmox-cve-2026-157312-spiceterm-console-root
    publisher: StepSecurity
    tier: T3
    published: 2026-12-25
    supports:
      - summary
      - whatToDo
story: proxmox-ve-console-flaw-container-user-to-host-root
updates: []
---
