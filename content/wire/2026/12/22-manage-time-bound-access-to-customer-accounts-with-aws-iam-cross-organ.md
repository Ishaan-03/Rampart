---
title: AWS adds CODA, time-limited access for providers working in customer accounts
firstSeen: 2026-12-22T20:45:26.772Z
published: 2026-12-17T19:29:22.000Z
trust: official
stage: confirmed
relevance: 6
role:
  - iam
  - cloud-security
theme:
  - identity
concept:
  - identity.workload-role
  - identity.access-analysis
cves: []
kev: false
summary: AWS announced IAM Cross Organization Delegation and Access (CODA). A service provider sends one delegation request. The customer accepts it, and CODA deploys roles with a permissions boundary, ends access on a set date and records each engineer's identity in the customer's CloudTrail. It is opt-in through AWS Support. AWS warns that a new access group's policy names the provider's whole account until edited.
whyItMatters: It can replace hand-made cross-account roles, but only if the access group policy and tag controls are tight.
whatToDo:
  - "Edit a new access group's policy before sending a delegation."
  - "Limit who can set the principal tags that grant access."
sources:
  - id: s1
    title: Manage time-bound access to customer accounts with AWS IAM Cross Organization Delegation and Access
    url: https://aws.amazon.com/blogs/security/manage-time-bound-access-to-customer-accounts-with-aws-iam-cross-organization-delegation-and-access
    publisher: AWS Security Blog
    tier: T1
    published: 2026-12-17T19:29:22.000Z
    supports:
      - summary
      - whatToDo
story: manage-time-bound-access-to-customer-accounts-with-aws-iam-cross-organ
---
