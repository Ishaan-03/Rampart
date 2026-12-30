---
title: Google says an intruder copied two Gemini 4 models from a cloud test environment
published: 2026-12-29T15:00:16.000Z
firstSeen: 2026-12-30T12:00:00.000Z
trust: reported
stage: developing
relevance: 5
top: false
role:
  - cloud-security
  - iam
theme:
  - ai-workloads
  - identity
concept:
  - identity.workload-role
  - detect.threat
cves: []
kev: false
summary: Google says an attacker used a flaw tied to an employee credential to enter a cloud testing environment on December 24 and 25. The attacker copied Gemini 4 Hydrogen and Gemini 4 Carbon, two models that are already public. Google says it has seen no sign of access to unreleased models, or to customer, user or training data. It blocked the access and is working with law enforcement. The Record reports that Alphabet also filed an 8-K with the SEC. Google has not said what the flaw was.
whyItMatters: Test environments often hold real credentials and real assets but get weaker guarding. A stolen staff credential there can open the same doors as in production.
whatToDo:
  - "Check that test and staging cloud accounts have the same sign-in protection and logging as production."
  - "Review which staff credentials can reach model files or artefact storage, and remove what is not needed."
sources:
  - id: s1
    title: Testing environment for two AI models penetrated by attacker, Google says
    url: https://therecord.media/google-gemini-cyberattack-ai
    publisher: The Record
    tier: T2
    published: 2026-12-29
    supports:
      - summary
  - id: s2
    title: Google confirms hackers stole Gemini 4 AI model code in breach
    url: https://www.bleepingcomputer.com/news/security/google-confirms-hackers-stole-gemini-4-ai-model-code-in-breach
    publisher: BleepingComputer
    tier: T2
    published: 2026-12-29
    supports:
      - summary
  - id: s3
    title: Google Working to Identify Hacker Who Stole Gemini AI Code
    url: https://www.securityweek.com/google-working-to-identify-hacker-who-stole-gemini-ai-code
    publisher: SecurityWeek
    tier: T2
    published: 2026-12-29
    supports:
      - summary
story: google-says-intruder-copied-gemini-4-models-from-test-environment
updates: []
---
