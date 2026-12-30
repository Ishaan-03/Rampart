---
title: Citrix cloud device-management service breached, stored credentials treated as stolen
published: 2026-12-29T13:30:00.000Z
firstSeen: 2026-12-30T12:00:00.000Z
trust: reported
stage: developing
relevance: 6
top: false
role:
  - iam
  - cloud-security
  - consulting
theme:
  - saas-oauth
  - identity
concept:
  - secrets.store
  - detect.threat
cves:
  - CVE-2026-90436
kev: false
summary: Citrix says an attacker broke into its Citrix Endpoint Management cloud service on December 24. Press reports say the attacker used a known flaw in an old Apache Axis 1.4 component, then reached customer databases and backups. Staff contact details and device locations may be exposed. Keys, tokens, certificates and directory credentials stored in the service may be too, and Citrix says it treats all of them as compromised. The on-premises XenMobile Server was not affected. Citrix has not said which customers were hit or whether stolen secrets were used.
whyItMatters: A device-management service is like a key cabinet for every phone and laptop a company owns. If the cabinet is opened, the keys inside must be changed.
whatToDo:
  - "If you use Citrix Endpoint Management cloud, replace API keys, tokens and certificates, and reset directory credentials."
  - "Change Wi-Fi and VPN passwords that were stored in the service."
  - "Check sign-in and device logs for unusual activity since December 24."
  - "Warn staff about phishing that uses their names and phone numbers. Ask your privacy team whether a regulator must be told."
sources:
  - id: s1
    title: Citrix says breach exposed customers' device management credentials
    url: https://therecord.media/citrix-cyberattack-breach-cloud
    publisher: The Record
    tier: T2
    published: 2026-12-29
    supports:
      - summary
      - whatToDo
  - id: s2
    title: Citrix discloses breach, urges customers to rotate credentials
    url: https://www.bleepingcomputer.com/news/security/citrix-urges-customers-to-rotate-api-keys-access-tokens-after-cloud-breach
    publisher: BleepingComputer
    tier: T2
    published: 2026-12-29
    supports:
      - summary
  - id: s3
    title: Citrix Cloud Service Hacked via Known Apache Vulnerability
    url: https://www.securityweek.com/citrix-cloud-service-hacked-via-known-apache-vulnerability
    publisher: SecurityWeek
    tier: T2
    published: 2026-12-29
    supports:
      - summary
story: citrix-cloud-breach-device-management-credentials-rotate
updates: []
---
