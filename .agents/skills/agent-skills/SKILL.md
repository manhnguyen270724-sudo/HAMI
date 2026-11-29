---
name: agent-skills
description: >-
  24 production-grade engineering skills and principles from Google engineering leadership (Addy Osmani).
  Use when architecting, implementing, auditing, testing, and shipping robust, production-quality software.
---

# Agent Skills: 24 Production-Grade Engineering Principles

A comprehensive framework for autonomous coding agents, curated from senior engineering best practices at Google.

## The 24 Core Skills

1. **Systematic Debugging:** Formulate hypotheses, isolate variables, verify reproducible failure before applying fixes.
2. **Test-Driven Discipline:** Write automated unit/integration tests that assert expected behavior and prevent regressions.
3. **Progressive Disclosure:** Keep interfaces and mental models simple; reveal complexity only as required.
4. **Defensive Programming:** Validate all inputs at system boundaries; sanitize data; handle null/undefined safely.
5. **Architectural Boundary Enforcement:** Strictly separate UI, state/business logic, and data access layers.
6. **Performance Budgeting:** Keep bundle size minimal, eliminate redundant renders, and optimize heavy compute cycles.
7. **Accessibility First (a11y):** Build with semantic tags, screen-reader accessibility, keyboard navigation, and WCAG AA compliance.
8. **Graceful Degradation:** Design graceful fallbacks for network drops, missing permissions, and failed API responses.
9. **Atomic Changes & Clean Commits:** Keep diffs scoped, focused, and backed by descriptive git messages.
10. **Refactoring Without Regressions:** Maintain identical external behavior while modernizing internal implementations.
11. **Security-First Mindset:** Guard against injection, credential leaks, insecure storage, and privilege escalation.
12. **Self-Audit & Code Review:** Rigorously verify changes against edge cases before declaring a task complete.
13. **Micro-Profiling:** Inspect execution traces and network waterfalls to identify hidden bottlenecks.
14. **Dependency Pruning:** Minimize external libraries; leverage platform primitives and tree-shakeable packages.
15. **Idiomatic Type Safety:** Leverage strict TypeScript / type narrowing; avoid loose `any` casts.
16. **Predictable State Management:** Ensure unidirectional data flow and deterministic state transitions.
17. **Offline-First & Resilience:** Cache critical local state; sync transparently when connectivity returns.
18. **Deterministic Execution:** Ensure builds, tests, and formatting scripts run consistently in CI/CD environments.
19. **Self-Documenting Code:** Write expressive naming, clean docstrings, and informative inline explanations for complex logic.
20. **Stable Contracts & SemVer:** Guard public APIs and shared schemas against breaking downstream consumers.
21. **Memory & Resource Cleanup:** Clean up event listeners, timers, subscriptions, and WebSocket connections on unmount.
22. **Concurrency Safety:** Handle async race conditions, debounce rapid user inputs, and prevent double-submits.
23. **Structured Telemetry:** Provide actionable, structured logging that makes runtime debugging frictionless.
24. **Verification Before Completion:** Never assume code works without running compilers, linters, and verification checks.
