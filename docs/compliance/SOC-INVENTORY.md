# SOC-related material — inventory (no certification claims)

This repository is a **tool-evaluation corpus**, not an organization undergoing SOC 2 certification in-tree. **No SOC 2 report, trust portal, or auditor attestation is stored here.** Nothing in this file claims compliance.

## What exists in the repository (evidence / measurement hooks)

| Area | Location | Notes |
|------|----------|--------|
| SOC metric rows (framework taxonomy) | `apps/typescript/docs/metric-data-map.md` | Rows 110–111, 132 reference **SOC 2–labeled** metrics (change control, secrets in history, privileged access). These describe what **external tools or GitHub settings** would measure—not policies in this repo. |
| Secret management (technical) | `.github/workflows/scheduled-security.yml`, `.pre-commit-config.yaml`, `ci.yml` gitleaks step | Trufflehog (history), gitleaks/detect-secrets (working tree / commits). See `SECRET-SCANNING.md`. |
| Planted secret fixtures | `apps/typescript/.../secrets-fixture.ts`, `apps/python/.../sast_fixture.py` | **Invented** values for scanner evaluation only (`apps/typescript/README.typescript.md`). |
| Change / review signals | Git history, GitHub PR workflows | `metric-data-map` row 110 expects **GitHub review data**; not configurable from files alone. |
| Access control signals | GitHub org/repo settings | Row 132 (privileged access) is **settings-based**; no IaC in this repo can satisfy it. |
| IaC misconfiguration samples | `infra/` | **Deliberately unsafe** templates for scanner testing (`infra/README.md`); not production SOC evidence. |

## What is **not** in the repository (requires org / platform input)

Do **not** fabricate these locally. If senior review requires SOC **material**, the following must come from **Testable / GitHub organization owners** or a formal compliance program:

1. **SOC 2 Type I/II report** (or bridge letter) and scope statement  
2. **System Description** and **control matrix** mapped to TSC criteria  
3. **Policies**: information security, access control, change management, incident response, vendor management  
4. **Evidence**: access reviews, onboarding/offboarding, penetration test summaries, backup/DR tests  
5. **GitHub/GitLab org settings** exports for branch protection, required reviews, secret scanning at org level, SSO/2FA enforcement  

## Clarification requested

If “SOC material” must live **in this git repository**, specify which artifacts to add (e.g. pointer links only vs. full policy PDFs) and who approves their content. Until then, this inventory is the accurate status: **taxonomy and scanner hooks only, no SOC audit package.**