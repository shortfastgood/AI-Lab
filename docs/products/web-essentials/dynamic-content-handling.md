---
type: Product Architecture
title: Dynamic Content Handling
description: A local-file and HTTP(S) strategy for changing page content with native links and progressive partial updates.
status: draft
---
# Dynamic Content Handling

This draft defines one navigation model that works both when the application is opened directly from local files and when it is served over HTTP(S). The model uses native links and complete HTML documents as the reliable baseline. JavaScript enhances served pages with partial content replacement when it is safe to do so.

The application must not depend on a client-side router, a framework, or a server-side endpoint to navigate its main content.

## Recommended decision

Use one complete HTML document for every menu destination:

```text
index.html
tracks.html
track-plans.html
trains.html
settings.html
styles.css
app.js
```

Every document contains:

* the shared navigation shell;
* one `<main>` element identified as the page-content boundary;
* a shared `styles.css` file;
* a shared `app.js` file loaded with `defer`.

When a page uses a component with separate assets, it can also load local `<component-name>-styles.css` and `<component-name>-code.js` files after the shared assets. These files belong to the destination page and are not dependencies of the navigation mechanism.

The menu always uses normal URLs:

```html
<nav class="nav-menu" aria-label="Main navigation">
  <a href="index.html" data-page-link>Home</a>
  <a href="tracks.html" data-page-link>Tracks</a>
  <a href="track-plans.html" data-page-link>Track Plans</a>
  <a href="trains.html" data-page-link>Trains</a>
  <a href="settings.html" data-page-link>Settings</a>
</nav>
```

This gives the application two modes without requiring two source-code branches:

| Environment | Navigation behavior |
| --- | --- |
| `file:` | The browser performs normal document navigation. JavaScript may preserve shared browser-side shell preferences but does not change the navigation model. |
| HTTP(S) with JavaScript | An internal `data-page-link` request may update only the `<main>` content. |
| HTTP(S) without JavaScript | The browser performs normal document navigation. |

Normal navigation is the contract. Partial replacement is an optimization.

## Why not hide every view in one HTML file

A single HTML file with CSS-driven `hidden` or `:target` panels can be suitable for a small fixed dialog, tab strip, or two-state control. It is not the preferred container for independent application pages because:

* all page markup is downloaded and parsed on the initial visit;
* unrelated page code shares one document scope;
* every route change can increase the complexity of state selectors;
* a large document becomes difficult to review and test;
* direct links to independently deployed pages are less clear;
* one error can make unrelated views harder to isolate.

The documents can still use `hidden`, `:has()`, `:target`, `<details>`, or popovers for local UI state within a page. These features do not replace application-level navigation.

This separation is also an implementation strategy, not only a maintainability choice. The application should be delivered in successive layers:

1. Start with simple, complete HTML documents that use native links and semantic elements.
2. Add CSS for presentation and modern browser behavior.
3. Replace CSS-limitations and repeated presentation logic with new CSS features such as Cascade Layers, Container Queries, `:has()`, popovers, and native form controls.
4. Add the smallest possible JavaScript only for behavior that HTML and CSS cannot provide.
5. Add HTTP(S) partial navigation only as an optional enhancement after the complete-document version works.

At each stage, the current result should remain useful. Plain HTML is usable before CSS. CSS-enhanced HTML is usable before JavaScript. Complete HTML documents remain usable when JavaScript is unavailable or when the application is served without partial navigation.

JavaScript should never recreate behavior already available through HTML or CSS. It should be limited to tasks such as preserving cross-page state, validating or loading data, moving focus, managing history, or replacing a complete response fragment on HTTP(S). The value of this sequence is that later code has fewer responsibilities and defects can be isolated at the layer that introduced them.

## Page document contract

Every destination is a complete, directly openable document:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tracks</title>
  <link rel="stylesheet" href="styles.css">
  <script src="app.js" defer></script>
</head>
<body>
  <div class="app-shell">
    <aside class="app-sidebar">
      <nav class="nav-menu" aria-label="Main navigation">
        <a href="index.html" data-page-link>Home</a>
        <a href="tracks.html" data-page-link aria-current="page">Tracks</a>
        <a href="track-plans.html" data-page-link>Track Plans</a>
        <a href="trains.html" data-page-link>Trains</a>
        <a href="settings.html" data-page-link>Settings</a>
      </nav>
    </aside>

    <main id="main-content" data-page-content tabindex="-1">
      <h1>Tracks</h1>
      <p>Track-specific content.</p>
    </main>
  </div>

  <p class="visually-hidden" data-page-status aria-live="polite"></p>
</body>
</html>
```

The page-content boundary is stable in every document. Only descendants of `[data-page-content]` are replaced during enhanced navigation.

The shared shell is maintained directly in every complete HTML file. AI may assist with authoring and synchronization, but no template generator or AI service is required at runtime.

Shared visual concerns belong in `styles.css`. The shell, tokens, layout, components, and utilities should follow the Cascade Layer structure described in [Design Tokens and Architecture](design-tokens-and-architecture.md).

## Shared change workflow

The wiki is the reference for large or general changes that affect shared page structure or behavior. Describe the intended change in the relevant wiki concept before adapting it to the complete HTML files. AI can then use that description to identify affected pages, apply the repeated edits, and compare the resulting shared parts for consistency.

Make a page-specific detail change on one page first. With AI assistance, review the pages connected by shared markup, layout, behavior, or navigation and replicate the change only where it is necessary. Do not copy page-specific content to unrelated pages.

AI-assisted changes require review before they become implementation artifacts. Every complete HTML file remains independently openable after the shared or propagated changes are applied.

## Local implementation and open-source input

The delivered application must not reference a remote script, stylesheet, package registry, CDN, or other runtime service. This rule prevents an external network dependency; it does not prevent an existing open-source package from informing design or implementation.

If an open-source solution is adapted, keep only the functions and procedures required by the application in a local file such as `app.js` or another product-owned asset. Review the source license, retain any required notices, and verify that the extracted code has no unresolved runtime dependency. The delivered page must execute from the local copy without contacting the source project.

## Local-file behavior

When `location.protocol` is `file:`, the application does not call `fetch()` and does not intercept navigation. A click on `tracks.html` therefore opens that complete file using the browser's normal navigation behavior.

This is intentional because a local file request is not a portable substitute for an HTTP response. Browser restrictions can prevent `fetch()` from reading sibling files, and behavior can differ between browsers.

Local use requires:

* relative links;
* relative CSS and JavaScript paths;
* complete HTML at every navigation destination;
* no dependence on a local web server.

## Shared shell state

JavaScript may preserve intentional shell preferences when a full document navigation would otherwise reset them. The sidebar collapse state is one such preference.

Each document must read the state with a stable, product-scoped `localStorage` key during initialization and after a page is restored from browser navigation history. A user change must update the same key. The state value must be validated before it is applied.

The key stores only the shell preference, not page content or navigation history:

```text
small-tracks.sidebar-collapsed
```

If browser storage is unavailable or contains an invalid value, the current page remains usable and reports the condition through the browser console. The page must not fall back to a network request or an external runtime dependency.

## HTTP(S) progressive enhancement

On HTTP(S), the shared JavaScript can intercept a menu link, request its complete same-origin HTML document, extract `[data-page-content]`, and replace the current content.

The enhancement must preserve all native exceptions:

* modified clicks such as `Ctrl`-click and `Cmd`-click;
* middle-button clicks;
* links with `download`;
* links with a non-default target;
* external links;
* in-page anchors;
* requests that do not use `data-page-link`.

The following is a minimal reference implementation:

```js
const pageContent = document.querySelector("[data-page-content]");
const pageStatus = document.querySelector("[data-page-status]");
let activeRequest;

if (pageContent && ["http:", "https:"].includes(location.protocol)) {
  document.addEventListener("click", handlePageLink);
  window.addEventListener("popstate", () => {
    loadPage(location.href, false);
  });
  updateNavigation(location.href);
}

function handlePageLink(event) {
  if (!(event.target instanceof Element)) {
    return;
  }

  const link = event.target.closest("a[data-page-link]");
  if (!link) {
    return;
  }

  const url = new URL(link.href, location.href);
  const isModifiedClick =
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey;

  if (
    event.defaultPrevented ||
    isModifiedClick ||
    link.hasAttribute("download") ||
    (link.target && link.target !== "_self") ||
    url.origin !== location.origin ||
    url.hash
  ) {
    return;
  }

  event.preventDefault();
  loadPage(url.href, true);
}

async function loadPage(resource, pushHistory) {
  const url = new URL(resource, location.href);
  const request = new AbortController();

  activeRequest?.abort();
  activeRequest = request;
  pageContent.setAttribute("aria-busy", "true");
  if (pageStatus) {
    pageStatus.textContent = "Loading page.";
  }

  try {
    const response = await fetch(url, {
      cache: "default",
      headers: { Accept: "text/html" },
      signal: request.signal
    });

    if (!response.ok) {
      throw new Error(`Page request failed with status ${response.status}.`);
    }

    const source = await response.text();
    const nextDocument = new DOMParser().parseFromString(source, "text/html");
    const nextContent = nextDocument.querySelector("[data-page-content]");

    if (!nextContent) {
      throw new Error("The destination does not define [data-page-content].");
    }

    if (nextContent.querySelector("script")) {
      throw new Error("Page content must not contain a page-specific script.");
    }

    const copy = nextContent.cloneNode(true);
    pageContent.replaceChildren(...copy.childNodes);
    document.title = nextDocument.title || document.title;

    if (pushHistory) {
      history.pushState({ pageUrl: url.href }, "", url.href);
    }

    updateNavigation(url.href);
    pageContent.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });

    if (pageStatus) {
      pageStatus.textContent = "Page loaded.";
    }
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }

    console.error("Could not update the page content.", error);
    if (pageStatus) {
      pageStatus.textContent =
        "The page could not be updated. Opening the complete document.";
    }
    location.assign(url.href);
  } finally {
    if (activeRequest === request) {
      pageContent.removeAttribute("aria-busy");
      activeRequest = undefined;
    }
  }
}

function updateNavigation(resource) {
  const currentUrl = new URL(resource, location.href);

  document.querySelectorAll("a[data-page-link]").forEach((link) => {
    const linkUrl = new URL(link.href, location.href);
    const isCurrent =
      linkUrl.origin === currentUrl.origin &&
      linkUrl.pathname === currentUrl.pathname &&
      linkUrl.search === currentUrl.search;

    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}
```

Under HTTP(S), route enhancement is one responsibility of `app.js`. The shared file can also manage persistent shell preferences without intercepting links. View-specific behavior should use shared event delegation so it remains active after a content replacement. Fetched content must not contain page-specific scripts because scripts from a parsed fragment are not a dependable execution mechanism.

## Content replacement boundaries

The replaceable boundary should be as small as the application can make it without splitting a logical page:

* replace the complete `<main>` content for a menu destination;
* keep the application shell, navigation, and shared styles in place;
* keep form and modal state outside the request only when it is intentionally shared;
* reset page-local focus, loading state, and transient messages on every replacement.

The destination document remains the canonical page. The extracted `<main>` is only a convenient view of that document for enhanced navigation.

## Caching

The first implementation should not maintain a custom in-memory route cache. It should let the browser use normal HTTP caching:

```js
fetch(url, {
  cache: "default",
  headers: { Accept: "text/html" }
});
```

Suggested server policy:

* HTML documents use `ETag` or `Last-Modified` and allow validation. Use `Cache-Control: no-cache` when updates must be revalidated before reuse.
* `styles.css` and `app.js` use long cache lifetimes only when their URLs change with each release.
* Versioned assets may use `Cache-Control: public, max-age=31536000, immutable`.
* Unversioned assets must not be marked immutable.
* A server-side fragment response must use a separate URL or a correct `Vary` header if its representation differs from the full HTML document.

The first implementation should not require a Service Worker. A Service Worker would add offline and cache-invalidation responsibilities that are not justified unless the application has explicit offline requirements.

## True server-side fragments

Fetching a complete static document and replacing only `<main>` provides partial DOM loading without a server dependency. A server may later optimize the response format:

```html
<a
  href="tracks.html"
  data-page-link
  data-page-fragment="/fragments/tracks.html"
>
  Tracks
</a>
```

In that optional mode, the browser requests the fragment URL but still stores the canonical document URL in history. The fragment must contain the same `[data-page-content]` boundary or an equally strict documented schema.

If fragment loading fails, the application must fall back to the complete linked document. This option is deliberately outside the first implementation because it introduces an additional deployment and cache contract.

## Accessibility and error behavior

* `aria-current="page"` identifies the active navigation item.
* The page content boundary is focusable and receives focus after a successful update.
* The page title changes with the destination.
* A polite status region announces loading and failure.
* `aria-busy` covers the period in which the request is active.
* A failed request opens the complete linked document instead of leaving an incomplete page.
* A full page remains usable when JavaScript is disabled or unavailable.
* User-initiated new-tab, new-window, and download behavior is not intercepted.

## Deliberate boundaries

The baseline implementation does not:

* fetch files under `file:`;
* require all application pages in one HTML document;
* require a router library;
* execute scripts embedded in fetched content;
* depend on a framework or reactive state system;
* use `ResizeObserver` or width measurement for navigation;
* require custom cache invalidation in JavaScript;
* require a Service Worker or offline cache.

## Acceptance criteria

1. Every menu URL opens a complete, correct page with JavaScript disabled.
2. Every complete page can be opened directly from the local file system.
3. A served page replaces only `[data-page-content]` after an internal page-link request succeeds.
4. The page title, active navigation item, URL, and focused content agree after navigation.
5. Back and forward navigation restore the corresponding page content.
6. Modified clicks and new-window behavior remain native.
7. A failed fetch opens the full destination document instead of failing silently.
8. The navigation enhancement requires only the destination HTML and shared `styles.css` and `app.js`; local page-component assets may be added independently.
9. HTML pages use normal HTTP cache validation without a custom route cache.
10. The delivered page has no runtime dependency on an AI service or external library.
11. The sidebar's compact or extended state remains consistent across complete-document navigation and back/forward restoration.
12. A storage failure leaves every page navigable and reports the failure without making a network request.
13. The delivered application contains no runtime reference to an external script, stylesheet, package, CDN, or service.

## Open draft decisions

* select the server cache headers for HTML and versioned assets;
* decide whether native View Transition CSS is desirable for full-page fallback;
* decide whether server fragments are needed after measuring full-document response sizes;
* define the page-specific initialization function if a view requires behavior beyond delegated events.
