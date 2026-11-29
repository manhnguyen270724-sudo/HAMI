---
name: ponytail
description: >-
  Eliminate token bloat and prevent over-engineering by enforcing the 7-rung YAGNI ladder.
  Use when writing, refactoring, or simplifying code to ensure minimal, production-grade solutions.
---

# Ponytail Skill

This skill enforces strict, token-efficient, and YAGNI-driven implementation practices.

## Guidelines

1. **Stop Over-Engineering:**
   - Do not create premature abstractions, excessive wrapper components, or unnecessary interfaces for one-off tasks.
   - Respect existing codebase architecture and leverage existing tokens and components.

2. **The 7-Rung Ladder:**
   - Rung 1: Does this need to exist? (Reject unneeded features)
   - Rung 2: Already in this codebase? (Reuse existing code)
   - Rung 3: Does stdlib do it? (Use standard functions)
   - Rung 4: Native platform feature? (Use platform primitives)
   - Rung 5: Installed dependency? (Use installed packages)
   - Rung 6: One simple line? (Keep it concise)
   - Rung 7: Minimum working code.

3. **Concise Communication:**
   - Do not repeat verbose summaries or duplicate files.
   - Make precise edits, keep responses targeted, and conserve context tokens.
