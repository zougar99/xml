#!/usr/bin/env python3
"""Build a local component/page fixture from the actual XML widget bodies.

The fixture reproduces Blogger section/widget wrappers observed in the local
rendered reference. Native post, label, popular-post and featured-post data are
explicit representatives, not a Blogger render. commentPicker is not simulated.
"""
from pathlib import Path
import os
import sys
import xml.etree.ElementTree as ET

WW = Path(__file__).resolve().parents[1]
XML = WW / "infophone-professional-template.xml"
OUTPUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(os.tmpdir) / "infophone-full-fixture.html"
BASE = "https://formationmaintenancegsm-infophone.blogspot.com/"
CURRENT = BASE + "2025/05/maitrisez-le-diagnostic-avance-des.html"
ARABIC = BASE + "2024/12/blog-post.html"
SUMMER = BASE + "2024/06/session-ete-2024.html"
LABEL_FORMATION = "/search/label/FORMATION%20REPARATION%20TELEPHONE%20PORTABLE"
LABEL_GSM = "/search/label/MAINTENANCE%20GSM"
IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='675' viewBox='0 0 1200 675'%3E%3Crect width='1200' height='675' fill='%230a2540'/%3E%3Cpath d='M0 675L675 0h525L0 675z' fill='%2300738a'/%3E%3Ctext x='70' y='350' fill='white' font-size='64' font-family='sans-serif'%3EINFOPHONE fixture%3C/text%3E%3C/svg%3E"

source = XML.read_text(encoding="utf-8")
root = ET.fromstring(source)
ns = {"b": "http://www.google.com/2005/gml/b"}
widgets = {node.get("id"): node for node in root.findall(".//b:widget", ns)}
bodies = {}
for identifier, widget in widgets.items():
    setting = widget.find("b:widget-settings/b:widget-setting[@name='content']", ns)
    if setting is not None and setting.text and setting.text.strip():
        bodies[identifier] = setting.text.strip()


def between(start: str, end: str) -> str:
    assert source.count(start) == 1, start
    tail = source.split(start, 1)[1]
    assert tail.count(end) == 1, end
    return start + tail.split(end, 1)[0]


def widget(identifier: str, body: str, kind: str = "HTML") -> str:
    """Approximate the outer wrapper confirmed in reference/infophone-rendered-source.html."""
    return f'<div class="widget {kind}" data-version="2" id="{identifier}">{body}</div>'


def section(identifier: str, class_name: str, body: str, name: str) -> str:
    return f'<div class="{class_name} section" id="{identifier}" name="{name}">{body}</div>'


def html_widget(identifier: str, wrapper: str = "") -> str:
    body = bodies[identifier]
    if wrapper:
        body = wrapper.format(content=body)
    return widget(identifier, body)


progress = between("    <div class='reading-progress", "    <!-- ===================== TOPBAR")
accessibility = between("    <div class='container accessibility-wrap", "    <main id='main-content'")
command = between("    <dialog class='command-dialog", "    <!-- ===================== SCRIPTS")
noscript_style = "<noscript><style>.nav-list{display:flex!important}.nav-cta,.nav-list:not(.open) + .nav-cta{display:flex!important}.menu-toggle,.lang-switch,#theme-toggle,.to-top,.share-btn[data-share='copy'],.js-only,.command-dialog,.reading-progress{display:none!important}.calculator.js-only{display:block!important}.calculator input,.calculator select,.calculator button,.calculator output,.calculator label,.calculator .calc-row{display:none!important}#related-status,#related-articles-list{display:none!important}</style></noscript>"

skip = '<a class="skip-link" href="#main-content" data-i18n="skip">Aller au contenu</a>'
topbar = section("topbar", "topbar-section", html_widget("HTML1", "<div class='topbar'>{content}</div>"), "Barre supérieure")
brand = f'''<a aria-label="INFOPHONE" class="brand" href="{BASE}" rel="home"><span class="brand-logo" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 2 4 8v16l12 6 12-6V8L16 2Z" stroke="#fff" stroke-width="1.8"/><path d="M16 9v14M10 12.5l12 7M22 12.5l-12 7" stroke="#9becff" stroke-width="1.6"/><circle cx="16" cy="16" r="2.4" fill="#fff"/></svg></span><span class="brand-text"><span class="brand-name">INFOPHONE</span><span class="brand-tag" data-i18n="brand_tag">ACADÉMIE GSM · AGADIR</span></span></a>'''
header_widget = section("header", "header-section", widget("Header1", brand, "Header"), "En-tête / Logo")
header_actions = '''<div class="header-actions"><div class="lang-switch" data-i18n-aria="language_label" role="group" aria-label="Langue"><button type="button" data-lang="fr" class="active" aria-label="Français" aria-pressed="true">FR</button><button type="button" data-lang="ar" aria-label="العربية" aria-pressed="false">AR</button><button type="button" data-lang="en" aria-label="English" aria-pressed="false">EN</button></div><button class="icon-btn" data-i18n-aria="theme_toggle" id="theme-toggle" type="button" aria-label="Changer de thème" aria-pressed="false"><span aria-hidden="true" id="theme-ico">🌙</span></button><button aria-controls="primary-nav" aria-expanded="false" class="icon-btn menu-toggle" data-i18n-aria="menu_toggle" id="menu-toggle" type="button" aria-label="Ouvrir le menu"><span aria-hidden="true" id="menu-ico">☰</span></button></div>'''
nav = section("nav", "nav-section", html_widget("HTML2", "<nav class='navbar' data-i18n-aria='primary_nav' aria-label='Navigation principale'>{content}</nav>"), "Menu de navigation")
header = f'<header class="site-header"><div class="container header-inner">{header_widget}{header_actions}</div>{nav}</header>'

home = section("home", "home-section", html_widget("HTML3") + html_widget("HTML4"), "Accueil (Hero + Pôles)")
learning = section("learning", "learning-section", html_widget("HTML10"), "Parcours de lecture")
academy = section("academy", "academy-section", html_widget("HTML11") + html_widget("HTML12") + html_widget("HTML13"), "Académie et annuaire")

article = f'''<article class="post-single hentry" data-post-id="post-current" data-post-url="{CURRENT}" data-post-title="Maîtrisez le Diagnostic Avancé des Pannes de Smartphones"><nav class="breadcrumb" aria-label="Fil d’Ariane"><a href="{BASE}">Accueil</a><span class="sep">/</span><a href="{LABEL_GSM}">MAINTENANCE GSM</a><span class="sep">/</span><span data-auto-dir="true" dir="auto">Maîtrisez le Diagnostic Avancé</span></nav><header class="post-header"><div class="post-labels"><a class="lbl" href="{LABEL_GSM}">MAINTENANCE GSM</a></div><h1 class="post-title entry-title" data-auto-dir="true" dir="auto">Maîtrisez le Diagnostic Avancé des Pannes de Smartphones</h1><div class="post-meta-single"><span>13 mai 2025</span><span>INFOPHONE</span></div></header><div class="post-reader-actions js-only"><button class="btn btn-ghost" type="button" data-bookmark-toggle aria-pressed="false"><span aria-hidden="true" data-bookmark-icon>☆</span><span data-i18n="bookmark_add" data-bookmark-label>Ajouter aux favoris</span></button><a class="btn btn-ghost" href="#reading-library">Bibliothèque</a></div><div class="post-hero"><img src="{IMAGE}" alt="Maîtrisez le Diagnostic Avancé" width="1200" height="675" decoding="async" fetchpriority="high" loading="eager"></div><div class="post-body entry-content" id="post-body-42" data-auto-dir="true" dir="auto"><h2>Diagnostic initial</h2><p>Contenu français de fixture.</p><h2>Mesures et Analyse: avancées</h2><p>Mesures de fixture.</p><h3>Conclusion</h3><p>Conclusion de fixture.</p></div><div class="post-tags"><span class="tag-lbl">Étiquettes :</span><a class="lbl" href="{LABEL_GSM}">MAINTENANCE GSM</a></div><div class="post-share" role="group" aria-label="Partager"><span class="share-lbl">Partager :</span><a class="share-btn" data-share="facebook" href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer nofollow" aria-label="Facebook">f</a><a class="share-btn" data-share="twitter" href="https://x.com/" target="_blank" rel="noopener noreferrer nofollow" aria-label="X">𝕏</a><a class="share-btn" data-share="whatsapp" href="https://wa.me/?text=fixture" target="_blank" rel="noopener noreferrer nofollow" aria-label="WhatsApp">➤</a><button class="share-btn" data-share="copy" data-url="{CURRENT}" type="button" aria-label="Copier">⧉</button><span class="sr-only" id="share-feedback" role="status" aria-live="polite"></span></div><div class="author-box"><span class="av" aria-hidden="true">IP</span><div><div class="a-name">INFOPHONE</div><div class="a-role">INFOPHONE · Agadir</div></div></div><!-- commentPicker intentionally not simulated --></article><section class="related-semantic" id="related-articles" aria-labelledby="related-title" data-current-id="post-current"><h2 id="related-title" data-i18n="related_title">Articles liés</h2><p class="field-hint" data-i18n="related_sub">Suggestions calculées dans le flux public Blogger.</p><div class="current-label-data" hidden aria-hidden="true"><span data-label="MAINTENANCE GSM"></span></div><p class="status-box" id="related-status" role="status" aria-live="polite" data-i18n="related_loading">Recherche…</p><div class="related-grid" id="related-articles-list"></div></section>'''
blog = section("main", "content-section", widget("Blog1", f'<div class="post-feed post-feed-single">{article}</div>', "Blog"), "Contenu principal")

label1 = '''<div class="widget-inner"><h2 class="widget-title">Catégories</h2><div class="list-label-widget-content"><ul class="label-list"><li><a href="/search/label/FORMATION%20REPARATION%20TELEPHONE%20PORTABLE"><span class="label-name">FORMATION REPARATION TELEPHONE PORTABLE</span><span class="label-count">3</span></a></li><li><a href="/search/label/MAINTENANCE%20GSM"><span class="label-name">MAINTENANCE GSM</span><span class="label-count">2</span></a></li></ul></div></div>'''
popular1 = f'''<div class="widget-inner"><h2 class="widget-title">Articles populaires</h2><ul class="pop-list"><li><img class="pop-thumb" src="{IMAGE}" alt="Publication arabe" width="64" height="48" decoding="async" loading="lazy"><div><a class="pop-title" data-auto-dir="true" dir="auto" href="{ARABIC}">دورات تكوينية في صيانة و اصلاح الهواتف النقالة باكادير</a><div class="pop-meta">21 décembre 2024</div></div></li><li><img class="pop-thumb" src="{IMAGE}" alt="Session été 2024" width="64" height="48" decoding="async" loading="lazy"><div><a class="pop-title" href="{SUMMER}">SESSION ETE 2024</a><div class="pop-meta">19 juin 2024</div></div></li></ul></div>'''
featured = f'''<div class="widget-inner"><h2 class="widget-title">Article en vedette</h2><article class="featured-post"><a class="featured-image" href="{ARABIC}"><img src="{IMAGE}" alt="Publication arabe" width="1200" height="675" decoding="async" loading="lazy"></a><a class="featured-link" href="{ARABIC}"><span class="featured-title" data-auto-dir="true" dir="auto">دورات تكوينية في صيانة و اصلاح الهواتف النقالة باكادير</span></a></article></div>'''
sidebar_body = html_widget("HTML5") + widget("Label1", label1, "Label") + widget("PopularPosts1", popular1, "PopularPosts") + widget("FeaturedPost1", featured, "FeaturedPost") + html_widget("HTML6")
sidebar = f'<aside class="sidebar">{section("sidebar", "sidebar-section", sidebar_body, "Barre latérale")}</aside>'
site_layout = f'<div class="container site-layout">{blog}{sidebar}</div>'

tools = section("tools", "tools-section", html_widget("HTML14"), "Outils et calculateurs")
reading = section("reading", "reading-section", html_widget("HTML15"), "Favoris et historique local")
popular2 = f'''<h2 class="widget-title">Articles populaires</h2><div class="related-grid"><article class="post-card"><a class="post-thumb" href="{ARABIC}"><img src="{IMAGE}" alt="Publication arabe" width="1200" height="675" decoding="async" loading="lazy"></a><div class="post-card-body"><h2 class="post-title" data-auto-dir="true" dir="auto"><a href="{ARABIC}">دورات تكوينية في صيانة و اصلاح الهواتف النقالة باكادير</a></h2></div></article><article class="post-card"><a class="post-thumb" href="{SUMMER}"><img src="{IMAGE}" alt="Session été 2024" width="1200" height="675" decoding="async" loading="lazy"></a><div class="post-card-body"><h2 class="post-title"><a href="{SUMMER}">SESSION ETE 2024</a></h2></div></article></div>'''
postfooter = f'<div class="container">{section("postfooter", "postfooter-section", widget("PopularPosts2", popular2, "PopularPosts"), "Articles populaires")}</div>'
contact = section("contact", "contact-section-layout", html_widget("HTML16"), "Contact et FAQ")
main = f'<main id="main-content" tabindex="-1">{home}{learning}{academy}{site_layout}{tools}{reading}{postfooter}{contact}</main>'

label2 = f'''<div><h4 data-i18n="f_cat">Catégories</h4><div class="footer-label-list"><a href="{LABEL_FORMATION}">FORMATION REPARATION TELEPHONE PORTABLE (3)</a><a href="{LABEL_GSM}">MAINTENANCE GSM (2)</a></div></div>'''
footer_grid = (
    section("footabout", "footer-about-section", html_widget("HTML7"), "À propos")
    + section("footlinks", "footer-links-section", html_widget("HTML8"), "Liens utiles")
    + section("footcat", "footer-cat-section", widget("Label2", label2, "Label"), "Catégories")
    + section("footcontact", "footer-contact-section", html_widget("HTML9"), "Contact")
)
footer_bottom = f'''<div class="footer-bottom"><span>© <span id="current-year">2026</span> INFOPHONE — <span data-i18n="f_rights">Tous droits réservés.</span></span><span><span data-i18n="powered_by">Propulsé par</span> <a href="https://www.blogger.com" rel="nofollow">Blogger</a> · INFOPHONE Pro Template</span></div>'''
attribution = section("attribution", "attribution-section", widget("Attribution1", f'<div class="footer-bottom" style="justify-content:center"><span><a href="{BASE}">INFOPHONE</a> · Thème INFOPHONE Pro</span></div>', "Attribution"), "Attribution")
footer = f'<footer class="site-footer"><div class="container"><div class="footer-grid">{footer_grid}</div>{footer_bottom}</div>{attribution}</footer>'
monetization = section("monetization", "monetization-section", widget("HTML17", ""), "Monétisation optionnelle")
to_top = '<button class="to-top" data-i18n-aria="back_to_top" id="to-top" type="button" aria-label="Retour en haut">↑</button>'

html = (
    '<!doctype html><html lang="fr" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>INFOPHONE — fixture locale</title><meta name="theme-color" content="#0a2540">'
    + noscript_style
    + '</head>'
    + f'<body data-blog-url="{BASE}">'
    + skip + progress + topbar + header + accessibility + main + footer + monetization + to_top + command
    + '</body></html>'
)
OUTPUT.write_text(html, encoding="utf-8")
print(f"Fixture: {OUTPUT} ({len(html.encode('utf-8'))} bytes, {len(bodies)} actual HTML widget bodies, 25 native-style wrappers)")
print("NOT a Blogger render; native data are representatives and commentPicker is not simulated.")
