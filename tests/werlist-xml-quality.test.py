#!/usr/bin/env python3
"""Static regression checks for the WeRList99 Blogger theme source."""

from __future__ import annotations

import hashlib
import subprocess
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE_PATH = ROOT / "werlist99 personl.xml"
DELIVERABLE_PATH = ROOT / "deliverables" / "werlist99 personl.xml"
TOC_FINGERPRINT = "43b2ef3b159b17264d50fb11649b361f252d8ee4bd215ea1bd104aa0260b58d1"
BLOGGER_NS = "http://www.google.com/2005/gml/b"
XHTML_NS = "http://www.w3.org/1999/xhtml"


class WerlistXmlQualityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.source = TEMPLATE_PATH.read_text(encoding="utf-8")
        cls.tree = ET.parse(TEMPLATE_PATH)
        cls.root = cls.tree.getroot()
        cls.ns = {"b": BLOGGER_NS, "x": XHTML_NS}
        cls.main_script = next(
            (node.text or "")
            for node in cls.root.findall(".//x:script", cls.ns)
            if "var GH_USER" in (node.text or "")
        )

    def test_blogger_layout_inventory_and_ids_are_preserved(self) -> None:
        sections = self.root.findall(".//b:section", self.ns)
        widgets = self.root.findall(".//b:widget", self.ns)
        includables = self.root.findall(".//b:includable", self.ns)
        self.assertEqual(len(sections), 13)
        self.assertEqual(len(widgets), 14)
        self.assertEqual(len(includables), 61)
        self.assertEqual(len({node.get("id") for node in sections}), len(sections))
        self.assertEqual(len({node.get("id") for node in widgets}), len(widgets))

    def test_repository_theme_entrypoint_matches_installable_deliverable(self) -> None:
        self.assertEqual(
            TEMPLATE_PATH.read_bytes(),
            DELIVERABLE_PATH.read_bytes(),
            "the repository's root Blogger template must include the installable feature set",
        )

    def test_installable_deliverable_sync_preserves_control_center_and_tools(self) -> None:
        source = DELIVERABLE_PATH.read_text(encoding="utf-8")
        root = ET.parse(DELIVERABLE_PATH).getroot()
        ns = {"b": BLOGGER_NS, "x": XHTML_NS}
        self.assertEqual(len(root.findall(".//b:section", ns)), 13)
        self.assertEqual(len(root.findall(".//b:widget", ns)), 14)
        self.assertEqual(len(root.findall(".//b:includable", ns)), 61)
        script = next(
            (node.text or "")
            for node in root.findall(".//x:script", ns)
            if "var GH_USER" in (node.text or "")
        )
        for contract in (
            "id='commandResults'",
            "id='savedSearch'",
            "id='savedFilter'",
            "id='developerToolsPage'",
            "id='werlistControlCenter'",
            "function renderCommandPalette(",
            "function requestSearchPosts(",
            "function updateSavedReadingProgress(",
            "function setSavedPostStatus(",
            "function safeGitHubRepoUrl(",
            "function initDeveloperTools(",
            "function ccInitControlCenter(",
            "function validateVisitorLocalData(",
            "credentials:'omit'",
            "status:saved.status,progress:saved.progress",
        ):
            self.assertTrue(
                contract in source or contract in script,
                f"missing installable-theme sync/control-center contract: {contract}",
            )
        result = subprocess.run(
            ["node", "-e", "new Function(require('fs').readFileSync(0, 'utf8'))"],
            input=script,
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_frozen_toc_source_fingerprint_is_unchanged(self) -> None:
        start = self.source.find("function buildTOC(){")
        end = self.source.find("\nfunction updateCopyButtons()", start)
        self.assertGreaterEqual(start, 0)
        self.assertGreater(end, start)
        actual = hashlib.sha256(self.source[start:end].encode("utf-8")).hexdigest()
        self.assertEqual(actual, TOC_FINGERPRINT)

    def test_command_palette_has_keyboard_accessible_entry_points(self) -> None:
        self.assertTrue("id='commandResults'" in self.source, "missing command-results region")
        self.assertTrue(
            "aria-keyshortcuts='Control+K Meta+K'" in self.source,
            "search trigger must advertise Ctrl/Command+K",
        )
        for contract in (
            "function renderCommandPalette",
            "function isEditableTarget",
            "function normalizeSearchText",
            "safeInternalUrl(item.href,true)",
            "document.addEventListener('keydown',trapSearchFocus)",
            "on('commandResults','click'",
            "action==='reading-list'",
            "action==='theme'",
            "action==='language'",
            "renderCommandPalette(searchInput.value)",
            "setTimeout(renderLiveSearchResults,150)",
            "on('searchClose','click',closeSearch)",
            "on('liveSearchResults','click'",
            "requestSearchPosts();",
            "event.key==='Escape'",
            "event.metaKey||event.ctrlKey",
        ):
            self.assertTrue(contract in self.main_script, f"missing command/search contract: {contract}")

    def test_bookmarks_support_search_status_and_reading_progress(self) -> None:
        for element_id in ("savedSearch", "savedFilter", "savedPosts"):
            self.assertTrue(
                f"id='{element_id}'" in self.source,
                f"missing saved-list control id: {element_id}",
            )
        for contract in (
            "function normalizeSavedPost",
            "function updateSavedReadingProgress",
            "function scheduleSavedReadingProgress",
            "function focusSavedAction",
            "function restoreDialogFocus",
            "savedArticleUrl(location.href)",
            "focusSavedAction('data-saved-status'",
            "data-saved-status",
            "readingList:v1",
            "on('savedSearch','input',renderSavedPosts)",
            "on('savedFilter','change',renderSavedPosts)",
            "window.addEventListener('scroll',scheduleSavedReadingProgress",
            "window.addEventListener('resize',scheduleSavedReadingProgress",
        ):
            self.assertTrue(contract in self.main_script, f"missing bookmark contract: {contract}")

    def test_installable_additions_are_local_and_keep_existing_reader_contracts(self) -> None:
        source = DELIVERABLE_PATH.read_text(encoding="utf-8")
        root = ET.parse(DELIVERABLE_PATH).getroot()
        ns = {"x": XHTML_NS}
        main = next(
            (node.text or "")
            for node in root.findall(".//x:script", ns)
            if "var GH_USER" in (node.text or "")
        )
        for element_id in (
            "knowledgeCenterToggle",
            "knowledgeOverlay",
            "searchFacets",
            "searchCategoryFilter",
            "searchPeriodFilter",
            "searchSortFilter",
            "savedCollectionFilter",
            "savedCollectionForm",
            "historyOverlay",
            "historyPosts",
            "focusModeToggle",
        ):
            self.assertIn(f"id='{element_id}'", source, f"missing local feature UI: {element_id}")
        for contract in (
            "function normalizeSavedCollectionName",
            "function setSavedPostCollection",
            "function renderSavedCollectionControls",
            "function normalizeHistoryItem",
            "function recordArticleVisit",
            "function renderHistory",
            "function applyFocusMode",
            "function renderSearchFacetOptions",
            "function renderKnowledgeCenter",
            "function openKnowledgeCenter",
            "function validateVisitorLocalData",
            "readingCollections:v1",
            "readingHistory:v1",
            "HISTORY_LIMIT = 50",
            "COLLECTION_LIMIT = 20",
            "status:saved.status,progress:saved.progress,collection:saved.collection",
            "focusMode:storageGet('werlist_focus_mode')",
            "event.key==='Escape'",
        ):
            self.assertIn(contract, main, f"missing local feature or compatibility contract: {contract}")
        for author_component in (
            "data-template-copy='faq'",
            "data-template-copy='comparison'",
            "data-template-copy='quote'",
            "class=\"article-faq\"",
            "class=\"article-comparison\"",
            "class=\"article-quote\"",
        ):
            self.assertIn(author_component, source, f"missing article component starter: {author_component}")
        self.assertIn("buildTOC()", main, "the existing frozen TOC remains connected")
        self.assertIn("initDeveloperTools()", source, "Developer Tools markup remains in the installable theme")
        self.assertIn("ccInitControlCenter()", main, "the Control Center remains initialized")
        result = subprocess.run(
            ["node", "-e", "new Function(require('fs').readFileSync(0, 'utf8'))"],
            input=main,
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        local_result = subprocess.run(
            ["node", str(ROOT / "tests" / "werlist-local-features.test.js")],
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(local_result.returncode, 0, local_result.stderr)
        self.assertIn("compatibility checks passed", local_result.stdout)

    def test_control_center_css_and_accessibility_regressions(self) -> None:
        result = subprocess.run(
            ["node", str(ROOT / "tests" / "control-center-security.test.js")],
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("regression checks passed", result.stdout)

    def test_feed_fallbacks_sanitize_markup_before_inserting_it(self) -> None:
        self.assertIn("function sanitizeFeedHtml(markup)", self.main_script)
        self.assertIn("function inertFeedTemplate(markup)", self.main_script)
        self.assertGreaterEqual(
            self.main_script.count("sanitizeFeedHtml("), 3,
            "sanitizer should be defined and used by both post and page fallbacks",
        )
        for safe_insertion in (
            "primary.innerHTML=safeBody",
            "content.innerHTML=safeBody",
            "body.innerHTML=safeBody",
        ):
            self.assertIn(safe_insertion, self.main_script, f"missing sanitized feed insertion: {safe_insertion}")
        for unsafe_insertion in (
            "content.innerHTML=entry.content.$t",
            "primary.innerHTML=entry.content.$t",
            "body.innerHTML=entry.content.$t",
            "content.innerHTML=body.body.innerHTML",
            "body.innerHTML=doc.body.innerHTML",
        ):
            self.assertNotIn(unsafe_insertion, self.main_script, f"unsafe feed HTML insertion: {unsafe_insertion}")

    def test_search_and_saved_list_use_same_origin_post_urls(self) -> None:
        for contract in (
            "function safeInternalUrl",
            "function savedArticleUrl",
            "safeInternalUrl(item.url)",
            "savedArticleUrl(item.url)",
            "safeInternalUrl(item.link)",
        ):
            self.assertTrue(contract in self.main_script, f"missing URL safety contract: {contract}")

    def test_internal_url_helpers_preserve_command_anchors_and_normalize_posts(self) -> None:
        start = self.main_script.index("function safeInternalUrl")
        end = self.main_script.index("\nfunction safeHttpsUrl", start)
        helper_source = self.main_script[start:end]
        runner = r"""
const fs = require('fs');
const source = fs.readFileSync(0, 'utf8');
const location = {href: 'https://example.test/story?m=1', origin: 'https://example.test'};
const helpers = new Function('location', source + '; return {safeInternalUrl, savedArticleUrl};')(location);
console.log(JSON.stringify([
  helpers.safeInternalUrl('/#posts', true),
  helpers.safeInternalUrl('/#posts'),
  helpers.savedArticleUrl('/story?m=1#section'),
  helpers.safeInternalUrl('https://outside.test/story')
]));
"""
        result = subprocess.run(
            ["node", "-e", runner],
            input=helper_source,
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(
            result.stdout.strip(),
            '["https://example.test/#posts","https://example.test/",'
            '"https://example.test/story",""]',
        )

    def test_new_interface_copy_exists_in_arabic_english_and_french(self) -> None:
        for key in (
            "command_palette_title",
            "search_loading",
            "search_no_results",
            "search_failed",
            "saved_search",
            "saved_filter_all",
            "saved_filter_unread",
            "saved_filter_reading",
            "saved_filter_completed",
            "saved_empty_filtered",
            "reading_list",
            "reading_list_empty",
            "unread",
            "in_progress",
            "completed",
            "mark_completed",
            "mark_unread",
            "reading_progress",
            "reading_status_updated",
            "storage_error",
            "clear_all",
        ):
            self.assertEqual(
                self.main_script.count(f"{key}:") >= 3,
                True,
                f"expected Arabic, English, and French translations for {key}",
            )

    def test_complete_inline_javascript_blocks_parse(self) -> None:
        scripts = self.root.findall(".//x:script", self.ns)
        checked = 0
        for node in scripts:
            script_type = (node.get("type") or "").lower()
            body = node.text or ""
            if node.get("src") or not body.strip() or "json" in script_type or list(node):
                continue
            # Blogger supplies arguments into several intentionally partial scripts.
            if "BLOG_CMT_createIframe" in body or "threadedComments(" in body:
                continue
            result = subprocess.run(
                ["node", "-e", "new Function(require('fs').readFileSync(0, 'utf8'))"],
                input=body,
                text=True,
                capture_output=True,
                check=False,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            checked += 1
        self.assertGreaterEqual(checked, 7)


if __name__ == "__main__":
    unittest.main(verbosity=2)
