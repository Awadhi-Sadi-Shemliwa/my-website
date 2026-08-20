#!/usr/bin/env python3
"""
make-cv.py — regenerate public/Awadhi-Shemliwa-CV.pdf from the site's own data.

The CV and the portfolio used to be written separately and had drifted badly:
different job titles, a different certification, a different GPA, and a current
employer that appeared on one and not the other. So the content is pulled
straight out of src/data/profile.ts via Node's type stripping, and only the
handful of things a CV carries that a portfolio does not are declared here.

    python scripts/cv/make-cv.py

Needs Node 22+ (for --experimental-strip-types) and PyMuPDF.
"""
from __future__ import annotations

import html
import json
import os
import subprocess
import sys

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "Awadhi-Shemliwa-CV.pdf")

# ---------------------------------------------------------------------------
# CV-only content.
#
# A CV carries the full work history; the portfolio is deliberately selective.
# These two roles are real but are not shown on the site, so they live here.
# ---------------------------------------------------------------------------
EARLIER_ROLES = [
    {
        "company": "Actuarial & Risk Consulting",
        "title": "Data Analysis Support",
        "period": "",
        "detail": "Processed insurance datasets and produced analytical insights for risk evaluation.",
    },
    {
        "company": "Softnet",
        "title": "Industrial Training",
        "period": "2023 — 2024",
        "detail": "IT infrastructure and systems support.",
    },
]

# The site shows the year-by-year progression; the CV states the final figure.
GPA_LINE = "Cumulative GPA 3.4 (3.1 · 3.5 · 3.5 by year)"

PROFILE_SUMMARY = (
    "DataCamp-certified Associate Data Scientist and full-stack developer. I clean and model "
    "real-world data — statistics, supervised and unsupervised machine learning, and "
    "visualisation people can act on — and I build the products that sit on top of it: React "
    "and TypeScript on the front, Python with Django and FastAPI behind, and AI integrated "
    "into the product rather than bolted on. Shipped to real clients and to Tanzania's "
    "national tech communities."
)

SKILL_GROUPS = [
    ("Data & ML", "Python · pandas · NumPy · scikit-learn · SQL · Jupyter · matplotlib / seaborn · Plotly"),
    ("Backend", "Django · Django REST Framework · FastAPI · Node.js / Express · PostgreSQL · Supabase · REST API design"),
    ("Frontend", "React · TypeScript · JavaScript · HTML5 / CSS3 · Tailwind CSS · Vite · Framer Motion / GSAP"),
    ("Mobile & Tools", "React Native · Flutter · Git & GitHub · Netlify / Railway · Figma · Linux"),
]


def load_profile() -> dict:
    """Read src/data/profile.ts through Node, so the CV cannot drift from the site."""
    script = (
        "import('./src/data/profile.ts').then(m => process.stdout.write(JSON.stringify({"
        "profile: m.profile, experience: m.experience, projects: m.projects,"
        "education: m.education, certifications: m.certifications"
        "})))"
    )
    res = subprocess.run(
        ["node", "--experimental-strip-types", "--no-warnings", "-e", script],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8", shell=(os.name == "nt"),
    )
    if res.returncode != 0:
        sys.exit(f"could not read profile.ts via Node:\n{res.stderr}")
    return json.loads(res.stdout)


def e(text: str) -> str:
    return html.escape(text, quote=False)


def period(text: str) -> str:
    """Right-hand date. The leading spaces are non-breaking because Story
    collapses ordinary whitespace between inline elements, which would run the
    year straight into the company name."""
    return f'<span class="period">&nbsp;&nbsp;{e(text)}</span>' if text else ""


def build_html(d: dict) -> str:
    p, contacts = d["profile"], d["profile"]["contacts"]
    site = contacts["website"].replace("https://", "")
    gh = contacts["github"].replace("https://", "")

    out: list[str] = []
    add = out.append

    add(f'<div class="name">{e(p["fullName"]).upper()}</div>')
    add(f'<div class="role">{e(p["role"])}</div>')
    add(
        '<div class="contact">'
        f'{e(p["location"]["city"])}, {e(p["location"]["country"])} &nbsp;·&nbsp; '
        f'{e(contacts["phone"])} &nbsp;·&nbsp; '
        f'<a href="mailto:{contacts["email"]}">{e(contacts["email"])}</a>'
        "</div>"
    )
    add(
        '<div class="contact">'
        f'<a href="{contacts["website"]}">{e(site)}</a> &nbsp;·&nbsp; '
        f'<a href="{contacts["github"]}">{e(gh)}</a>'
        "</div>"
    )

    add('<div class="h">Profile</div>')
    add(f'<div class="body">{e(PROFILE_SUMMARY)}</div>')

    add('<div class="h">Core skills</div>')
    for label, items in SKILL_GROUPS:
        add(f'<div class="skill"><b>{e(label)}</b> &nbsp;{e(items)}</div>')

    add('<div class="h">Experience</div>')
    for r in d["experience"] + EARLIER_ROLES:
        add(f'<div class="entry"><b>{e(r["title"])}</b> — {e(r["company"])}{period(r["period"])}</div>')
        add(f'<div class="detail">{e(r["detail"])}</div>')

    add('<div class="h">Selected projects</div>')
    for pr in d["projects"]:
        url = pr["url"].replace("https://", "")
        add(
            f'<div class="entry"><b>{e(pr["title"])}</b> — '
            f'<a href="{pr["url"]}">{e(url)}</a>{period(pr["year"])}</div>'
        )
        add(f'<div class="detail">{e(pr.get("cvLine") or pr["blurb"])}</div>')

    add('<div class="h">Education</div>')
    for ed in d["education"]:
        add(
            f'<div class="entry"><b>{e(ed["degree"])}</b> — {e(ed["school"])}{period(ed["period"])}</div>'
        )
        note = GPA_LINE if "University" in ed["school"] else ed["note"]
        add(f'<div class="detail">{e(note)}</div>')

    add('<div class="h">Certification</div>')
    for c in d["certifications"]:
        when = c.get("awarded") or c["year"]
        add(
            f'<div class="entry"><b>{e(c["title"])}</b> — {e(c["issuer"])}{period(when)}</div>'
        )
        cid = f' &nbsp;·&nbsp; Credential ID {e(c["credentialId"])}' if c.get("credentialId") else ""
        add(f'<div class="detail">{e(c["detail"])}{cid}</div>')

    return "<html><body>" + "".join(out) + "</body></html>"


CSS = """
body { font-family: sans-serif; font-size: 9.4pt; color: #1a1a1a; line-height: 1.42; }
.name { font-size: 21pt; font-weight: bold; letter-spacing: 1.1px; text-align: center; }
.role { font-size: 10.6pt; color: #1eb53a; text-align: center; margin-top: 3px; font-weight: bold; }
.contact { font-size: 8.5pt; color: #4a4a4a; text-align: center; margin-top: 3px; }
.h {
  font-size: 9.6pt; font-weight: bold; letter-spacing: 1.4px; text-transform: uppercase;
  color: #05070d; margin-top: 15px; margin-bottom: 5px;
  border-bottom: 1.1px solid #1eb53a; padding-bottom: 2px;
}
.body { margin-bottom: 2px; text-align: justify; }
.skill { margin-bottom: 2.5px; }
.entry { margin-top: 7px; }
.period { color: #6a6a6a; font-size: 8.2pt; }
.detail { color: #3c3c3c; margin-top: 1px; }
a { color: #0a66a8; text-decoration: none; }
"""


def link_targets(d: dict) -> list[tuple[str, str]]:
    """(visible text, destination) for every link the CV shows.

    Story.draw() paints anchors but does not emit link annotations, so they are
    added afterwards by locating the text on the page.
    """
    c = d["profile"]["contacts"]
    out = [
        (c["email"], f'mailto:{c["email"]}'),
        (c["website"].replace("https://", ""), c["website"]),
        (c["github"].replace("https://", ""), c["github"]),
    ]
    out += [(pr["url"].replace("https://", ""), pr["url"]) for pr in d["projects"]]
    for cert in d["certifications"]:
        if cert.get("file") and cert.get("credentialId"):
            out.append((cert["credentialId"], c["website"] + cert["file"]))
    return out


def add_links(path: str, targets: list[tuple[str, str]]) -> int:
    """Attach link annotations to the drawn text.

    Longest text first, then skip any hit overlapping one already claimed —
    otherwise 'shehita.co.tz' would also match inside 'system.shehita.co.tz'
    and steal its rectangle.
    """
    doc = pymupdf.open(path)
    count = 0
    for page in doc:
        claimed: list[pymupdf.Rect] = []
        for text, uri in sorted(targets, key=lambda t: -len(t[0])):
            for rect in page.search_for(text):
                if any((rect & c).get_area() > 0 for c in claimed):
                    continue
                page.insert_link({"kind": pymupdf.LINK_URI, "from": rect, "uri": uri})
                claimed.append(rect)
                count += 1
    doc.saveIncr()
    doc.close()
    return count


def main() -> None:
    data = load_profile()
    story = pymupdf.Story(html=build_html(data), user_css=CSS)

    writer = pymupdf.DocumentWriter(OUT)
    page = pymupdf.paper_rect("a4")
    frame = page + (52, 44, -52, -40)

    pages, more = 0, True
    while more:
        device = writer.begin_page(page)
        more, _ = story.place(frame)
        story.draw(device)
        writer.end_page()
        pages += 1
        if pages > 6:  # the CV is two pages; anything else means a layout bug
            sys.exit("aborting: CV overflowed past 6 pages")
    writer.close()

    links = add_links(OUT, link_targets(data))
    print(f"wrote {OUT} ({pages} pages, {links} links, {os.path.getsize(OUT):,} bytes)")


if __name__ == "__main__":
    main()
