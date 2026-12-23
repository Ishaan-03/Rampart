---
title: Stolen Ivanti-stored Entra app secrets used to read tenants and mailboxes
firstSeen: 2026-12-23T10:00:00.000Z
published: 2026-12-23T03:35:12.000Z
trust: research
stage: developing
relevance: 10
top: true
role:
  - iam
  - cloud-security
  - consulting
theme:
  - saas-oauth
  - identity
  - ai-workloads
concept:
  - identity.workload-role
  - secrets.store
  - logging.audit-trail
cves: []
kev: false
summary: Microsoft says a cluster it tracks as Storm-3429 signed in to customers' Microsoft Entra tenants as their Ivanti integration apps, using client secrets. Microsoft reports that Ivanti confirmed a database of credentials shared with its IT service management product was accessed, and that Ivanti suspended its ITSM cloud environments. Microsoft assesses the actor used an automated agentic offensive framework. The apps live in customer tenants, so customers must rotate the secrets themselves.
whyItMatters: A client secret held by a vendor works like a password with no MFA. The vendor's breach becomes your tenant's breach until you rotate.
whatToDo:
  - "List apps registered for Ivanti and any app with broad Graph mail or user permissions."
  - "Review service principal sign-ins from December 17 and export logs now, since Entra keeps them only 7 or 30 days by plan."
  - "Look for new secrets or certificates added to other apps. Microsoft points at ones expiring in December 2028."
  - "Disable affected service principals instead of deleting them, then replace secrets and certificates."
  - "Rotate any passwords or keys that were in mailboxes the app could read."
sources:
  - id: s1
    title: "Storm-3429 uses AOFs and targets Ivanti integration credentials for Microsoft Graph reconnaissance and mailbox access"
    url: https://www.microsoft.com/en-us/security/blog/2026/12/22/storm-3429-aofs-targets-ivanti-integration-credentials-microsoft-graph-reconnaissance-mailbox-access
    publisher: Microsoft Security Blog
    tier: T3
    published: 2026-12-22
    supports:
      - summary
      - whatToDo
story: storm-3429-ivanti-itsm-stored-entra-secrets-abused
updates: []
---
Think of a spare key to your office that you leave with a contractor. If the contractor's key box is broken into, the thief can walk in without anyone asking who they are. This story works the same way.

## What happened

Microsoft says its Defender Experts team began investigating on December 18, 2026. Ivanti IT Service Management (ITSM) connects to Microsoft 365 and Microsoft Entra ID through apps that each customer registers in their own tenant. The customer creates a client secret for each app and stores it in Ivanti ITSM. Microsoft reports that Ivanti has confirmed a database holding these shared credentials was accessed, and that Ivanti suspended its ITSM cloud environments while it investigates.

Microsoft tracks the actor as Storm-3429. It assesses that the actor used an agentic offensive framework, meaning software that plans and runs attack steps with little human effort. That is Microsoft's assessment, and the post does not name who is behind the group.

## What the actor did

Microsoft observed the actor sign in as the integration apps, using their secrets. An app signing in as itself involves no user and no MFA prompt, so the secret alone is enough. Microsoft then describes the steps in each tenant, as far as the app's permissions allowed:

- It listed users, groups, roles, apps and, where permitted, managed devices through Microsoft Graph.
- It added new secrets and certificates to other apps, which keeps access alive after the first secret is replaced.
- It searched mailboxes for password-related terms and read selected messages.
- Where the app could reach Azure, it retrieved storage account keys and Kubernetes cluster admin credentials, and tried to list Key Vault contents.

In MITRE ATT&CK terms, this is use of valid cloud accounts and credentials found in files and email.

## Timeline

Microsoft's earliest confirmed sign-in was on December 18, 2026. A broader wave of sign-ins ran on December 19 and 20. Ivanti published its advisory on December 21 and suspended its ITSM cloud environments. This page relies on Microsoft's account of Ivanti's statements. Rampart has not yet opened Ivanti's advisory.

## What defenders can do

Ivanti cannot disable these apps or rotate their credentials, because they sit in your tenant. Microsoft's guidance is to find the integration apps, review their sign-ins from December 17, and export logs early. Disable affected service principals instead of deleting them, so the evidence stays. Then replace secrets and certificates, and rotate anything found in mail the app could read. Microsoft also notes that the attacker's IP addresses rotate, so IP blocklists are not enough. Look at behaviour instead.

Longer term, remove Graph permissions you do not need, limit mailbox access by role-based access control, and move away from long-lived client secrets.

Rampart will add an update once Ivanti's own advisory is read and the story is confirmed.
