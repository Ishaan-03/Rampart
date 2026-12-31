---
title: ByteDance MCP filesystem server lets files outside its folder be read and changed, no fix
published: 2026-12-31T10:55:42.000Z
firstSeen: 2026-12-31T12:00:00.000Z
trust: research
stage: developing
relevance: 6
top: false
role:
  - devsecops
  - cloud-security
theme:
  - ai-workloads
  - supply-chain
concept:
  - secrets.store
  - detect.threat
cves:
  - CVE-2026-150238
kev: false
summary: StepSecurity reports that all 72 npm versions of @agent-infra/mcp-server-filesystem, up to 1.2.30, have two path flaws. A folder-name check lets a sibling folder with the same prefix through. Symbolic links inside an allowed folder, such as those in a cloned Git repository, reach files outside it, including SSH keys and shell startup files. StepSecurity says the repository is archived and has no fix. It reports no exploitation of these two flaws. Separate exploitation reports concern CVE-2026-81735, which Rampart has not confirmed.
whyItMatters: The folder limit is the fence around what an AI agent may touch. A symlink is a door in that fence, and a cloned repository can bring its own doors.
whatToDo:
  - "Search projects and agent configs for @agent-infra/mcp-server-filesystem and replace it with the official @modelcontextprotocol/server-filesystem. StepSecurity tested 2.6.0 and saw it block its escapes."
  - "Do not run npm audit fix --force. StepSecurity says it moved to 1.1.10, which has the same flaws."
  - "Do not let agents open untrusted repositories with this server, and keep SSH keys out of the agent's reach."
sources:
  - id: s1
    title: "ByteDance MCP Filesystem Server: Symlinks in a Cloned Git Repo Expose SSH Keys and .zshrc"
    url: https://www.stepsecurity.io/blog/bytedance-ui-tars-cve-2026-81735-filesystem-server-escape
    publisher: StepSecurity
    tier: T3
    published: 2026-12-31
    supports:
      - summary
      - whatToDo
story: bytedance-mcp-filesystem-server-follows-symlinks-out-of-its-folder
updates: []
---
