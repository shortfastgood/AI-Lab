# Manual accessibility test procedures

Use these procedures alongside the complete official WCAG 2.2 criterion matrix. They are testing aids, not a replacement standard. For each test record the page/screen and state, input actions, observed result, criterion, exception analysis, and evidence. Use actual measurements rather than estimates from screenshots.

## Keyboard, structure, and assistive technology

- Complete the selected journeys without a pointer. Check Tab and Shift+Tab order, bypass of repeated content, visible focus, and escape from widgets and dialogs. Activate links with Enter and buttons with Enter and Space; use widget-specific arrow-key behavior where appropriate. Test character shortcuts and keyboard traps. Review 2.1.1, 2.1.2, 2.1.4, 2.4.1, 2.4.3, and 2.4.7 against their exact conditions.
- Open and close overlays, change routes, submit forms, and remove focused items. Observe where focus goes and whether the next action remains understandable and operable. Do not require every element to be a Tab stop; composite controls can use internal keyboard navigation.
- With an actual screen reader, navigate headings, landmarks, links, forms, tables, and custom widgets. Exercise changing values and expanded/selected states; listen to errors, loading results, and status updates. Inspect the accessibility tree to explain discrepancies. Map observed failures to the relevant criterion, including 1.3.1, 1.3.2, 4.1.2, or 4.1.3 as appropriate.
- Review alternatives for meaningful images, charts, icons, and non-text controls in context. Verify decorative content does not create distracting announcements. Inspect page and passage language, instructions, labels, and reading order. The presence of an alt attribute or accessible name alone does not establish that it communicates the right information.

## Visual adaptation and contrast

Measure actual rendered colors, compositing, backgrounds, and relevant states in the themes being assessed. Retain measurements, font size/weight, and the applicable exception. Do not round a failing ratio up to the threshold.

| Test | Expected condition and source |
| --- | --- |
| Text contrast, AA | Normal text at least 4.5:1; large text at least 3:1. Large text is at least 18 pt, or 14 pt bold (24 or approximately 18.67 CSS px). Apply the criterion's incidental-text and logotype exceptions. [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Text contrast, AAA | Normal text at least 7:1; large text at least 4.5:1, with the applicable exceptions. [1.4.6](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html) |
| Non-text contrast, AA | Required visual information identifying controls/states and meaningful graphics reaches 3:1 against adjacent colors, subject to the criterion's exceptions. This does not mean every decorative border must reach 3:1. [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |
| Reflow, AA | Test vertically scrolling content at 320 CSS px width, or horizontally scrolling content at 256 CSS px height. Check for lost content/function and unnecessary scrolling in two dimensions. A 1280 CSS px wide viewport at 400% browser zoom is one useful setup; record the resulting viewport. Limit two-dimensional-layout exceptions to the content that needs them. [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) |
| Text spacing, AA | Apply line height 1.5 times font size, paragraph spacing 2 times, letter spacing 0.12 times, and word spacing 0.16 times together, changing no other style property. Inspect clipping, overlap, and operability; respect language/script applicability. These are override-tolerance tests, not mandatory default styles. [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) |

Separately test text resizing to 200%, meaningful information conveyed by color, both device orientations, images of text, and hover/focus disclosures. For disclosures, test dismissal, pointer movement onto the disclosed content, and persistence, applying 1.4.13 and its exceptions. Reflow success does not replace these checks.

## All nine additions in WCAG 2.2

Evaluate these in addition to inherited criteria. Consult linked source definitions and exceptions before deciding an outcome.

| Criterion | Procedure |
| --- | --- |
| [2.4.11 Focus Not Obscured (Minimum), AA](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | Move keyboard focus through pages with sticky headers, footers, consent banners, and overlays. Verify author-created content never hides the entire focused component. Evaluate the notes about user-positioned and user-opened content. |
| [2.4.12 Focus Not Obscured (Enhanced), AAA](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-enhanced.html) | Repeat the visibility test using the stricter condition: no portion of the focused component is hidden by author-created content. |
| [2.4.13 Focus Appearance, AAA](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) | Measure the qualifying indicator area against the area of a 2 CSS px perimeter of the unfocused component/subcomponent, and require at least 3:1 change between the same pixels in focused and unfocused states. Apply the user-agent exceptions. A “2px outline” declaration alone is insufficient evidence. |
| [2.5.7 Dragging Movements, AA](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | Complete dragging actions using a single pointer without dragging, such as click controls for reordering. A keyboard alternative alone does not satisfy this pointer requirement. Check essential and unmodified-user-agent exceptions. |
| [2.5.8 Target Size (Minimum), AA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | Measure the active hit area: at least 24 by 24 CSS px, or a documented exception. For the spacing exception, center a 24 CSS px diameter circle on each undersized target's bounding box; it must not intersect another target or another undersized target's circle. Also check equivalent, inline, user-agent, and essential exceptions where relevant. |
| [3.2.6 Consistent Help, A](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html) | Where specified help mechanisms recur across a set of pages, compare their order relative to other content in equivalent page variations. Account for user-initiated changes. This criterion does not require adding a help mechanism. |
| [3.3.7 Redundant Entry, A](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) | Traverse a complete process and identify information requested again. Verify previously entered or supplied information is populated or selectable, unless re-entry is essential, needed for security, or the information is no longer valid. Browser autocomplete alone is insufficient. |
| [3.3.8 Accessible Authentication (Minimum), AA](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) | Test login, recovery, and each MFA step. Check password-manager support, pasting credentials/codes, and alternatives to cognitive tests. Evaluate the allowed alternative-method, assistance-mechanism, object-recognition, or personal-content conditions; do not assume any CAPTCHA alternative is sufficient. |
| [3.3.9 Accessible Authentication (Enhanced), AAA](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-enhanced.html) | Repeat authentication tests without relying on the object-recognition or personal-content allowances. Verify an appropriate alternative or assistance mechanism when a cognitive test is otherwise required. |

## Forms, pointer interaction, media, and time

- Submit empty, invalid, and valid data. Check labels and instructions, identification and suggestion of corrections, retained values, and recovery. For consequential submissions, verify the error-prevention conditions in 3.3.4; AAA 3.3.6 extends error prevention to all information submissions. Check changes of context on focus/input and consistency across screens.
- Compare visible labels with accessible names for speech input. Exercise single-pointer alternatives to complex gestures, cancellation of pointer activation, and alternatives to device motion. Consult 2.5.1–2.5.4; these are separate checks from dragging and target size.
- Inventory audio-only, video-only, synchronized, live, and prerecorded media. Select applicable 1.2 criteria individually. Inspect the accuracy and timing of captions, meaningful visual information conveyed through audio description, and required media alternatives. An arbitrary transcript does not substitute for every media requirement.
- Exercise time limits, expiry warnings, extension, reauthentication, and data recovery. Inspect moving, scrolling, auto-updating, and flashing content against 2.2 and 2.3 criteria and their exceptions. Use appropriate analysis tools for flash thresholds; absence of an observed problem is not evidence of a safe threshold.

## AAA assessment beyond the new 2.2 criteria

For an AAA target, read every AAA criterion in the [official standard](https://www.w3.org/TR/WCAG22/) and add tests for applicable requirements. Do not reduce AAA to higher contrast, larger targets, and stronger focus styling. Plan additional evaluation of media alternatives/sign language, adaptable semantics, visual presentation and background audio, keyboard operation without exceptions, timing/interruptions/reauthentication, flashes/animation, navigation/link purpose/headings, concurrent input, language comprehension, context changes, help, and error prevention.

For [2.5.5 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), test 44 by 44 CSS px and its own equivalent, inline, user-agent, or essential exceptions. The AA spacing exception does not transfer to this AAA criterion.

If only selected AAA criteria were commissioned, list them explicitly and label the result a targeted AAA gap assessment. Leave unassessed AAA criteria visible in the coverage statement.
