---
title: Issue with Media Resource Manager - API authentication and authorization
  issues (CVE-2026-151562, CVE-2026-...
firstSeen: 2026-12-22T20:45:26.772Z
published: 2026-12-15T21:24:53.000Z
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
  - CVE-2026-151562
  - CVE-2026-152803
  - CVE-2026-152804
kev: false
summary: AWS says Media Resource Manager before 1.0.4 has three access control
  flaws. A user could edit their own profile to become an administrator. The
  API did not check the signature of identity tokens, so a forged token could
  give admin access. Some handlers did not check who was calling.
whyItMatters: Weak checks on who is an admin let ordinary or unknown users take
  over accounts and workstations.
whatToDo:
  - Upgrade to 1.0.4 and redeploy. Upgrading does not reverse earlier changes.
  - Use CloudTrail to look for password resets, new or deleted users and admin
    group changes.
  - Remove unexpected administrators and reset passwords on changed accounts.
  - There is no workaround for the forged-token flaw, CVE-2026-152803.
sources:
  - id: s1
    title: Issue with Media Resource Manager - API authentication and authorization
      issues (CVE-2026-151562, CVE-2026-152803, CVE-CVE-2026-152804)
    url: https://aws.amazon.com/security/security-bulletins/rss/2026-217-aws
    publisher: AWS Security Bulletins
    tier: T1
    published: 2026-12-15T21:24:53.000Z
    supports:
      - summary
story: issue-with-media-resource-manager-api-authentication-and-authorization
---
