---
title: AWS CDK Go and Python Lambda bundling can run attacker commands
firstSeen: 2026-12-23T12:00:00.000Z
published: 2026-12-17T22:41:55.000Z
trust: official
stage: confirmed
relevance: 5
role:
  - devsecops
  - cloud-platform
theme:
  - ci-cd
  - supply-chain
concept:
  - supply.signing
  - secrets.store
cves:
  - CVE-2026-151627
  - CVE-2026-151628
kev: false
summary: AWS published two command injection issues in alpha CDK modules. In aws-lambda-go-alpha before 2.269.0-alpha.0, someone who can set construct properties might run commands on the machine running CDK. In aws-lambda-python-alpha before 2.267.0-alpha.0, they might run commands in the bundling container and alter the Lambda package. AWS lists no workaround.
whyItMatters: A build step that is tricked can ship altered code to production without any change in your repository.
whatToDo:
  - "Upgrade to 2.269.0-alpha.0 (Go) and 2.267.0-alpha.0 (Python) or later, as AWS advises."
  - "If you suspect tampering, AWS says to delete cdk.out, re-synthesize and redeploy."
sources:
  - id: s1
    title: "Issue with AWS CDK, bulletin 2026-226-AWS"
    url: https://aws.amazon.com/security/security-bulletins/rss/2026-226-aws
    publisher: AWS Security Bulletins
    tier: T1
    published: 2026-12-17
    supports:
      - summary
      - whatToDo
story: aws-cdk-lambda-bundling-command-injection-fixed
---
