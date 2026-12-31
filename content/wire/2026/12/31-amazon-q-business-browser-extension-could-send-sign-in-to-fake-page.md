---
title: Amazon Q Business browser extension could lead users to a fake sign-in page
published: 2026-12-30T20:05:33.000Z
firstSeen: 2026-12-31T12:00:00.000Z
trust: official
stage: confirmed
relevance: 6
top: false
role:
  - iam
  - cloud-security
theme:
  - saas-oauth
  - identity
concept:
  - secrets.store
  - detect.threat
cves:
  - CVE-2026-156608
kev: false
summary: AWS says the Amazon Q Business extension for Chrome and Firefox did not check that an auto-discovered web experience belonged to an AWS domain. A crafted page could look like a trusted Amazon Q page. If a user chose it and signed in, the page owner might get the user's session credentials and the data they can reach. Versions before 1.0.2003.0 are affected. The bulletin does not say whether this was exploited.
whyItMatters: It is like a guide who points you to a fake front desk that looks real. You hand over your badge before you notice. Browser add-ons sit inside the sign-in path, so they need patching too.
whatToDo:
  - "Update the extension to 1.0.2003.0 or later through the Chrome Web Store or Firefox Add-ons."
  - "AWS says updating does not clear a stored URL. Sign out, then type your organization's Amazon Q URL yourself."
  - "If you cannot update yet, never sign in through a URL the extension suggests."
sources:
  - id: s1
    title: CVE-2026-156608 - Improper verification of a communication endpoint in web experience auto-discovery in the Amazon Q Business browser extension
    url: https://aws.amazon.com/security/security-bulletins/rss/2026-240-aws
    publisher: AWS Security Bulletins
    tier: T1
    published: 2026-12-30
    supports:
      - summary
      - whatToDo
story: amazon-q-business-browser-extension-could-send-sign-in-to-fake-page
updates: []
---
