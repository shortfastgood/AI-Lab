---
name: accessibility-wcag
description: Audit application accessibility against WCAG 2.2 Level AA or AAA using automated checks, manual interaction tests, and criterion-level evidence. Use for accessibility audits, conformance assessments, and verification of accessibility fixes; distinguish web conformance from WCAG2ICT-informed reviews of native applications.
---

# Accessibility WCAG 2.2

Evaluate the requested application and deliver reproducible findings, a criterion coverage matrix, and a conclusion bounded by the evidence. Audit first; change application code only when remediation is requested.

## Scope and standard

1. Identify the application, build or commit, URLs or screens, platform, available test accounts, critical user journeys, and requested level. Infer these from the repository and session before asking for missing information.
2. If the user says only “AA/AAA,” evaluate AA as the baseline and AAA as a separate gap assessment. State this assumption. An explicit AAA request requires all A, AA, and AAA criteria; an AA request requires all A and AA criteria. Do not silently downgrade the target.
3. Use the [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/) as the normative source. Record the dated edition and any relevant errata consulted. Use [Understanding documents](https://www.w3.org/WAI/WCAG22/Understanding/) to interpret criteria and exceptions; techniques and ARIA patterns are supporting guidance, not additional success criteria. If sources are unavailable, disclose that limitation and do not invent requirements.
4. For native desktop or mobile software, consult [WCAG2ICT](https://www.w3.org/TR/wcag2ict/), identify its coverage and any unsupported mappings, and use platform accessibility APIs and assistive technology. Label the result a WCAG2ICT-informed assessment; do not present a web-only scan as native application conformance. Treat embedded web content separately where appropriate.
5. Define whether the engagement is a complete assessment, a representative sample, or a focused regression check. A narrow task does not require an unrelated whole-product audit.

## Build the test inventory

Use the [WCAG-EM methodology](https://www.w3.org/WAI/test-evaluate/conformance/wcag-em/) to organize scope, exploration, sampling, evaluation, and reporting.

- Inventory shared components and distinct page or screen types. Include authenticated roles, responsive variants, supported languages and themes that materially change accessibility.
- Exercise complete critical journeys such as registration, authentication, search, editing, submission, and recovery. Include dialogs, expanded menus, validation errors, empty/loading/success states, and session expiry when present.
- Document sample selection and omissions. Include third-party content encountered in the selected pages or processes; ownership alone is not an exemption.
- Build a matrix from the official WCAG 2.2 criteria at the target level. Account for every criterion, not only those supported by a scanner or mentioned in this skill. For a focused check, list unassessed criteria as outside the agreed test scope, never as passed.

Use these outcomes consistently:

| Outcome | Evidence required |
| --- | --- |
| Pass | The criterion was evaluated across the declared test units and its conditions were satisfied. |
| Fail | A reproducible counterexample violates the criterion and no applicable exception resolves it. |
| Not applicable | The triggering content or functionality is absent; state why. This is an assessment label, not a waiver. |
| Not tested | No adequate test was performed, including unavailable assistive technology or inaccessible environments. Record the missing test and blocker. |
| Needs review | Evidence is incomplete, ambiguous, or requires human judgment. Record what would resolve it. |

A single failing instance makes the criterion fail within the assessed scope. Passing instances do not cancel failures. When there is no failure but some required evidence is missing, keep the result unresolved.

## Execute the assessment

### Automated and source checks

Prefer the project's existing accessibility tooling. Inspect installed versions and configuration before selecting commands. For web applications, an axe-core integration, Pa11y, or an equivalent engine can supply repeatable checks; use browser automation already available in the project to reach relevant states.

- Verify the engine's documented WCAG 2.2 coverage and level filters. Include inherited WCAG 2.0 and 2.1 criteria; a filter for newly introduced 2.2 rules alone is insufficient. For axe-core, inspect available rules and tags using its [API documentation](https://github.com/dequelabs/axe-core/blob/develop/doc/API.md), rather than assuming tag names or AAA coverage.
- Scan rendered states after the application is ready and after opening interactive content. Record frame, shadow DOM, canvas, authentication, and other coverage limitations encountered.
- Preserve commands, tool versions, configuration, URLs or screen identifiers, viewport, and raw findings. Record disabled rules and excluded regions with reasons. Do not suppress violations merely to obtain a clean run.
- Review scanner violations and uncertain results against the actual criterion. Separate confirmed failures, unresolved candidates, and tool false positives with supporting evidence.
- Use source review to locate causes and inspect semantics, names, relationships, state updates, and event handlers. Treat static inspection as limited evidence for runtime behavior.

Zero scanner violations, a high Lighthouse score, and a passing CI job do not establish WCAG conformance. Tools assist evaluation and require human judgment: see [W3C guidance on evaluation tools](https://www.w3.org/WAI/test-evaluate/tools/selecting/).

### Interaction and human evaluation

Read [references/manual-checks.md](references/manual-checks.md) when planning or executing manual tests. Its procedures highlight common gaps; the official criterion matrix remains the coverage authority.

Test keyboard operation, focus, screen-reader output, visual adaptation, pointer interaction, forms, authentication, media, and timing as applicable. Choose actual browser/OS/assistive-technology combinations relevant to the product and record their versions. Accessibility-tree inspection is useful but is not a screen-reader session. Never report a manual or assistive-technology test as executed unless it actually was.

When an environment or human judgment is unavailable, continue independent checks and provide exact remaining steps, expected behavior, and evidence to collect. Leave those outcomes unresolved. Include usability findings from people with disabilities when available, distinguishing them from criterion failures.

## Interpret results correctly

- Keep success-criterion level separate from defect severity and repair priority. A Level A issue is not automatically more severe than an AA issue.
- WCAG 2.2 removes 4.1.1 Parsing. Do not fail 2.2 solely for invalid HTML or duplicate IDs; report an actual effect under an applicable criterion, such as a broken accessible name under 4.1.2.
- Check each criterion's conditions, definitions, and exceptions before failing it. Document evidence for exceptions; difficulty or cost of a fix is not an exception.
- Distinguish WCAG requirements from implementation preferences. Native controls are usually a strong remediation choice, but ARIA, heading style, or absence of a particular technique is not by itself proof of a failure.
- Do not equate selected AAA improvements with AAA conformance. W3C cautions against requiring whole-site AAA universally because some content cannot satisfy all AAA criteria; still assess the user's requested target without weakening it.
- Before a web conformance conclusion, evaluate all five [conformance requirements](https://www.w3.org/WAI/WCAG22/Understanding/conformance): the target level, entire pages, complete processes, accessibility-supported technologies, and non-interference. Include responsive variations and relevant third-party content. Do not extrapolate a clean sample to untested application areas.

## Deliver the report

Use the user's requested format and destination. Otherwise return a structured report in the conversation. Include:

1. **Result and scope:** target level; application/build; test date; source edition; pages, roles, states and journeys covered; exclusions; environment and tool versions.
2. **Coverage matrix:** criterion ID, official title, level, official link, test units, method, outcome, and evidence or a specific reason for missing coverage. Summarize AA and AAA separately when assessing both.
3. **Findings:** stable ID; criterion and level; affected route/screen/component; state and prerequisites; reproduction steps; expected and observed behavior; evidence; user impact; severity rationale; suggested fix; and retest procedure. Include source locations when available. Consolidate repeated causes while preserving affected instances.
4. **Open verification:** unresolved checks, exact manual procedures, unavailable environments, and remaining scope. Include links to raw outputs and other evidence when created.
5. **Conclusion:** “Does not meet the target in the assessed scope” when a relevant failure exists; “Conformance not established” when relevant checks or conformance requirements remain unresolved. State that evaluated requirements are met only when the evidence supports it, and name the exact assessed scope. Never present a sample or scanner run as certification, or turn pass percentages into a conformance score.

If fixes are requested, make changes tied to confirmed findings, retest the original reproduction and relevant shared components, and add focused regression coverage where useful. Keep historical findings and retest evidence distinguishable. Do not mark a finding resolved from a code change alone.

## Provenance

This skill is an original WCAG 2.2 audit workflow inspired by the testing categories in [Hack23's accessibility-wcag skill](https://github.com/Hack23/homepage/blob/master/.github/skills/quality/accessibility-wcag/SKILL.md), which targets WCAG 2.1 AA. Its code examples and project-specific rules are not copied. W3C is the authority for requirements: [WCAG overview](https://www.w3.org/WAI/standards-guidelines/wcag/) and [changes in 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/). Sources checked on 2026-12-03; verify the applicable published documents during each assessment.
