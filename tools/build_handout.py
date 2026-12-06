#!/usr/bin/env python3
"""Turn an assignment's handout.md into handout.html.

Authoring tool only: the site itself has no build step, and the generated
handout.html is committed next to handout.md. Re-run after editing the .md:

    python3 tools/build_handout.py assignments/01-tone-generator

Handles the small Markdown subset the handouts use: headings, paragraphs,
ordered and unordered lists, tables, block quotes, fenced code, images,
links, **bold** and `code`. Two extras:
  - a line "[Screenshot: description]" becomes a screenshot placeholder box;
  - a paragraph "![alt](src) Caption text" becomes a screenshot with a caption;
  - a paragraph starting "**Check:**" is styled as a check box.
Standard library only (Python 3.8+).
"""
import html
import os
import re
import sys

def inline(text):
    t = html.escape(text, quote=False)
    codes = []
    def keep(m):
        codes.append("<code>%s</code>" % m.group(1))
        return "\x00%d\x00" % (len(codes) - 1)
    t = re.sub(r"`([^`]+)`", keep, t)
    t = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)",
               lambda m: '<img src="%s" alt="%s">' % (m.group(2), m.group(1).replace('"', "&quot;")), t)
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*([^*\n]+)\*(?![\w*])", r"<em>\1</em>", t)
    t = re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], t)
    return t

def slug(text):
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s or "section"

def convert(md):
    lines = md.split("\n")
    out, toc = [], []
    i = 0
    title = "Handout"
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        if line.startswith("```"):
            i += 1
            buf = []
            while i < len(lines) and not lines[i].startswith("```"):
                buf.append(lines[i])
                i += 1
            i += 1
            out.append("<pre><code>%s</code></pre>" % html.escape("\n".join(buf)))
            continue
        m = re.match(r"^(#{1,4})\s+(.*)$", line)
        if m:
            level, text = len(m.group(1)), m.group(2).strip()
            if level == 1:
                title = text
                out.append("<h1>%s</h1>" % inline(text))
            else:
                sid = slug(text)
                if level == 2:
                    toc.append((sid, text))
                out.append('<h%d id="%s">%s</h%d>' % (level, sid, inline(text), level))
            i += 1
            continue
        m = re.match(r"^\[Screenshot:\s*(.*)\]$", line.strip())
        if m:
            out.append('<figure class="shot-placeholder"><span>Screenshot to come</span>'
                       '<figcaption>%s</figcaption></figure>' % inline(m.group(1)))
            i += 1
            continue
        if line.startswith(">"):
            buf = []
            while i < len(lines) and lines[i].startswith(">"):
                buf.append(lines[i].lstrip(">").strip())
                i += 1
            body = inline(" ".join(buf))
            cls = "callout warn" if "safety" in body.lower()[:60] else "callout"
            out.append('<aside class="%s"><p>%s</p></aside>' % (cls, body))
            continue
        if line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            head, body = rows[0], [r for r in rows[1:] if not re.match(r"^:?-+:?$", r[0])]
            h = "".join("<th scope=\"col\">%s</th>" % inline(c) for c in head)
            b = "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % inline(c) for c in r) for r in body)
            out.append('<div class="table-wrap"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (h, b))
            continue
        if re.match(r"^\d+\.\s", line) or re.match(r"^[-*]\s", line):
            ordered = bool(re.match(r"^\d+\.\s", line))
            pat = r"^\d+\.\s+" if ordered else r"^[-*]\s+"
            items = []
            start = int(re.match(r"^(\d+)", line).group(1)) if ordered else 1
            while i < len(lines) and re.match(pat, lines[i]):
                text = re.sub(pat, "", lines[i])
                task = re.match(r"^\[( |x)\]\s+(.*)$", text)
                if task:
                    text = "&#9744; " + inline(task.group(2))
                else:
                    text = inline(text)
                i += 1
                # One level of nested bullets: lines indented by 2+ spaces, starting with "- ".
                sub = []
                while i < len(lines) and re.match(r"^\s{2,}[-*]\s+", lines[i]):
                    sub.append("<li>%s</li>" % inline(re.sub(r"^\s{2,}[-*]\s+", "", lines[i])))
                    i += 1
                if sub:
                    text += "<ul>%s</ul>" % "".join(sub)
                items.append("<li>%s</li>" % text)
            tag = "ol" if ordered else "ul"
            attr = ' start="%d"' % start if ordered and start != 1 else ""
            out.append("<%s%s>%s</%s>" % (tag, attr, "".join(items), tag))
            continue
        buf = []
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#|>|\||```|\d+\.\s|[-*]\s|\[Screenshot:)", lines[i]):
            buf.append(lines[i].strip())
            i += 1
        text = " ".join(buf)
        if text.startswith("**Check:**"):
            out.append('<p class="check">%s</p>' % inline(text))
        elif re.match(r"^!\[[^\]]*\]\([^)]+\)$", text):
            out.append('<figure class="diagram">%s</figure>' % inline(text))
        elif re.match(r"^!\[[^\]]*\]\([^)]+\)\s+\S", text):
            m = re.match(r"^(!\[[^\]]*\]\([^)]+\))\s+(.*)$", text)
            out.append('<figure class="shot">%s<figcaption>%s</figcaption></figure>'
                       % (inline(m.group(1)), inline(m.group(2))))
        else:
            out.append("<p>%s</p>" % inline(text))
    return title, toc, "\n".join(out)

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="Student handout: {title}. Build it in Max, write a spec sheet, vibe-code the web version, compare.">
<!-- Generated from handout.md by tools/build_handout.py. Edit the .md, then re-run the script. -->
<style>
  :root {{
    --bg: #f7f6f2; --panel: #ffffff; --ink: #1d1d1f; --muted: #5a5a62; --line: #d9d6cf;
    --accent: #1f6feb; --warn-bg: #fff4d6; --warn-ink: #5c4300; --check-bg: #e8f5ee; --check-ink: #0f5132;
    --code-bg: #efede7;
  }}
  @media (prefers-color-scheme: dark) {{
    :root:not([data-theme="light"]) {{
      --bg: #141417; --panel: #1e1e23; --ink: #ececf1; --muted: #a8a8b3; --line: #34343c;
      --accent: #8ab8ff; --warn-bg: #3a3014; --warn-ink: #ffe3a1; --check-bg: #12301f; --check-ink: #b6efcd;
      --code-bg: #2a2a31;
    }}
  }}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; background: var(--bg); color: var(--ink); font: 17px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }}
  main {{ max-width: 760px; margin: 0 auto; padding: 24px 16px 64px; }}
  nav.top {{ font-size: .9rem; margin-bottom: 8px; }}
  nav.top a, a {{ color: var(--accent); }}
  h1 {{ font-size: 2rem; line-height: 1.2; margin: 8px 0 12px; }}
  h2 {{ font-size: 1.45rem; margin: 40px 0 12px; padding-top: 12px; border-top: 1px solid var(--line); }}
  h3 {{ font-size: 1.15rem; margin: 28px 0 8px; }}
  li {{ margin: 4px 0; }}
  ol li::marker {{ font-weight: 600; }}
  code {{ font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .9em; background: var(--code-bg); padding: 1px 4px; border-radius: 4px; }}
  pre {{ background: var(--code-bg); padding: 12px; border-radius: 8px; overflow-x: auto; }}
  pre code {{ padding: 0; background: none; }}
  .table-wrap {{ overflow-x: auto; }}
  table {{ border-collapse: collapse; width: 100%; font-size: .95rem; }}
  th, td {{ text-align: left; vertical-align: top; padding: 8px; border-bottom: 1px solid var(--line); }}
  th {{ color: var(--muted); }}
  .callout {{ background: var(--panel); border-left: 4px solid var(--accent); padding: 4px 16px; border-radius: 6px; margin: 16px 0; }}
  .callout.warn {{ background: var(--warn-bg); color: var(--warn-ink); border-color: #d99a00; }}
  .check {{ background: var(--check-bg); color: var(--check-ink); padding: 8px 12px; border-radius: 6px; }}
  figure {{ margin: 16px 0; }}
  figure.diagram img {{ max-width: 100%; height: auto; display: block; }}
  figure.shot img {{ max-width: 100%; height: auto; display: block; border: 1px solid var(--line); border-radius: 6px; }}
  figure.shot figcaption {{ color: var(--muted); font-size: 0.95em; margin-top: 6px; }}
  .shot-placeholder {{ border: 2px dashed var(--line); border-radius: 8px; padding: 20px; text-align: center; color: var(--muted); background: var(--panel); }}
  .shot-placeholder span {{ display: block; font-weight: 600; margin-bottom: 4px; }}
  .toc {{ background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 8px 16px; }}
  .toc ul {{ margin: 4px 0; padding-left: 20px; }}
  .files a {{ margin-right: 12px; }}
  :focus-visible {{ outline: 3px solid var(--accent); outline-offset: 2px; }}
  @media print {{
    body {{ background: #fff; color: #000; font-size: 12pt; }}
    nav.top, .toc, .files {{ display: none; }}
    h2 {{ break-before: auto; }}
    .shot-placeholder, figure.shot {{ break-inside: avoid; }}
  }}
</style>
</head>
<body>
<main>
<nav class="top" aria-label="Site"><a href="{root}index.html">All materials</a> · <a href="{root}tutor/index.html#module={module}">Tutor</a> · <a href="reference-app/index.html">Reference web app</a></nav>
{first}
<p class="files"><strong>Download:</strong> <a href="starter.maxpat" download>starter.maxpat</a> <a href="solution.maxpat" download>solution.maxpat</a> <a href="spec-sheet-template.md" download>spec-sheet-template.md</a></p>
<nav class="toc" aria-label="Contents"><strong>Contents</strong><ul>{toc}</ul></nav>
{rest}
</main>
</body>
</html>
"""

def main():
    folder = sys.argv[1]
    md = open(os.path.join(folder, "handout.md"), encoding="utf-8").read()
    title, toc, body = convert(md)
    first, _, rest = body.partition("\n")
    module = os.path.basename(os.path.normpath(folder))
    page = TEMPLATE.format(
        title=html.escape(re.sub(r"[*`]", "", title)),
        root="../../",
        module=module,
        first=first,
        toc="".join('<li><a href="#%s">%s</a></li>' % (sid, inline(t)) for sid, t in toc),
        rest=rest,
    )
    path = os.path.join(folder, "handout.html")
    with open(path, "w", encoding="utf-8") as f:
        f.write(page)
    print("wrote", path)

if __name__ == "__main__":
    main()
