---
title: Issues with Loom for AWS - Authorization, resource group isolation and
  cross-site scripting issues
firstSeen: 2026-12-22T20:45:26.772Z
published: 2026-12-17T22:42:32.000Z
trust: official
stage: confirmed
relevance: 6
role:
  - cloud-security
theme:
  - misconfiguration
concept:
  - posture.cspm
cves:
  - CVE-2026-152674
  - CVE-2026-152992
  - CVE-2026-152993
  - CVE-2026-152994
  - CVE-2026-152996
kev: false
summary: AWS lists five flaws in Loom for AWS, an open-source platform that
  customers run in their own accounts. They cover admin escalation through
  group mapping, access across resource groups, key disclosure, an approval
  bypass and cross-site scripting. Loom 1.10.6 fixes all five.
whyItMatters: Upgrading is not enough here. Keys and secrets may already have
  been exposed, so they must be rotated too.
whatToDo:
  - Upgrade to Loom 1.10.6 or later.
  - Rotate tool server admin keys, OAuth client secrets and agent model provider keys.
  - Follow the bulletin's ordered steps for CVE-2026-152994. Order matters.
  - Review other resource groups for unexpected changes to endpoints and URLs.
sources:
  - id: s1
    title: Issues with Loom for AWS - Authorization, resource group isolation and
      cross-site scripting issues
    url: https://aws.amazon.com/security/security-bulletins/rss/2026-230-aws
    publisher: AWS Security Bulletins
    tier: T1
    published: 2026-12-17T22:42:32.000Z
    supports:
      - summary
story: issues-with-loom-for-aws-authorization-resource-group-isolation-and-cr
---
