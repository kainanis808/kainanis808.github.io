#!/usr/bin/env python3
"""
Rebuild the MECH191 printable-handouts page and per-unit packets.

How it works
------------
* Each Unit_N/ folder holds handouts named "<number>_<name>.pdf".
  The leading number sets the order on the page and in the packet.
  Files WITHOUT a leading number (e.g. asmeLetterRef.pdf, .png, .odt sources)
  are ignored, so you can keep working files in the folder.
* packets/MECH191_Unit_N_Handout_Packet.pdf is all of a unit's numbered
  handouts merged in order.
* index.html is regenerated from scratch.
* If Unit_N/blank/<same file name>_blank.pdf exists (a copy with the added
  notes removed), that handout also gets a "Blank copy" button.

To add a handout: drop "<number>_<name>.pdf" into the unit folder, optionally
add a nice title to TITLES below, then run:   python3 build_handouts.py
Requires: pypdf  (pip install pypdf)
"""
import html, logging, os, re
from pathlib import Path
from pypdf import PdfReader, PdfWriter

# Some source PDFs are slightly malformed; pypdf repairs them but logs noise.
logging.getLogger("pypdf").setLevel(logging.ERROR)

HERE = Path(__file__).resolve().parent

UNITS = {
    1: "Foundations: What Metals Are and How They're Built",
    2: "Metal Families: Knowing What You're Working With",
    3: "Testing, Inspection, and Quality: The Technician's Core Skills",
    4: "Manufacturing Processes: How Parts Are Made and What to Check",
    5: "Keeping Metal in Service: Welding, Failure, Corrosion, and Modern Tech",
}

# Optional sub-headings: unit -> list of (first handout number, heading)
GROUPS = {
    4: [(1, "Casting"), (5, "Forming"), (8, "Machining"), (19, "Powder Metallurgy")],
    5: [(1, "Welding & Joining"), (6, "Fracture & Failure Analysis"),
        (7, "Corrosion"), (9, "Modern Manufacturing")],
}

# Display titles keyed by file name without the number prefix or ".pdf".
# Anything missing here gets a title generated from the file name.
TITLES = {
    "simplePeriodicTable": "Simple Periodic Table",
    "periodicTable-roomTempState": "Periodic Table: State at Room Temperature",
    "periodicTable-CrystalStructure": "Periodic Table & Crystal Structures",
    "periodicTable-electronegativity": "Periodic Table: Electronegativity",
    "Stress-strain-curve": "Stress–Strain Curve",
    "stressStrain_true-engineered": "True vs. Engineering Stress–Strain",
    "astmE8_tensileSpecimens": "ASTM E8 Tension Test Specimens (Flat & Round)",
    "phaseDiagram_steel": "Iron–Carbon (Steel) Phase Diagram",
    "steelCCT": "Steel CCT Diagram",
    "galvanicCorrosionChart": "Galvanic Corrosion Chart",
    "tensileTestDiagram": "Tensile Test Diagram",
    "boltGradeInspection": "Bolt Grade Inspection",
    "hardnessTestIndenters": "Hardness Test Indenters",
    "hardnessTestCurve": "Hardness Test Curve",
    "impactSpecimens": "Impact Test Specimens",
    "impactTestSetup": "Impact Test Setup",
    "impactSCurve": "Impact Test S-Curve (Ductile-to-Brittle Transition)",
    "bendTestDiagram": "Guided Bend Test Diagram",
    "fatigueLoading": "Fatigue Loading",
    "fatiguePlots": "Fatigue Plots",
    "S-N-curve_materials": "S-N Curves by Material",
    "fatigueCreepRelation": "Fatigue–Creep Relationship",
    "ndt_bubbles": "NDT Methods Overview",
    "ndtVisuals": "NDT Visuals",
    "ndt-ET": "NDT: Eddy Current Testing (ET)",
    "cmtr_1": "Certified Mill Test Report (CMTR): Example 1",
    "cmtr_2": "Certified Mill Test Report (CMTR): Example 2",
    "sandCasting": "Sand Casting",
    "dieCasting": "Die Casting",
    "investmentCasting": "Investment Casting",
    "castingDefects": "Casting Defects",
    "formingMethods": "Metal Forming Methods",
    "forgingDefectExamples": "Forging Defect Examples",
    "formingDefects": "Forming Defects (Bulk & Sheet Metal)",
    "machiningBasicOperations": "Basic Machining Operations",
    "machiningTurning": "Turning",
    "machiningDrillingStages": "Drilling Stages",
    "machiningPeripheralVsFaceMilling": "Peripheral vs. Face Milling",
    "machineChatter": "Machine Chatter",
    "machiningCuttingTools": "Cutting Tools",
    "machiningToolMaterialsChart": "Cutting Tool Materials Chart",
    "machiningChipFormation": "Chip Formation",
    "machiningGrinding": "Grinding",
    "machiningDefects": "Machining Defects",
    "machiningConsiderationsFormulas": "Machining Factors & Formulas",
    "powderMetallurgyOverview": "Powder Metallurgy Overview",
    "otherJoiningMethods": "Other Joining Methods (Brazing, Soldering, Adhesives, Fasteners)",
    "weldZonesPreheat": "Weld Zones, HAZ & Preheat",
    "weldSymbols": "Reading Weld Symbols",
    "weldingProcesses": "Welding Processes Comparison",
    "weldDefects": "Common Welding Defects",
    "fractureSurfaces": "Reading Fracture Surfaces",
    "formsOfCorrosion": "How Metals Corrode & the Nine Forms of Corrosion",
    "corrosionProtection": "Corrosion Protection, Coatings & Cathodic Protection",
    "modernManufacturing": "Additive Manufacturing, Automation & CNC",
}

NUMBERED = re.compile(r"^(\d+)_(.+)\.pdf$", re.IGNORECASE)


def fallback_title(stem):
    s = re.sub(r"[_-]+", " ", stem)
    s = re.sub(r"(?<=[a-z])(?=[A-Z])", " ", s)
    return s[:1].upper() + s[1:]


def human_size(n):
    return f"{n / 1048576:.1f} MB" if n >= 1048576 else f"{max(1, round(n / 1024))} KB"


def meta(path, pages):
    m = f"PDF &middot; {human_size(path.stat().st_size)}"
    return m + (f" &middot; {pages} pages" if pages > 1 else "")


def handouts(unit):
    items = []
    for f in (HERE / f"Unit_{unit}").iterdir():
        m = NUMBERED.match(f.name)
        if m:
            items.append((int(m.group(1)), m.group(2), f))
    items.sort()
    nums = [n for n, _, _ in items]
    if len(nums) != len(set(nums)):
        raise SystemExit(f"Unit {unit}: two files share the same number: {nums}")
    return items


def actions(href, label, blank_href=None):
    a = html.escape(label)
    out = (f'<a class="primary" href="{href}" target="_blank" rel="noopener" '
           f'aria-label="Open in new tab: {a} (PDF)">Open in new tab</a>\n'
           f'                    <a href="{href}" download '
           f'aria-label="Download file: {a} (PDF)">Download file</a>')
    if blank_href:
        out += (f'\n                    <a class="blank" href="{blank_href}" target="_blank" rel="noopener" '
                f'aria-label="Open blank copy, notes removed: {a} (PDF)">Blank copy</a>')
    return out


def build():
    sections = []
    (HERE / "packets").mkdir(exist_ok=True)
    for unit, unit_title in UNITS.items():
        items = handouts(unit)
        writer, total = PdfWriter(), 0
        rows = []  # (num, html)
        for num, stem, f in items:
            reader = PdfReader(str(f))
            for p in reader.pages:
                writer.add_page(p)
            total += len(reader.pages)
            title = TITLES.get(stem) or fallback_title(stem)
            href = f"Unit_{unit}/{f.name}"
            blank = f.parent / "blank" / (f.stem + "_blank.pdf")
            blank_href = f"Unit_{unit}/blank/{blank.name}" if blank.exists() else None
            rows.append((num, f"""            <li>
                <span class="num" aria-hidden="true">{num}</span>
                <div class="info">
                    <div class="handout-title">{html.escape(title)}</div>
                    <div class="handout-meta">{meta(f, len(reader.pages))}</div>
                </div>
                <div class="actions">
                    {actions(href, f"Handout {num}: {title}", blank_href)}
                </div>
            </li>"""))

        packet_name = f"MECH191_Unit_{unit}_Handout_Packet.pdf"
        packet = HERE / "packets" / packet_name
        writer.add_metadata({"/Title": f"MECH191 Unit {unit} Handout Packet"})
        with open(packet, "wb") as fh:
            writer.write(fh)

        packet_html = f"""        <div class="packet">
            <div class="info">
                <div class="handout-title">Full Unit {unit} Handout Packet</div>
                <div class="handout-meta">All {len(items)} handouts in order &middot; {meta(packet, total)}</div>
            </div>
            <div class="actions">
                {actions("packets/" + packet_name, f"Full Unit {unit} Handout Packet")}
            </div>
        </div>"""

        body, groups = [], GROUPS.get(unit)
        if groups:
            bounds = groups + [(10**9, None)]
            for i, (start, heading) in enumerate(groups):
                end = bounds[i + 1][0]
                part = [h for n, h in rows if start <= n < end]
                if not part:
                    continue
                gid = f"unit-{unit}-" + re.sub(r"[^a-z]+", "-", heading.lower()).strip("-")
                body.append(f'        <h3 class="process-h" id="{gid}">{html.escape(heading)}</h3>\n'
                            f'        <ul class="handouts" aria-labelledby="{gid}">\n'
                            + "\n".join(part) + "\n        </ul>")
        else:
            body.append('        <ul class="handouts">\n' + "\n".join(h for _, h in rows) + "\n        </ul>")

        sections.append(f"""    <section class="section" id="unit-{unit}" aria-labelledby="unit-{unit}-h">
        <h2 id="unit-{unit}-h">Unit {unit} &mdash; {html.escape(unit_title)}</h2>
{packet_html}
{chr(10).join(body)}
    </section>""")
        print(f"Unit {unit}: {len(items)} handouts, packet {total} pages")

    nav = "\n".join(f'        <a href="#unit-{u}">Unit {u}</a>' for u in UNITS)
    page = TEMPLATE.replace("{{NAV}}", nav).replace("{{SECTIONS}}", "\n\n".join(sections))
    (HERE / "index.html").write_text(page, encoding="utf-8")
    print("Wrote index.html")


TEMPLATE = """<!DOCTYPE html>
<!-- GENERATED by build_handouts.py. Edit that script, not this file. -->
<html lang="en">
<head>
    <meta name="robots" content="noindex, nofollow">
    <meta charset="UTF-8">
    <link rel="stylesheet" href="../a11y.css">
    <script src="../a11y.js"></script>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MECH191 Printable Handouts</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #ffffff; color: #1a1a1a; }
        header { text-align: center; padding: 30px 20px; background: #f1f5f9; border-bottom: 1px solid #e2e8f0; }
        h1 { font-size: 2.2rem; color: #1a1a2e; }
        .subtitle { color: #475569; margin-top: 8px; font-size: 1.05rem; }
        main { max-width: 980px; margin: 0 auto; padding: 30px 20px; }
        .intro { color: #374151; line-height: 1.7; margin-bottom: 20px; font-size: 1rem; }

        nav.unit-nav { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 28px; }
        nav.unit-nav a { padding: 6px 14px; border: 1px solid #cbd5e1; border-radius: 999px; color: #1e3a5f;
            text-decoration: none; font-size: 0.9rem; background: #f8fafc; }
        nav.unit-nav a:hover { background: #e2e8f0; }

        .section { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 28px; }
        .section h2 { font-size: 1.3rem; color: #1e3a5f; margin-bottom: 14px; }

        .packet { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
            background: #e6f2f9; border: 1px solid #027ab8; border-radius: 8px; padding: 14px 16px; margin-bottom: 18px; }
        .packet .handout-title { color: #1e3a5f; }

        ul.handouts { list-style: none; display: grid; gap: 10px; }
        ul.handouts li { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; background: #ffffff;
            border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; }
        .num { flex: 0 0 auto; min-width: 2rem; height: 2rem; border-radius: 999px; background: #1e3a5f; color: #ffffff;
            font-weight: 700; font-size: 0.9rem; display: inline-flex; align-items: center; justify-content: center; }
        .info { flex: 1 1 260px; }
        .handout-title { font-weight: 600; color: #1f2937; }
        .handout-meta { font-size: 0.82rem; color: #4b5563; margin-top: 2px; }
        .actions { display: flex; gap: 8px; }
        .actions a { font-size: 0.9rem; padding: 6px 12px; border-radius: 6px; text-decoration: none;
            border: 1px solid #027ab8; color: #027ab8; background: #ffffff; white-space: nowrap; }
        .actions a.primary { background: #027ab8; color: #ffffff; }
        .actions a.blank { border-style: dashed; color: #1e3a5f; border-color: #1e3a5f; }
        .actions a:hover { text-decoration: underline; }

        .process-h { font-size: 1.05rem; color: #334155; margin: 20px 0 10px; }
        .packet + .process-h { margin-top: 0; }

        .back-link { display: block; text-align: center; margin-top: 30px; color: #027ab8; text-decoration: none; font-size: 0.95rem; }
        .back-link:hover { text-decoration: underline; }
    </style>
</head>
<body>
<header>
    <h1>Printable Handouts</h1>
    <p class="subtitle">MECH191: Metallurgy &mdash; charts, diagrams, and reference sheets for each unit</p>
</header>
<main id="main-content">
    <p class="intro">
        These are the printable handouts used in class, organized by unit and numbered in the order they are used.
        Select <strong>Open in new tab</strong> to view a handout in your browser, or <strong>Download file</strong> to save a copy
        for printing. Handouts marked <strong>Blank copy</strong> also come as a version with the notes removed, for filling in yourself.
        Each unit also has a <strong>Full Handout Packet</strong> that combines all of that unit's handouts into one PDF.
    </p>

    <nav class="unit-nav" aria-label="Jump to unit">
{{NAV}}
    </nav>

{{SECTIONS}}

    <a class="back-link" href="../index.html">← Back to Main Course Page</a>
</main>
</body>
</html>
"""

if __name__ == "__main__":
    build()
