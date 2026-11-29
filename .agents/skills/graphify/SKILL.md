---
name: graphify
description: >-
  Extracts and queries the codebase knowledge graph (AST, imports, dependency paths, blast radius).
  Use when understanding system architecture, planning refactorings, or analyzing dependency impacts.
---

# Graphify: Codebase Knowledge Graph

Graphify turns the repository into a deterministic knowledge graph using Tree-sitter AST parsing.

## Capabilities

- **Architecture Mapping:** Traces imports, function calls, class hierarchies, and database schemas.
- **Blast Radius Analysis:** Determines every file, function, and module affected when modifying a specific component.
- **Visual Graph:** Inspects or exports `graph.json` and interactive `graph.html`.

## Usage & Execution

When analyzing dependencies or performing major architectural changes:
1. Run `graphify .` in the terminal to generate or update the knowledge graph.
2. Read the resulting `GRAPH_REPORT.md` or inspect `graph.json` to identify caller/callee relationships.
3. Validate changes against all impacted nodes in the dependency graph.
