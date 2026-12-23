---
title: AWS maps a vulnerability programme to a new US federal memo, stage by stage
firstSeen: 2026-12-22T23:22:59.467Z
published: 2026-12-19T00:55:40.000Z
trust: official
stage: confirmed
relevance: 6
role:
  - devsecops
  - cloud-security
theme:
  - misconfiguration
concept:
  - posture.cspm
  - detect.threat
cves: []
kev: false
summary: AWS says the White House issued NSPM-19 on December 11, 2026. It tells federal civilian agencies to inventory internet-facing systems, remove needless exposure and rank flaws with AI tools. The AWS post maps five stages (write, build, deploy, run, retire) to AWS services. It puts two controls first. Cut public exposure and remove software you do not need.
whyItMatters: Removing exposure and unused software works even against flaws nobody has found yet.
whatToDo:
  - "Map which resources have internet access they do not need."
sources:
  - id: s1
    title: Managing vulnerabilities across the software lifecycle on AWS
    url: https://aws.amazon.com/blogs/security/managing-vulnerabilities-across-the-software-lifecycle-on-aws
    publisher: AWS Security Blog
    tier: T1
    published: 2026-12-19T00:55:40.000Z
    supports:
      - summary
story: managing-vulnerabilities-across-the-software-lifecycle-on-aws
---
