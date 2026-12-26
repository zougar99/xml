#!/usr/bin/env python3
"""Compute WCAG contrast ratios from the candidate's actual CSS variables.

This supplements axe for gradients/pseudo-elements. It is not a complete WCAG
audit and does not measure images, native Blogger iframes or every user theme.
"""
from pathlib import Path
import json
import hashlib
import re
import sys
import xml.etree.ElementTree as ET

WW = Path(__file__).resolve().parents[1]
XML = WW / "infophone-professional-template.xml"
REPORT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
raw = XML.read_bytes()
source = raw.decode("utf-8")
root = ET.fromstring(source)
ns = {"b": "http://www.google.com/2005/gml/b"}
skin = root.find(".//b:skin", ns).text or ""
variables = {}
for tag in re.findall(r"<Variable\b[^>]*>", skin):
    name = re.search(r'\bname="([^"]+)"', tag)
    default = re.search(r'\bdefault="([^"]*)"', tag)
    if name and default:
        variables[name.group(1)] = default.group(1)
skin = re.sub(r"\$\(([^)]+)\)", lambda match: variables.get(match.group(1), ""), skin)


def declarations(selector, all_blocks=False):
    matches = list(re.finditer(re.escape(selector) + r"\s*\{([^}]*)\}", skin))
    if not matches:
        return {}
    selected = matches if all_blocks else matches[:1]
    result = {}
    for match in selected:
        result.update(dict(re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", match.group(1))))
    return result


base = declarations(":root", all_blocks=True)
dark = declarations(':root[data-theme="dark"]')
high = declarations('html[data-contrast="high"]')
dark_high = declarations('html[data-theme="dark"][data-contrast="high"]')
derived_light = declarations(':root:not([data-theme="dark"])')


def resolve(name, values, stack=()):
    if name in stack:
        raise ValueError("Circular CSS variable: " + name)
    value = values[name]
    return re.sub(r"var\(\s*(--[\w-]+)\s*\)", lambda match: resolve(match.group(1), values, stack + (name,)), value)


def rgb(hex_value):
    value = hex_value.lstrip("#")
    if len(value) in (3, 4):
        value = "".join(character * 2 for character in value)
    if len(value) not in (6, 8):
        raise ValueError(hex_value)
    channels = [int(value[index:index + 2], 16) / 255 for index in (0, 2, 4)]
    alpha = int(value[6:8], 16) / 255 if len(value) == 8 else 1.0
    return (*channels, alpha)


def parse_color(value):
    value = value.strip().lower()
    if value.startswith("#"):
        return rgb(value)
    if value == "transparent":
        return (0.0, 0.0, 0.0, 0.0)
    if value == "white":
        return (1.0, 1.0, 1.0, 1.0)
    if value == "black":
        return (0.0, 0.0, 0.0, 1.0)
    match = re.fullmatch(r"rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)", value)
    if match:
        return (float(match.group(1)) / 255, float(match.group(2)) / 255, float(match.group(3)) / 255, float(match.group(4) or 1))
    if value.startswith("color-mix("):
        parts = [part.strip() for part in value[len("color-mix("):-1].split(",")]
        if parts[0] != "in srgb":
            raise ValueError("Unsupported color mix: " + value)
        colors = []
        for part in parts[1:]:
            percentage = None
            match = re.fullmatch(r"(.+?)\s+([\d.]+)%", part)
            if match:
                part, percentage = match.group(1), float(match.group(2)) / 100
            colors.append([parse_color(part), percentage])
        if len(colors) != 2:
            raise ValueError("This audit expects two-color mixes: " + value)
        if colors[0][1] is None and colors[1][1] is None:
            colors[0][1] = colors[1][1] = 0.5
        elif colors[0][1] is None:
            colors[0][1] = 1 - colors[1][1]
        elif colors[1][1] is None:
            colors[1][1] = 1 - colors[0][1]
        total = colors[0][1] + colors[1][1]
        if total <= 0:
            raise ValueError(value)
        weights = [colors[0][1] / total, colors[1][1] / total]
        alphas = [colors[i][0][3] * weights[i] for i in range(2)]
        alpha = sum(alphas)
        if alpha == 0:
            return (0.0, 0.0, 0.0, 0.0)
        channels = [sum(colors[i][0][channel] * alphas[i] for i in range(2)) / alpha for channel in range(3)]
        return (*channels, alpha)
    raise ValueError("Unsupported color: " + value)


def over(foreground, background):
    alpha = foreground[3] + background[3] * (1 - foreground[3])
    if alpha == 0:
        return (0.0, 0.0, 0.0, 0.0)
    channels = [(foreground[channel] * foreground[3] + background[channel] * background[3] * (1 - foreground[3])) / alpha for channel in range(3)]
    return (*channels, alpha)


def opaque(color, alpha):
    return (color[0], color[1], color[2], alpha)


def luminance(color):
    channels = [channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4 for channel in color[:3]]
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]


def contrast(foreground, background):
    foreground = over(foreground, background)
    first, second = luminance(foreground), luminance(background)
    return (max(first, second) + 0.05) / (min(first, second) + 0.05)


def hex_color(color):
    return "#" + "".join(f"{round(max(0, min(1, channel)) * 255):02x}" for channel in color[:3]) + (f"{round(color[3] * 255):02x}" if color[3] < 1 else "")


checks = []


def pair(theme, label, foreground, background, threshold):
    ratio = contrast(foreground, background)
    checks.append({
        "theme": theme,
        "pair": label,
        "foreground": hex_color(foreground),
        "background": hex_color(background),
        "ratio": round(ratio, 3),
        "required": threshold,
        "pass": ratio + 0.0001 >= threshold,
    })


themes = {}
for name, is_dark, is_high in [("light", False, False), ("dark", True, False), ("high-light", False, True), ("high-dark", True, True)]:
    values = dict(base)
    if not is_dark:
        values.update(derived_light)
    if is_dark:
        values.update(dark)
    if is_high:
        values.update(high)
    if is_dark and is_high:
        values.update(dark_high)
    parsed = {}
    for key in values:
        if not key.startswith("--"):
            continue
        try:
            parsed[key] = parse_color(resolve(key, values))
        except ValueError:
            # Dimensions, shadows, timing functions and font stacks are not colors.
            # Any color required below must still parse or the audit fails loudly.
            continue
    themes[name] = parsed

for theme, colors in themes.items():
    def color(name):
        return colors["--" + name]
    backgrounds = {name: color(name) for name in ["bg", "surface", "surface-2", "surface-3"]}
    grid_background = over(color("bg-grid"), color("bg"))
    for background_name, background in backgrounds.items():
        for foreground_name in ["text", "text-soft", "muted", "accent-strong", "danger"]:
            pair(theme, f"{foreground_name} on {background_name}", color(foreground_name), background, 4.5)
        for foreground_name in ["accent-2", "accent", "control-border"]:
            pair(theme, f"{foreground_name} graphic/control on {background_name}", color(foreground_name), background, 3.0)
    for foreground_name in ["text", "text-soft", "muted", "accent-strong"]:
        pair(theme, f"{foreground_name} on body grid", color(foreground_name), grid_background, 4.5)
    pair(theme, "active language text", color("on-accent"), color("accent"), 4.5)
    for endpoint in ["button-from", "button-to"]:
        pair(theme, f"button text on {endpoint}", color("on-button"), color(endpoint), 4.5)
    for endpoint in ["brand-from", "brand-to"]:
        pair(theme, f"white brand graphic on {endpoint}", parse_color("#ffffff"), color(endpoint), 3.0)
        pair(theme, f"cyan brand graphic on {endpoint}", parse_color("#9becff"), color(endpoint), 3.0)
    for foreground in ["#dbe7f2", "#bfe3f1", "#ffffff"]:
        pair(theme, f"topbar {foreground} on primary", parse_color(foreground), color("primary"), 4.5)
    pair(theme, "topbar focus on primary", parse_color("#9becff"), color("primary"), 3.0)
    hover_background = over(opaque(parse_color("#ffffff"), 0.16), color("primary"))
    pair(theme, "topbar button text on hover", parse_color("#ffffff"), hover_background, 4.5)
    pair(theme, "topbar focus on hover", parse_color("#9becff"), hover_background, 3.0)
    for foreground in ["#cfe0ee", "#bcd6e6", "#aac4d6", "#9fb9cc"]:
        pair(theme, f"footer {foreground} on primary", parse_color(foreground), color("primary"), 4.5)
    pair(theme, "footer focus on primary", parse_color("#9becff"), color("primary"), 3.0)
    for background_name in ["surface", "surface-2", "surface-3"]:
        pair(theme, f"success indicator on {background_name}", color("ok"), backgrounds[background_name], 3.0)
    for background_name in ["surface", "surface-2"]:
        pair(theme, f"warning indicator on {background_name}", color("warn"), backgrounds[background_name], 3.0)
    check_background = over(opaque(color("accent-2"), 0.18), color("surface"))
    pair(theme, "hero check graphic on tinted background", color("accent-2"), check_background, 3.0)
    hero_background = over(opaque(color("accent"), 0.22), grid_background)
    for foreground_name in ["text", "text-soft", "accent-strong"]:
        pair(theme, f"hero {foreground_name} on maximum accent wash", color(foreground_name), hero_background, 4.5)
    pair(theme, "hero large gradient start on accent wash", color("accent-strong"), hero_background, 3.0)
    pair(theme, "hero large gradient end on accent wash", color("accent-2"), hero_background, 3.0)
    header_backgrounds = {
        "grid": over(opaque(color("surface"), 0.96), grid_background),
        "black": over(opaque(color("surface"), 0.96), parse_color("#000000")),
        "white": over(opaque(color("surface"), 0.96), parse_color("#ffffff")),
    }
    for background_name, background in header_backgrounds.items():
        for foreground_name in ["text", "text-soft", "muted", "accent-strong"]:
            pair(theme, f"header {foreground_name} over {background_name}", color(foreground_name), background, 4.5)
    for endpoint in ["primary-700", "primary-600"]:
        endpoint_color = color(endpoint)
        for foreground, label in [("#e7f1f8", "body"), ("#bcd6e6", "secondary"), ("#ffffff", "heading")]:
            pair(theme, f"CTA {label} on {endpoint}", parse_color(foreground), endpoint_color, 4.5)
        pair(theme, f"CTA focus on {endpoint}", parse_color("#9becff"), endpoint_color, 3.0)
        optional_field = over(opaque(parse_color("#ffffff"), 0.08), endpoint_color)
        pair(theme, f"optional dark-field text on {endpoint}", parse_color("#ffffff"), optional_field, 4.5)
        pair(theme, f"optional dark-field placeholder on {endpoint}", parse_color("#cfe0ee"), optional_field, 4.5)
        pair(theme, f"optional dark-field border on {endpoint}", parse_color("#a9c4d6"), optional_field, 3.0)
    pair(theme, "CTA button text on white", color("primary-700"), parse_color("#ffffff"), 4.5)
    pair(theme, "accent pill text on tinted surface", color("accent-strong"), over(opaque(color("accent"), 0.16), color("surface-2")), 4.5)
    social_background = over(opaque(parse_color("#ffffff"), 0.08), color("primary"))
    pair(theme, "footer social icon on tinted background", parse_color("#ffffff"), social_background, 3.0)
    pair(theme, "footer social hover icon", color("on-accent"), color("accent"), 4.5)
    pair(theme, "skip link text", color("on-accent"), color("accent"), 4.5)
    pair(theme, "command selected hint", color("muted"), color("surface-2"), 4.5)
    pair(theme, "command selected text", color("text"), color("surface-2"), 4.5)
    pair(theme, "contact placeholder", color("muted"), color("surface"), 4.5)

marker_checks = {
    "Dedicated control border variable": "--control-border:var(--muted)" in source,
    "Light topbar/footer/CTA focus selector": ".topbar a:focus-visible,.topbar button:focus-visible,.site-footer a:focus-visible,.site-footer button:focus-visible,.cta-card a:focus-visible" in source,
    "Header opacity at least 96 percent": "var(--surface) 96%,transparent" in source,
    "Placeholder color explicit": "input::placeholder,textarea::placeholder{color:var(--muted);opacity:1}" in source,
    "Inline status links underlined": ".status-box a:not(.btn)" in source and ".empty-state a:not(.btn)" in source,
    "Hero small labels use secondary text color": ".hero-stat .lbl{font-size:.8rem;color:var(--text-soft)}" in source,
}
for name, result in marker_checks.items():
    checks.append({"theme": "all", "pair": name, "pass": result, "required": True})

failed = [check for check in checks if not check["pass"]]
minimum = min((check for check in checks if "ratio" in check), key=lambda check: check["ratio"] / check["required"], default=None)
print(f"Contrast checks: {len(checks)}; failed: {len(failed)}")
if minimum:
    print("Lowest margin:", json.dumps(minimum, ensure_ascii=False))
for check in failed:
    print("FAIL", json.dumps(check, ensure_ascii=False))
if REPORT:
    REPORT.write_text(json.dumps({"candidate": {"path": str(XML), "bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest()}, "checks": checks, "failed": len(failed)}, ensure_ascii=False, indent=2), encoding="utf-8")
if failed:
    sys.exit(1)
print(f"PASS {len(checks)}/{len(checks)} computed contrast and marker checks")
