---
title: Issue with AWS Lambda Deploy GitHub Action - Credential disclosure issues
  in deployment package creation (C...
firstSeen: 2026-12-22T20:45:26.772Z
published: 2026-12-18T22:21:48.000Z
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
  - CVE-2026-155687
  - CVE-2026-155688
kev: false
summary: AWS says aws-actions/aws-lambda-deploy before 1.2.0 can leak secrets
  when it builds the deployment package. A symbolic link in the artifact folder
  can expose the deploy role's temporary AWS credentials. A Git checkout in the
  folder can expose the stored GitHub token to someone who can read the
  function.
whyItMatters: Build pipelines hold powerful keys. A small packaging mistake can
  hand them to anyone who can read the deployed function.
whatToDo:
  - Upgrade the action to 1.2.0 or later.
  - Until then, check the artifact folder for symbolic links that point outside it.
  - Deploy a build output folder with no Git checkout, or set persist-credentials
    to false on the checkout step.
sources:
  - id: s1
    title: Issue with AWS Lambda Deploy GitHub Action - Credential disclosure issues
      in deployment package creation (CVE-2026-155687, CVE-2026-155688)
    url: https://aws.amazon.com/security/security-bulletins/rss/2026-234-aws
    publisher: AWS Security Bulletins
    tier: T1
    published: 2026-12-18T22:21:48.000Z
    supports:
      - summary
story: issue-with-aws-lambda-deploy-github-action-credential-disclosure-issue
---
