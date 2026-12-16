---
title: "How to Configure GitHub Copilot Code Review Rules"
slug: "code-review-agent-skills-implementation-service"
description: "Plan a code review agent skills implementation that applies team standards, uses controlled context, produces attributable findings, and improves safely."
category: "AI & Automation"
targetKeyword: "GitHub Copilot code review rules"
secondaryKeywords: "code review skills, repository instructions, review quality"
readTime: "6 min read"
publishedAt: "2026-08-22"
modifiedAt: "2026-12-16"
status: "published"
---

**GitHub Copilot code review rules** work best when reviewers can point to a concrete example of a mistake and a similar change that should pass. Start with one convention your team repeatedly explains in pull requests.

GitHub made [agent skills and MCP support for Copilot code review generally available](https://github.blog/changelog/2026-07-29-copilot-code-review-agent-skills-and-mcp-now-generally-available/) in July 2026. Skills can provide repository-specific standards, while read-only MCP connections can supply context from systems such as issue trackers, documentation, and service catalogues.

## A rule with a counterexample

Suppose the rule asks reviewers to flag a new user-facing message that bypasses translation. Test it against an untranslated checkout button, a correctly translated label and a diagnostic message visible only in development. The third case reveals whether the instruction is too broad. Record both missed problems and unnecessary comments. The [GitHub customization reference](https://docs.github.com/en/copilot/reference/customization-cheat-sheet) helps separate repository instructions from reusable skills.

## Start with review failures, not a large instruction file

Collect examples of important defects that ordinary review missed or found late. Classify them by cause: missing domain context, unclear ownership, weak test expectations, hidden service constraints, or inconsistent reviewer practice. This evidence tells you whether a skill can help.

Choose a narrow first objective such as:

- Verify authorization at every new object-access boundary.
- Detect database queries introduced inside repeated rendering paths.
- Require failure-path tests for external integrations.
- Confirm migration compatibility during rolling deployment.
- Check that analytics events exclude sensitive fields.
- Enforce accessibility expectations for interactive components.

One precise skill can be evaluated. A document that says “review the code carefully” cannot.

## What belongs inside the skill

The skill should explain the decision process, not paste the complete engineering handbook. Link or retrieve supporting standards when needed, and keep the core workflow short enough for maintainers to inspect.

Include:

1. The situations that should activate the skill.
2. The files, changes, or architectural boundaries in scope.
3. The evidence the reviewer must inspect before commenting.
4. Specific defect patterns and safe counterexamples.
5. Severity rules tied to plausible production impact.
6. Cases where the agent should stay silent.
7. The expected comment format and required attribution.
8. A small evaluation set with accepted and rejected findings.

Avoid secret values, live credentials, private customer data, or mutable operational details in the skill file. Reference controlled systems for information that changes frequently.

## Design context access with least privilege

Review quality often depends on information outside the diff. A ticket may contain acceptance criteria, a service catalogue may identify an owner, and an incident record may explain why a rule exists. Connecting that context can improve findings, but it also expands the trust boundary.

GitHub states that MCP tool calls made by its code-review feature are limited to read-only access. Read-only still requires governance: a reviewer can retrieve sensitive information, expose it in comments, or use stale context. Define which repositories may reach each system, which records are permitted, and what must never appear in a pull request.

The implementation checklist should cover:

- Separate credentials for the review integration.
- Minimum scopes and repository allowlists.
- Tenant and project boundaries in every query.
- Redaction rules for logs and generated comments.
- Timeouts and safe behaviour when context is unavailable.
- Audit records for skill and connector use.
- A revocation procedure for compromised access.
- Periodic review of unused systems and tokens.

For deeper supply-chain controls, read the [Agent Plugins implementation guide](/blog/agent-plugins-1-implementation-service). It covers provenance, permissions, updates, and containment around reusable agent instructions.

## Build an evaluation set before rollout

Use historical pull requests to create representative review cases. Include genuine defects, correct implementations that look suspicious, incomplete diffs, generated files, tests, documentation changes, and cases where repository context changes the answer.

Label each case with:

- Whether a comment should be produced.
- The expected severity and owning team.
- The evidence necessary to support the finding.
- Examples of noisy or misleading comments to reject.
- The remediation outcome, without forcing one code style.

Run the same cases whenever the skill, model, connector, repository instructions, or review environment changes. A skill is production logic; edits need review and regression evidence.

## Control the execution environment

Code review may need dependency installation, generated types, framework diagnostics, or repository-specific analysis. GitHub's [code review customization update](https://github.blog/changelog/2026-07-17-copilot-code-review-customization-and-configurability-improvements/) describes custom setup steps, independent runner configuration, head-branch instruction testing, and a firewall enabled by default for hosted review environments.

Treat setup as executable supply-chain code. Pin tools where practical, restrict downloads, avoid printing secrets, set time limits, and make failures visible. If a check cannot run, the agent should report the missing evidence rather than guess that the change is safe.

## Roll out in stages

Begin in observation mode on a small set of repositories. Let maintainers compare agent findings with human review without making the agent a required gate. Tune precision before expanding scope.

A controlled sequence is:

1. Select one defect class and one repository.
2. Build a historical evaluation set.
3. Draft the skill and review it with domain owners.
4. Run shadow reviews and label every proposed comment.
5. Improve triggers, evidence rules, and silence conditions.
6. Enable visible comments for a limited contributor group.
7. Measure acceptance, correction, and escaped defects.
8. Expand only after the skill remains useful across real changes.

Do not make an experimental reviewer a merge requirement until its outages, false positives, bypass rules, and accountable owner are understood.

## Measure usefulness instead of comment volume

More comments can slow delivery and teach developers to ignore the reviewer. Measure whether the skill finds important issues with acceptable noise.

Use a balanced scorecard:

- Precision of comments accepted as valid.
- Recall on the labelled evaluation set.
- Duplicate findings already covered by deterministic tools.
- Median developer time to resolve or dismiss a comment.
- Severity distribution of accepted findings.
- Production defects related to the targeted failure class.
- Regressions after skill or connector changes.
- Repositories still using the current approved version.

Connect agent review with the [prompt-injection defense guide](/blog/prompt-injection-defense). Deterministic formatters, type checks, tests, and scanners should continue handling rules they can enforce reliably.

## Ownership and maintenance

Assign a named engineering owner and a domain reviewer for every skill. The engineering owner manages tests and integration behaviour; the domain reviewer confirms that guidance still reflects policy and system design. Set an expiry review so abandoned instructions do not silently persist.

Every material change should record its reason, evaluation result, reviewer, rollout date, and rollback option. Comments should reveal when a skill or external context contributed to a finding so maintainers can diagnose quality changes.

## Frequently asked questions

### Should one skill cover every repository?

Usually not. Shared principles can live in a common foundation, while repository skills describe local architecture and risks. Overly broad guidance produces generic comments and conflicting assumptions.

### Can the agent replace human approval?

It can improve coverage and consistency, but accountability remains with the team. High-risk changes still need qualified reviewers who understand product impact and production conditions.

### How long should a pilot run?

Run it until the team has enough varied pull requests to estimate precision, failure modes, and maintenance effort. Calendar time alone is less useful than representative evidence.

Explore [Voquarn's implementation services](/services) or [request a scoped code-review pilot](/contact) for an evaluation-first rollout.
