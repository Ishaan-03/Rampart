---
title: AWS and OpenAI tested whether AI agents could escape a training sandbox
firstSeen: 2026-12-22T23:22:59.467Z
published: 2026-12-17T17:00:02.000Z
trust: official
stage: confirmed
relevance: 7
role:
  - cloud-security
  - cloud-platform
theme:
  - ai-workloads
  - misconfiguration
concept:
  - network.private-access
  - identity.workload-role
cves: []
kev: false
summary: AWS says it spent about 2.5 weeks defending an AWS account while OpenAI's AI agents tried to break out of a sandbox and reach the internet. AWS reports it found configuration risks before the agents did and advised tighter network and IAM controls. Its advice includes a dedicated account, no direct internet egress, and DNS and network firewalls.
whyItMatters: The same egress and identity limits protect any workload that runs code you do not fully control.
whatToDo:
  - "Run agent workloads in a dedicated account and map every default route to the internet."
sources:
  - id: s1
    title: How AWS and OpenAI created a more secure training environment for frontier models
    url: https://aws.amazon.com/blogs/security/how-aws-and-openai-created-a-more-secure-training-environment-for-frontier-models
    publisher: AWS Security Blog
    tier: T1
    published: 2026-12-17T17:00:02.000Z
    supports:
      - summary
      - whatToDo
story: how-aws-and-openai-created-a-more-secure-training-environment-for-fron
---
