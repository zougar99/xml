#!/usr/bin/env python3
"""Static, local evidence for the INFOPHONE Blogger XML candidate.

No check here proves Blogger server acceptance, a real-browser layout, native
comment submission, production feeds, rich results, Lighthouse or screen readers.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote
import gzip
import hashlib
import json
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

WW = Path(__file__).resolve().parents[1]
XML = WW / "infophone-professional-template.xml"
REPORT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
source = XML.read_text(encoding="utf-8")
raw = XML.read_bytes()
checks = []

def check(name, condition, detail=""):
    checks.append({"name": name, "pass": bool(condition), "detail": str(detail)})

def local(tag):
    return tag.rsplit("}", 1)[-1]

B = "http://www.google.com/2005/gml/b"
X = "http://www.w3.org/1999/xhtml"
ns = {"b": B, "x": X}
try:
    root = ET.fromstring(source)
    check("XML well-formed", True)
except ET.ParseError as error:
    check("XML well-formed", False, error)
    print(json.dumps({"checks": checks}, ensure_ascii=False, indent=2))
    sys.exit(1)

check("XHTML root namespace", root.tag == f"{{{X}}}html", root.tag)
check("Initial French language", root.get("lang") == "fr", root.get("lang"))
check("Initial LTR direction", root.get("dir") == "ltr", root.get("dir"))
check("Blogger widget v2", root.get("{http://www.google.com/2005/gml/b}version") == "2")
check("Blogger Layouts v3", root.get("{http://www.google.com/2005/gml/b}layoutsVersion") == "3")
check("Responsive viewport", "width=device-width" in source)
check("Native all-head-content", "name='all-head-content'" in source)
check("Native view title", "data:view.title.escaped" in source)
check("Blog URL exposed to same-origin feed code", "expr:data-blog-url='data:blog.homepageUrl.canonical'" in source)
check("Exactly one main landmark", len(root.findall(".//x:main", ns)) == 1)
check("Main skip target", (root.find(".//x:main", ns) is not None and root.find(".//x:main", ns).get("id") == "main-content" and "href='#main-content'" in source))

sections = root.findall(".//b:section", ns)
widgets = root.findall(".//b:widget", ns)
includables = root.findall(".//b:includable", ns)
includes = root.findall(".//b:include", ns)
section_ids = [node.get("id") for node in sections]
widget_ids = [node.get("id") for node in widgets]
expected_sections = {"topbar", "header", "nav", "home", "learning", "academy", "main", "sidebar", "tools", "reading", "postfooter", "contact", "footabout", "footlinks", "footcat", "footcontact", "attribution", "monetization"}
check("18 Layout sections", len(sections) == 18, len(sections))
check("Layout section IDs unique", len(section_ids) == len(set(section_ids)))
check("Expected 18 logical Layout groups", set(section_ids) == expected_sections, sorted(set(section_ids) ^ expected_sections))
check("25 widgets", len(widgets) == 25, len(widgets))
check("Widget IDs unique", len(widget_ids) == len(set(widget_ids)))
check("Section and widget definition IDs disjoint", not (set(section_ids) & set(widget_ids)))
check("HTML widget numeric IDs HTML1–HTML17", {x for x in widget_ids if x and x.startswith("HTML")} == {f"HTML{i}" for i in range(1, 18)})
check("Native/supported widget types only", all(node.get("type") in {"HTML", "Header", "Blog", "Label", "PopularPosts", "FeaturedPost", "Attribution"} for node in widgets))
check("One main includable per widget", all(len(node.findall("b:includable[@id='main']", ns)) == 1 for node in widgets))
check("Widget locked flags valid", all(node.get("locked") in {"true", "false"} for node in widgets))
check("Widget visible flags valid", all(node.get("visible") in {"true", "false"} for node in widgets))
check("Section add-element flags valid", all(node.get("showaddelement") in {"true", "false"} for node in sections))
check("Section maxwidgets positive when declared", all(node.get("maxwidgets") is None or (node.get("maxwidgets").isdigit() and int(node.get("maxwidgets")) > 0) for node in sections))
check("Layout preview skin present", root.find(".//b:template-skin", ns) is not None)
check("Optional monetization group present", "monetization" in section_ids)
check("Blog widget locked", (root.find(".//b:widget[@id='Blog1']", ns) is not None and root.find(".//b:widget[@id='Blog1']", ns).get("locked") == "true"))

# Includable identities are scoped per widget; rendered HTML IDs are audited separately below.
for widget in widgets:
    ids = [node.get("id") for node in widget.findall("b:includable", ns)]
    check(f"Includable IDs unique in {widget.get('id')}", len(ids) == len(set(ids)))
local_includable_names = {node.get("id") for node in includables}
native_includes = {"all-head-content", "noContentPlaceholder", "postPagination", "feedLinks", "postMetadataJSON", "commentPicker", "super.openGraphMetaData"}
include_names = {node.get("name") for node in includes}
check("All include calls resolve locally or to declared native includes", include_names <= local_includable_names | native_includes, sorted(include_names - local_includable_names - native_includes))
check("Native commentPicker wired with post context", any(node.get("name") == "commentPicker" and node.get("data") == "post" for node in includes))
check("Native post metadata only on posts", "cond='data:view.isPost' data='post' name='postMetadataJSON'" in source)
check("Native post body preserved", "<data:post.body/>" in source)
check("Native post URLs preserved", "data:post.url" in source)
check("Native labels preserved", "data:post.labels" in source and "data:label.url" in source)
check("Native posts loop present", "values='data:posts'" in source)
check("Pagination limited to multiple-item views", "cond='data:view.isMultipleItems'" in source and "name='postPagination'" in source)
check("Native feed links present", "name='feedLinks'" in source)
check("Label/search/archive statuses present", all(token in source for token in ["data:view.isLabelSearch", "data:view.isSearch", "data:view.isArchive"]))
check("Open Graph override calls native super", "name='super.openGraphMetaData'" in source)
check("No intentional hreflang for interface-only switch", "hreflang" not in source.lower())

# Skin declaration syntax and supported variable types.
declarations = re.findall(r"<(?:Group|Variable)\b[^>]*>", source)
check("Skin declarations present", len(declarations) >= 17, len(declarations))
check("Skin declarations use double quotes", all("='" not in tag for tag in declarations))
variable_tags = re.findall(r"<Variable\b[^>]*/>", source)
variable_names = []
variable_types = []
for tag in variable_tags:
    name = re.search(r'\bname="([^"]+)"', tag)
    kind = re.search(r'\btype="([^"]+)"', tag)
    variable_names.append(name.group(1) if name else "")
    variable_types.append(kind.group(1) if kind else "")
check("13 Theme Designer variables", len(variable_tags) == 13, len(variable_tags))
check("Theme variable names unique and nonempty", all(variable_names) and len(variable_names) == len(set(variable_names)))
check("Theme variable types supported", set(variable_types) <= {"color", "string", "length"}, sorted(set(variable_types)))

# Parse actual widget HTML plus non-Blogger XML nodes into one rendered-ID namespace.
class Inspector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.references = []
        self.labels = set()
        self.controls = []
        self.links = []
        self.images = []
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        process_html_tag(tag, values, self)

rendered_ids = []
references = []
label_targets = set()
controls = []
links = []
images = []
buttons = []

def process_html_tag(tag, attrs, inspector=None):
    tag = local(tag)
    identifier = attrs.get("id")
    if identifier:
        rendered_ids.append(identifier)
    for attribute in ["aria-controls", "aria-labelledby", "aria-describedby"]:
        for target in attrs.get(attribute, "").split():
            references.append((attribute, target))
    href = attrs.get("href", "")
    if href.startswith("/#"):
        references.append(("href", href[2:]))
    elif href.startswith("#") and len(href) > 1:
        references.append(("href", href[1:]))
    if tag == "label" and attrs.get("for"):
        label_targets.add(attrs["for"])
    if tag in {"input", "select", "textarea"} and attrs.get("type") != "hidden":
        controls.append((tag, attrs))
    if tag == "a":
        links.append(attrs)
    if tag == "img":
        normalized = dict(attrs)
        for key in list(normalized):
            if local(key) != key:
                normalized[local(key)] = normalized.pop(key)
        images.append(normalized)
    if inspector:
        if identifier:
            inspector.ids.append(identifier)
        if tag == "a":
            inspector.links.append(attrs)
        if tag == "img":
            inspector.images.append(attrs)

widget_bodies = []
for widget in widgets:
    setting = widget.find("b:widget-settings/b:widget-setting[@name='content']", ns)
    if setting is not None and setting.text:
        widget_bodies.append((widget.get("id"), setting.text))
        parser = Inspector()
        parser.feed(setting.text)
        # Inspector already delegates to the shared collections.
for element in root.iter():
    if element.tag.startswith("{" + B + "}"):
        continue
    attrs = dict(element.attrib)
    tag = local(element.tag)
    process_html_tag(tag, attrs)
    if tag == "button":
        buttons.append((attrs, "".join(element.itertext())))

check("Static content HTML IDs unique", len(rendered_ids) == len(set(rendered_ids)), sorted({x for x in rendered_ids if rendered_ids.count(x) > 1}))
# Blogger renders b:section and b:widget IDs on native wrappers, as confirmed by
# reference/infophone-rendered-source.html. Audit those IDs in the same namespace.
native_wrapper_ids = section_ids + widget_ids
wrapper_overlap = sorted(set(rendered_ids) & set(native_wrapper_ids))
check("Content IDs do not collide with native section/widget wrappers", not wrapper_overlap, wrapper_overlap)
potential_rendered_ids = rendered_ids + native_wrapper_ids
check("Potential rendered IDs unique including native wrappers", len(potential_rendered_ids) == len(set(potential_rendered_ids)), sorted({x for x in potential_rendered_ids if potential_rendered_ids.count(x) > 1}))
check("Potential rendered ID count substantial", len(potential_rendered_ids) >= 130, len(potential_rendered_ids))
missing_references = sorted({target for _, target in references if target not in set(potential_rendered_ids)})
check("Fragment and ARIA references resolve against content and native wrappers", not missing_references, missing_references)
missing_labels = []
for tag, attrs in controls:
    identifier = attrs.get("id", "")
    if not identifier or (identifier not in label_targets and not attrs.get("aria-label") and not attrs.get("aria-labelledby")):
        missing_labels.append((tag, identifier))
check("Every static form control has a label", not missing_labels, missing_labels)

# Button names in CDATA need text capture; actual XML buttons were collected above.
for widget_id, body in widget_bodies:
    for match in re.finditer(r"<button\b([^>]*)>([\s\S]*?)</button>", body, re.I):
        attrs = dict(re.findall(r"([:\w-]+)='([^']*)'", match.group(1)))
        text = re.sub(r"<[^>]+>", " ", match.group(2))
        buttons.append((attrs, text))
unnamed_buttons = []
for attrs, text in buttons:
    if not (attrs.get("aria-label") or attrs.get("data-i18n-aria") or attrs.get("data-i18n") or text.strip()):
        unnamed_buttons.append(attrs.get("id", "(no id)"))
check("Every static button has an accessible name", not unnamed_buttons, unnamed_buttons)
check("Blogger native section class does not inherit editorial padding", ".section{padding" not in source and ".section-block{padding:54px 0}" in source)
check("Widget card styling scoped to sidebar", ".sidebar .widget{" in source and not re.search(r"(?m)^\.widget\{", source))
check("No duplicate inner widget cards in candidate markup", "<div class='widget'>" not in source and "<div class='widget cta-card'>" not in source and "widget-inner" in source)
check("Sticky header height synchronised", "function syncNavHeight()" in source and "new ResizeObserver(syncNavHeight)" in source and 'html.style.setProperty("--nav-h"' in source)
check("Tablet navigation breakpoint aligned", "window.innerWidth > 1024" in source and "@media (max-width:1024px)" in source)
check("Async related rendering preserves visible fragment", "function preserveFragmentPosition(callback)" in source and "window.scrollBy({top:delta" in source)
check("No-JS formulas remain visible without active controls", ".calculator.js-only{display:block!important}" in source and ".calculator input,.calculator select,.calculator button" in source)
check("No-JS related loading indicator suppressed", "#related-status,#related-articles-list{display:none!important}" in source)
check("Visible focus styles present", ":focus-visible" in source)
check("Primary targets at least 44px", "min-height:44px" in source and "min-width:44px" in source and ".lang-switch button{min-width:44px;min-height:44px" in source and not re.search(r"\.lang-switch button\{[^}]*min-(?:width|height):(?:[0-3]\d|4[0-3])px", source))
check("Reduced-motion system and manual controls", "@media (prefers-reduced-motion:reduce)" in source and 'data-motion="reduced"' in source)
check("Logical RTL/LTR properties present", all(token in source for token in ["margin-inline", "padding-inline", "inset-inline"]))
check("Dark and high-contrast themes present", ':root[data-theme="dark"]' in source and 'data-contrast="high"' in source)

# Images: dimensions, alternatives and loading strategy.
check("Five native dynamic images", len(images) == 5, len(images))
check("All images have alternatives", all(node.get("alt") or node.get("expr:alt") for node in images))
check("All images reserve dimensions", all(node.get("width") and node.get("height") for node in images))
check("All images declare decoding", all(node.get("decoding") == "async" for node in images))
check("Only single-post image is eager/high priority", sum(node.get("loading") == "eager" for node in images) == 1 and sum(node.get("fetchpriority") == "high" for node in images) == 1)
check("Other images lazy", sum(node.get("loading") == "lazy" for node in images) == 4)

# Real content and link constraints.
allowed_labels = {"FORMATION REPARATION TELEPHONE PORTABLE", "MAINTENANCE GSM"}
used_labels = {unquote(value) for value in re.findall(r"href='/search/label/([^']+)'", source)}
check("Only the two attested labels are hardcoded", used_labels == allowed_labels, sorted(used_labels))
allowed_articles = {
    "/2025/05/maitrisez-le-diagnostic-avance-des.html",
    "/2024/12/blog-post.html",
    "/2024/06/session-ete-2024.html",
    "/2022/08/seances-gratuit-tout-au-long-de-la.html",
}
used_articles = set(re.findall(r"href='(/20\d{2}/[^']+)'", source))
check("Editorial article links limited to reference URLs", used_articles == allowed_articles, sorted(used_articles))
check("No absolute Blogspot article URL hardcoded", not re.search(r"https://formationmaintenancegsm-infophone\.blogspot\.com/20\d{2}/", source))
check("Confirmed telephone retained", "tel:+212702607060" in source)
check("Confirmed WhatsApp retained", "https://wa.me/212702607060" in source)
check("No unconfirmed email link", "mailto:" not in source.lower())
check("No empty or javascript href", not re.search(r"(?:href|expr:href)=['\"](?:\s*['\"]|\s*javascript:)[^'\"]*['\"]", source, re.I))
check("Generic unsupported tools search removed", "/search?q=outil" not in source)
check("Homepage-only mega links include home path", all(token in source for token in ["href='/#learning-paths'", "href='/#knowledge-base'", "href='/#technical-library'"]))
external_blank_errors = []
for attrs in links:
    if attrs.get("target") == "_blank":
        rel = attrs.get("rel", "")
        if "noopener" not in rel or "noreferrer" not in rel:
            external_blank_errors.append(attrs.get("href", attrs.get("expr:href", "(dynamic)")))
check("Every static target-blank link has opener/referrer protection", not external_blank_errors, external_blank_errors)

# The 28-module acceptance inventory. Cross-cutting SEO/security/performance are audited separately.
modules = {
    1: ("Top bar and confirmed contact", ["id='topbar'", "tel:+212702607060"]),
    2: ("Header and brand", ["Header1", "class='site-header'", "INFOPHONE"]),
    3: ("Primary navigation", ["id='primary-nav'", "class='navbar'"]),
    4: ("Mega menu", ["id='mega-menu'", "id='mega-panel'", "<details"]),
    5: ("Hero", ["id='hero-title'", "class='hero'"]),
    6: ("Learning paths", ["id='learning-paths'", "HTML10"]),
    7: ("Training center", ["id='training-center'", "FORMATION%20REPARATION%20TELEPHONE%20PORTABLE"]),
    8: ("GSM knowledge base", ["id='knowledge-base'", "HTML11"]),
    9: ("Technical library", ["id='technical-library'", "HTML12"]),
    10: ("Confirmed repair-center directory", ["id='repair-centers'", "center-empty", "HTML13"]),
    11: ("Electronics calculators", ["id='electronics-tools'", "id='ohm-calculator'", "id='power-calculator'", "id='resistance-calculator'", "id='battery-calculator'"]),
    12: ("Smart search", ["id='smart-search-form'", "id='smart-search-results'", "getFeed(null,50)"]),
    13: ("Command palette", ["id='command-palette'", "id='command-input'", "Ctrl/K"]),
    14: ("Native blog cards/feed", ["Blog1", "class='post-card hentry'", "values='data:posts'"]),
    15: ("Single posts and pages", ["class='post-single hentry'", "<data:post.body/>"]),
    16: ("Search, labels and archives", ["action='/search'", "Label1", "data:view.isArchive"]),
    17: ("Pagination and empty/error states", ["postPagination", "noContentPlaceholder", "search_empty", "related_empty"]),
    18: ("Automatic TOC", ["function buildTOC()", "className = \"toc\""]),
    19: ("Reading progress", ["id='reading-progress'", "id='reading-progress-bar'", "aria-valuenow"]),
    20: ("Local bookmarks and history", ["id='bookmarks-list'", "id='history-list'", "ip_bookmarks_v1", "ip_history_v1"]),
    21: ("Related articles", ["id='related-articles'", "function relatedScore", "getFeed(currentLabels[0]"]),
    22: ("Sharing and clipboard", ["data-share='facebook'", "data-share='whatsapp'", "data-share='copy'"]),
    23: ("Native comments", ["name='commentPicker'", "data='post'"]),
    24: ("Native sidebar and footer widgets", ["id='sidebar'", "PopularPosts1", "FeaturedPost1", "class='site-footer'"]),
    25: ("Accessibility controls", ["id='accessibility-panel'", "id='contrast-toggle'", "id='motion-toggle'"]),
    26: ("Contact and FAQ", ["id='contact-faq'", "id='contact-form'", "faq_title"]),
    27: ("FR/AR/EN, themes and direction", ["class='lang-switch'", "var I18N", "var EXTRA", ":root[data-theme=\"dark\"]", "[dir=\"rtl\"]"]),
    28: ("Professional Layout Manager", ["<b:template-skin>", "id='monetization'", "class='learning-section'", "class='contact-section-layout'"]),
}
for number, (name, markers) in modules.items():
    missing = [marker for marker in markers if marker not in source]
    check(f"Module {number:02d}: {name}", not missing, missing)

# JavaScript syntax, dictionary integrity and hook coverage.
scripts = re.findall(r"<script[^>]*><!\[CDATA\[(.*?)\]\]></script>", source, re.S)
check("Three inline CDATA scripts", len(scripts) == 3, len(scripts))
with tempfile.TemporaryDirectory(prefix="infophone-static-") as directory:
    for index, script in enumerate(scripts, 1):
        path = Path(directory) / f"script-{index}.js"
        path.write_text(script, encoding="utf-8")
        result = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
        check(f"Node syntax script {index}", result.returncode == 0, result.stderr.strip())

old_literal = scripts[1].split("var I18N = ", 1)[1].split("\n\n      function applyLang", 1)[0].strip().rstrip(";")
extra_literal = scripts[2].split("var EXTRA = ", 1)[1].split("\n\n      var storageFailed", 1)[0].strip().rstrip(";")
node_program = r'''
const vm = require('vm');
let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  const data = JSON.parse(input);
  function parse(literal) { const context = {}; vm.createContext(context); vm.runInContext('result = ' + literal, context); return context.result; }
  function info(object) { return Object.fromEntries(Object.entries(object).map(([lang, dictionary]) => [lang, {keys:Object.keys(dictionary).sort(), empty:Object.entries(dictionary).filter(([,value]) => typeof value !== 'string' || !value.trim()).map(([key]) => key)}])); }
  console.log(JSON.stringify({old:info(parse(data.old)), extra:info(parse(data.extra))}));
});'''
result = subprocess.run(["node", "-e", node_program], input=json.dumps({"old": old_literal, "extra": extra_literal}), capture_output=True, text=True)
check("Dictionary evaluation succeeds", result.returncode == 0, result.stderr.strip())
if result.returncode == 0:
    dictionaries = json.loads(result.stdout)
    for family, expected_count in [("old", 71)]:
        for lang in ["fr", "ar", "en"]:
            check(f"{family} {lang} dictionary count", len(dictionaries[family][lang]["keys"]) == expected_count, len(dictionaries[family][lang]["keys"]))
            check(f"{family} {lang} dictionary nonempty", not dictionaries[family][lang]["empty"], dictionaries[family][lang]["empty"])
    old_key_sets = [set(dictionaries["old"][lang]["keys"]) for lang in ["fr", "ar", "en"]]
    extra_key_sets = [set(dictionaries["extra"][lang]["keys"]) for lang in ["fr", "ar", "en"]]
    check("Original dictionary key sets match", old_key_sets[0] == old_key_sets[1] == old_key_sets[2])
    check("Extended dictionary key sets match", extra_key_sets[0] == extra_key_sets[1] == extra_key_sets[2])
    check("Extended dictionary comprehensive", len(extra_key_sets[0]) >= 160, len(extra_key_sets[0]))
    for lang in ["fr", "ar", "en"]:
        check(f"Extended {lang} values nonempty", not dictionaries["extra"][lang]["empty"], dictionaries["extra"][lang]["empty"])
    hooks = set(re.findall(r"data-i18n(?:-aria|-placeholder)?='([^']+)'", source))
    covered = old_key_sets[0] | extra_key_sets[0]
    check("Every static i18n hook has FR/AR/EN dictionaries", hooks <= covered, sorted(hooks - covered))
    application = scripts[2].split("var storageFailed = false;", 1)[1]
    unused = sorted(key for key in extra_key_sets[0] if key not in hooks and key not in application)
    check("No unused extended translation keys", not unused, unused)

# DOM, network, storage and runtime dependency security checks.
check("No unsafe HTML injection APIs", not re.search(r"innerHTML|outerHTML|document\.write|dangerouslySetInnerHTML", source))
check("No eval or Function constructor", not re.search(r"\beval\s*\(|new\s+Function\b", source))
check("No external script src", not re.search(r"<script\b[^>]*\bsrc\s*=", source, re.I))
check("Single fetch implementation", source.count("window.fetch(") == 1, source.count("window.fetch("))
check("Feed is same-origin with credentials", "new URL(\"/feeds/posts/default\"" in source and "location.origin" in source and 'credentials:"same-origin"' in source)
check("No hardcoded cross-origin fetch", not re.search(r"fetch\([\"']https?://", source))
check("No window.open", "window.open" not in source)
check("Dynamic DOM uses text creation", "createElement" in source and "textContent" in source)
allowed_storage = {"ip_theme", "ip_lang", "ip_bookmarks_v1", "ip_history_v1", "ip_a11y_v1"}
storage_keys = set(re.findall(r"(?:getItem|setItem)\([\"']([^\"']+)[\"']\)", source))
storage_keys |= set(re.findall(r"(?:readRecords|writeRecords)\([\"']([^\"']+)[\"']", source))
check("LocalStorage keys whitelisted", storage_keys <= allowed_storage, sorted(storage_keys - allowed_storage))
check("All expected local preference/store keys present", allowed_storage <= storage_keys, sorted(allowed_storage - storage_keys))
check("No private-key or common token shapes", not re.search(r"BEGIN [A-Z ]*PRIVATE KEY|sk-[A-Za-z0-9_-]{20,}|AIza[A-Za-z0-9_-]{20,}", source))
check("No forbidden runtime service domains", not re.search(r"firebaseio|googlesyndication|doubleclick|cdn\.jsdelivr|unpkg\.com|apps\.googleusercontent", source, re.I))
check("Monetization slot empty and no ad network connected", "id='HTML17'" in source and "data:content and data:content != &quot;&quot;" in source and not re.search(r"adsense|doubleclick|googlesyndication", source, re.I))
check("Contact explicitly says nothing has been sent", "Rien n’a été envoyé" in source and "Nothing has been sent" in source and "لم تُرسل بعد" in source)
check("Contact privacy distinguishes form data from local preferences", "Ce formulaire ne stocke pas votre message" in source and "This form does not store your message" in source and "Rien n’est enregistré par ce thème" not in source and "This theme stores nothing" not in source)
check("Contact message is URL-encoded", 'url.searchParams.set("text",value)' in source)
check("Feed HTML converted to text without HTML parser injection", "function htmlToText" in source and ".replace(/<[^>]*>/g" in source)
check("URL allowlist blocks off-origin and credentials", "url.username" in source and "url.password" in source and "url.origin === location.origin" in source)
check("Local records type-checked", 'typeof record.url !== "string"' in source and 'typeof record.title !== "string"' in source)
check("Feed parsing bounded", "limit * 4" in source and "max-results" in source)
check("Feed text extracted once per entry", source.count("htmlToText(rawText)") == 1 and "plainText.slice(0,50000)" in source)

# Performance evidence is static only; no Web Vitals claim.
check("No transition-all shorthand", not re.search(r"transition\s*:\s*(?:all\b|\.?\d)", source))
check("No permanent will-change", "will-change" not in source)
check("Progress uses requestAnimationFrame and passive listeners", "requestAnimationFrame" in source and '{passive:true}' in source)
check("Related feed lazy intersection", "IntersectionObserver" in source and 'rootMargin:"300px 0px"' in source)
check("Feed cache and bounded results", "feedCache" in source and "Math.min(50" in source and ".slice(0,8)" in source)
check("Fonts use display swap", "display=swap" in source)
check("Unused Inter 800 weight removed", "Inter:wght@400;600;700;800" not in source)
check("Static color-mix fallbacks retained", "--primary-600:#08334d" in source and "--accent-strong:#005e71" in source)
check("Responsive breakpoints present", all(token in source for token in ["@media (max-width:1024px)", "@media (max-width:760px)", "@media (max-width:480px)", "@media (max-width:360px)"]))
check("Fluid grids and viewport meta present", "minmax(0,1fr)" in source and "width=device-width" in source)
script_gzip = sum(len(gzip.compress(script.encode("utf-8"), compresslevel=9)) for script in scripts)
skin = root.find(".//b:skin", ns).text or ""
css_gzip = len(gzip.compress(skin.encode("utf-8"), compresslevel=9))
check("Indicative landing JS gzip budget <150KB", script_gzip < 150 * 1024, script_gzip)
check("Indicative landing CSS gzip budget <30KB", css_gzip < 30 * 1024, css_gzip)

# JSON-LD is parsed after explicit local substitution of Blogger runtime tags.
jsonld_match = re.search(r"<script type='application/ld\+json'>([\s\S]*?)</script>", source)
check("Organization JSON-LD block present", bool(jsonld_match))
if jsonld_match:
    jsonld = jsonld_match.group(1)
    jsonld = re.sub(r"<data:blog\.homepageUrl\.canonical\.jsonEscaped/>", "https://formationmaintenancegsm-infophone.blogspot.com/", jsonld)
    jsonld = re.sub(r"<data:blog\.title\.jsonEscaped/>", "INFOPHONE", jsonld)
    jsonld = re.sub(r"<data:[^>]+/>", "local-fixture", jsonld)
    try:
        data = json.loads(jsonld)
        check("JSON-LD parses after tag substitution", True)
        check("JSON-LD type and stable ID", data.get("@type") == "EducationalOrganization" and str(data.get("@id", "")).endswith("#organization"))
        check("JSON-LD topics limited to attested set", data.get("knowsAbout") == ["Maintenance GSM", "Réparation de smartphones", "Électronique"])
        check("JSON-LD contact details match reference", data.get("telephone") == "+212702607060" and data.get("address", {}).get("addressLocality") == "Agadir")
    except (json.JSONDecodeError, AttributeError) as error:
        check("JSON-LD parses after tag substitution", False, error)

failed = [item for item in checks if not item["pass"]]
inventory = {
    "bytes": len(raw),
    "sha256": hashlib.sha256(raw).hexdigest(),
    "sections": len(sections),
    "widgets": len(widgets),
    "includables": len(includables),
    "includes": len(includes),
    "cdataBlocks": source.count("<![CDATA["),
    "scripts": len(scripts),
    "renderedIds": len(rendered_ids),
    "nativeWrapperIds": len(native_wrapper_ids),
    "potentialRenderedIds": len(potential_rendered_ids),
    "images": len(images),
    "jsGzipBytes": script_gzip,
    "cssGzipBytes": css_gzip,
    "staticChecks": len(checks),
    "failed": len(failed),
}
print("Inventory:", json.dumps(inventory, ensure_ascii=False))
if failed:
    for item in failed:
        print("FAIL:", item["name"], item["detail"])
else:
    print(f"PASS {len(checks)}/{len(checks)} static checks")
if REPORT:
    REPORT.write_text(json.dumps({"inventory": inventory, "checks": checks}, ensure_ascii=False, indent=2), encoding="utf-8")
sys.exit(1 if failed else 0)
