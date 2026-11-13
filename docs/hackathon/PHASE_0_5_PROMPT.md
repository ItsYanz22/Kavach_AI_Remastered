# PHASE 0.5 — OWNER DECISIONS, BACKEND LOGIC AUDIT, NEW REPOSITORY

This prompt amended the master prompt for the Google #BuildHybridAI 2026 hackathon entry "Kavach AI Remastered".

## Part A — Owner Decisions
- D1. New Repository: Kavach_AI_Remastered (https://github.com/ItsYanz22/Kavach_AI_Remastered.git).
- D2. Honest Provenance: README links original repo and baseline commit a00b4778469d28fd2ee31d51e4955612d984ac27.
- D3. Backend: FastAPI server on Render retired. All logic ported to Firebase AI Logic, Auth, Firestore, and client modules.
- D4. Working Tree: 10 uncommitted files and untracked docs/ from legacy tree excluded from new repo.

## Part B — Backend Logic Audit
Comprehensive audit of agents, War Room state machine, detection router, learning router, fallback scenarios, database models, auth, and logic port map recorded in AUDIT_BACKEND.md.

## Part C — New Repository Setup
Clean history import from commit a00b477, legacy push disabled, baseline tagged `pre-hackathon-baseline`, and branch `hybrid-rebuild` initialized with Apache-2.0 LICENSE and hardened .gitignore.
