---
title: ProjectDiscovery CI token leaked, GitHub Actions and signed templates altered
firstSeen: 2027-01-01T13:00:00.000Z
published: 2027-01-01T09:23:14.000Z
trust: research
stage: developing
relevance: 8
top: false
role:
  - devsecops
  - cloud-security
theme:
  - ci-cd
  - supply-chain
concept:
  - secrets.store
  - supply.signing
cves: []
kev: false
summary: StepSecurity reports that on January 1 a new GitHub account opened a pull request that ran code in a privileged ProjectDiscovery workflow. A personal access token then leaked into a public job log. It was used to change several GitHub Actions, including nuclei-action@v3, and to push 83 signed probe templates, seven of which shipped in release v10.5.6. StepSecurity says ProjectDiscovery told it the activity came from its own red-team exercise that went beyond its scope. ProjectDiscovery has revoked the token and restored the actions. StepSecurity says some steps are not yet independently confirmed, and the template signing key may not be replaced.
whyItMatters: If your pipelines call these actions, they may have printed your secrets into logs. Think of a guest who swaps the locks on the tool shed you share.
whatToDo:
  - "Search your workflows for projectdiscovery/ actions and check which commit each job used, including nested actions."
  - "Rotate every secret that an affected job could read, starting with reusable tokens, registry passwords and cloud keys."
  - "Pause automatic template updates and remove code/probes templates, or use v10.5.5 or later, until the signing key is confirmed."
  - "Pin third-party actions to full commit SHAs and never run pull request code in pull_request_target jobs."
sources:
  - id: s1
    title: "ProjectDiscovery CI Compromise: Leaked Token, Backdoored GitHub Actions and Signed Probe Templates"
    url: https://www.stepsecurity.io/blog/projectdiscovery-ci-credential-exposure-ongoing
    publisher: StepSecurity
    tier: T3
    published: 2027-01-01
    supports:
      - summary
      - whatToDo
story: projectdiscovery-ci-token-leak-actions-and-templates-changed
updates: []
---
