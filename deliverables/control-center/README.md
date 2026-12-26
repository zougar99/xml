# WeRList99 Blogger Theme Control Center

The primary installable deliverable is `../werlist99 personl.xml`. The Control Center’s markup, styles, and JavaScript are embedded in that Blogger theme. The adjacent `.html`, `.css`, and `.js` files are synchronized development/reference copies; they are **not** separate Blogger upload files.

## Scope and behavior

- **Local Settings** apply to the current browser and are stored in that browser’s local storage. They do not change other visitors’ pages or Blogger account settings.
- **XML Workbench** edits only an XML file selected from the current device. It can download the original backup and an edited copy. To make those XML changes permanent, manually import the edited XML through Blogger after taking a backup.
- There is no Blogger Admin API connection, account write, automatic upload, or replacement for Blogger’s native **Layout** page. Existing Blogger sections, widgets, widget settings, and template functions are preserved; the control surface is outside the native layout sections.
- Local appearance controls include a browser-only brand name/logo, announcement, custom CSS, and appearance values. The **Apply appearance and CSS to XML** action copies supported appearance variables and the safe custom-CSS block into the local XML buffer; export and manual Blogger import are still required.
- The design advisor is local and rule-based. No AI service/provider is connected.
- Custom CSS accepts a deliberately restricted local subset. Escapes, at-rules, comments, URL-producing functions, external schemes, and malformed blocks are rejected before preview or XML export.
- Visitor-only enhancements stay in browser storage: bookmark collections (up to 20), reading history (up to 50 posts), Focus Mode, and the existing saved-list/progress data. The visitor-data JSON export/import includes those local records and preferences; older version-1 exports remain accepted. Nothing is synced to a server.
- Search facets filter the existing same-site Blogger feed by category/date and sort order. The Knowledge Center brings existing guides, learning paths, tools, projects, bookmarks, history, and feed articles into one local interface; it does not create a separate content backend.
- Author-only writing starters now include accessible FAQ disclosures, comparison tables, and quotes alongside the existing callout, warning, steps, and code examples.
- The manager is gated by the theme’s existing admin-session marker. Confirm that it appears for the owner on the actual Blogger site before relying on it.

The Control Center itself does not send its local settings or selected XML file to a remote service. Other existing theme features may continue to make their normal site/feed requests.

## Validation status

Local checks cover XML parsing, eligible inline-script syntax, CSS-sanitizer regressions (including escaped-token attempts), localized Control Center labels and AR/FR/EN hooks, visitor-data import/export compatibility contracts, local bookmark/history/focus/search/Knowledge Center contracts, undo/redo and XML-workbench source behavior, and preservation of the 13 sections / 14 widgets / 36 widget settings / 61 includables. The test suite also protects the frozen TOC source.

These are static and local regression checks—not a real Blogger account, browser accessibility audit, or complete interactive runtime test. **Stage 3C remains on hold** until the theme is imported into a real Blogger staging blog and checked there. Do not treat this local validation as Blogger import approval.
