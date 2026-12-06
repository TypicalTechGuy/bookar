"""Convert the appendix Markdown files into styled Word documents.

Usage:  python scripts/md2docx.py

Produces:
  docs/appendix-a-user-manual.docx
  docs/appendix-b-uat.docx
  docs/appendix-d-pseudocode.docx
  docs/appendices-combined.docx   (all three, with a cover page)
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"

BODY_FONT = "Times New Roman"
CODE_FONT = "Consolas"
BODY_SIZE = Pt(12)

INLINE = re.compile(r"(\*\*\*.+?\*\*\*|\*\*.+?\*\*|`[^`]+`|\*[^*\n]+\*)")
ORDERED = re.compile(r"^(\s*)(\d+)\.\s+(.*)$")
BULLET = re.compile(r"^(\s*)[-*]\s+(.*)$")
HEADING = re.compile(r"^(#{1,4})\s+(.*)$")


# --------------------------------------------------------------------------- #
# Low-level XML helpers
# --------------------------------------------------------------------------- #
def _set_font(run, name: str, size: Pt | None = None) -> None:
    run.font.name = name
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.append(rfonts)
    rfonts.set(qn("w:ascii"), name)
    rfonts.set(qn("w:hAnsi"), name)
    rfonts.set(qn("w:eastAsia"), name)
    if size is not None:
        run.font.size = size


def _shade(paragraph_or_cell, fill: str) -> None:
    if hasattr(paragraph_or_cell, "_tc"):
        pr = paragraph_or_cell._tc.get_or_add_tcPr()
        tag = "w:shd"
    else:
        pr = paragraph_or_cell._p.get_or_add_pPr()
        tag = "w:shd"
    shd = OxmlElement(tag)
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    pr.append(shd)


def _bottom_border(paragraph) -> None:
    pr = paragraph._p.get_or_add_pPr()
    pbdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), "999999")
    pbdr.append(bottom)
    pr.append(pbdr)


def _left_border(paragraph, color: str = "B4C6E7") -> None:
    pr = paragraph._p.get_or_add_pPr()
    pbdr = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    left.set(qn("w:val"), "single")
    left.set(qn("w:sz"), "12")
    left.set(qn("w:space"), "8")
    left.set(qn("w:color"), color)
    pbdr.append(left)
    pr.append(pbdr)


def _repeat_header(table) -> None:
    tr_pr = table.rows[0]._tr.get_or_add_trPr()
    header = OxmlElement("w:tblHeader")
    header.set(qn("w:val"), "true")
    tr_pr.append(header)


def _keep_table_together(table) -> None:
    """Stop rows splitting across pages and keep the whole table on one page."""
    rows = table.rows
    for index, row in enumerate(rows):
        tr_pr = row._tr.get_or_add_trPr()
        cant_split = OxmlElement("w:cantSplit")
        tr_pr.append(cant_split)
        if index < len(rows) - 1:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    paragraph.paragraph_format.keep_with_next = True


def _set_column_widths(table, rows: list[list[str]]) -> None:
    """Size columns by content so narrow columns (#, R1) stay narrow."""
    cols = len(table.columns)
    cleaned = [
        [re.sub(r"\*\*|`|\*", "", row[c]) if c < len(row) else "" for c in range(cols)]
        for row in rows
    ]
    weights = [max(1.6, max(len(r[c]) for r in cleaned) ** 0.65) for c in range(cols)]
    total_weight = sum(weights)
    widths = [Inches(6.5 * w / total_weight) for w in weights]
    widths = [max(Inches(0.5), w) for w in widths]

    scale = 6.5 / (sum(w.inches for w in widths))
    widths = [Inches(min(6.5, w.inches * scale)) for w in widths]

    for c, width in enumerate(widths):
        table.columns[c].width = width
        for row in table.rows:
            row.cells[c].width = width


def _page_number_footer(section) -> None:
    paragraph = section.footer.paragraphs[0]
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = "PAGE"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.append(begin)
    run._r.append(instr)
    run._r.append(end)
    _set_font(run, BODY_FONT, Pt(9))


# --------------------------------------------------------------------------- #
# Styling
# --------------------------------------------------------------------------- #
def build_document(title: str) -> Document:
    doc = Document()

    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    _page_number_footer(section)

    normal = doc.styles["Normal"]
    normal.font.name = BODY_FONT
    normal.font.size = BODY_SIZE
    normal.element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), BODY_FONT)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.15

    sizes = {1: Pt(16), 2: Pt(14), 3: Pt(12.5), 4: Pt(12)}
    for level, size in sizes.items():
        style = doc.styles[f"Heading {level}"]
        style.font.name = BODY_FONT
        style.font.size = size
        style.font.bold = True
        style.font.color.rgb = RGBColor(0, 0, 0)
        style.element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), BODY_FONT)
        style.paragraph_format.space_before = Pt(14 if level == 1 else 12)
        style.paragraph_format.space_after = Pt(6)
        style.paragraph_format.keep_with_next = True

    for name in ("List Bullet", "List Bullet 2"):
        style = doc.styles[name]
        style.font.name = BODY_FONT
        style.font.size = BODY_SIZE
        style.paragraph_format.space_after = Pt(3)

    doc.core_properties.title = title
    doc.core_properties.comments = "Bookar — CPP401 project appendices"
    return doc


# --------------------------------------------------------------------------- #
# Inline markdown
# --------------------------------------------------------------------------- #
def add_inline(paragraph, text: str, base_size: Pt | None = None) -> None:
    for part in INLINE.split(text):
        if not part:
            continue
        if part.startswith("***") and part.endswith("***") and len(part) > 6:
            run = paragraph.add_run(part[3:-3])
            run.bold = True
            run.italic = True
            _set_font(run, BODY_FONT, base_size)
        elif part.startswith("**") and part.endswith("**") and len(part) > 4:
            run = paragraph.add_run(part[2:-2])
            run.bold = True
            _set_font(run, BODY_FONT, base_size)
        elif part.startswith("`") and part.endswith("`") and len(part) > 2:
            run = paragraph.add_run(part[1:-1])
            _set_font(run, CODE_FONT, Pt(10.5) if base_size is None else Pt(10))
        elif part.startswith("*") and part.endswith("*") and len(part) > 2:
            run = paragraph.add_run(part[1:-1])
            run.italic = True
            _set_font(run, BODY_FONT, base_size)
        else:
            run = paragraph.add_run(part)
            _set_font(run, BODY_FONT, base_size)


# --------------------------------------------------------------------------- #
# Block renderer
# --------------------------------------------------------------------------- #
def is_special(line: str) -> bool:
    s = line.strip()
    return (
        not s
        or s.startswith("|")
        or s.startswith("```")
        or s.startswith(">")
        or s == "---"
        or bool(HEADING.match(line))
        or bool(BULLET.match(line))
        or bool(ORDERED.match(line))
    )


def add_table(doc: Document, rows: list[list[str]]) -> None:
    if not rows:
        return
    cols = max(len(r) for r in rows)
    table = doc.add_table(rows=0, cols=cols)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    for index, row in enumerate(rows):
        cells = table.add_row().cells
        for c in range(cols):
            cell = cells[c]
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_after = Pt(2)
            paragraph.paragraph_format.line_spacing = 1.0
            add_inline(paragraph, row[c] if c < len(row) else "", Pt(10))
            if index == 0:
                for run in paragraph.runs:
                    run.bold = True
                _shade(cell, "DCE6F1")

    _set_column_widths(table, rows)
    _repeat_header(table)
    _keep_table_together(table)

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(2)
    spacer.paragraph_format.space_before = Pt(0)


def render_markdown(doc: Document, text: str) -> None:
    lines = text.replace("\r\n", "\n").split("\n")
    i = 0
    in_code = False
    code_buffer: list[str] = []

    def flush_code() -> None:
        nonlocal code_buffer
        for n, code_line in enumerate(code_buffer):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(4 if n == 0 else 0)
            p.paragraph_format.space_after = Pt(8 if n == len(code_buffer) - 1 else 0)
            p.paragraph_format.line_spacing = 1.0
            p.paragraph_format.left_indent = Inches(0.12)
            p.paragraph_format.keep_together = True
            p.paragraph_format.keep_with_next = n < len(code_buffer) - 1
            run = p.add_run(code_line if code_line else " ")
            _set_font(run, CODE_FONT, Pt(9))
            _shade(p, "F4F5F7")
        code_buffer = []

    while i < len(lines):
        raw = lines[i]
        line = raw.rstrip()
        stripped = line.strip()

        # fenced code
        if stripped.startswith("```"):
            if in_code:
                flush_code()
                in_code = False
            else:
                in_code = True
            i += 1
            continue
        if in_code:
            code_buffer.append(line)
            i += 1
            continue

        # blank
        if not stripped:
            i += 1
            continue

        # horizontal rule: skip it (headings already separate sections, and a
        # rule that lands at the top of a page looks like a stray line)
        if stripped == "---":
            i += 1
            continue

        # heading
        match = HEADING.match(line)
        if match:
            level = len(match.group(1))
            paragraph = doc.add_heading(level=level)
            add_inline(paragraph, match.group(2).strip())
            if level == 1:
                paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
                paragraph.paragraph_format.space_before = Pt(0)
                paragraph.paragraph_format.space_after = Pt(14)
            i += 1
            continue

        # table
        if stripped.startswith("|"):
            block = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                row_line = lines[i].strip()
                if not re.fullmatch(r"\|[\s:\-|]+\|", row_line):
                    cells = [c.strip() for c in row_line.strip("|").split("|")]
                    block.append(cells)
                i += 1
            add_table(doc, block)
            continue

        # blockquote
        if stripped.startswith(">"):
            quote = stripped.lstrip(">").strip()
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.left_indent = Inches(0.25)
            paragraph.paragraph_format.space_before = Pt(2)
            paragraph.paragraph_format.space_after = Pt(8)
            add_inline(paragraph, quote, Pt(11))
            for run in paragraph.runs:
                run.italic = True
            _left_border(paragraph)
            i += 1
            continue

        # bullet list
        match = BULLET.match(raw)
        if match:
            indent, content = match.group(1), match.group(2)
            level = 2 if len(indent.expandtabs(2)) >= 2 else 1
            style = "List Bullet" if level == 1 else "List Bullet 2"
            paragraph = doc.add_paragraph(style=style)
            add_inline(paragraph, content)
            i += 1
            continue

        # ordered list (manual numbers so each list restarts predictably)
        match = ORDERED.match(raw)
        if match:
            indent, number, content = match.groups()
            level = 2 if len(indent.expandtabs(2)) >= 2 else 1
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.left_indent = Inches(0.3 * level + 0.15)
            paragraph.paragraph_format.first_line_indent = Inches(-0.25)
            paragraph.paragraph_format.space_after = Pt(3)
            number_run = paragraph.add_run(f"{number}. ")
            _set_font(number_run, BODY_FONT, BODY_SIZE)
            add_inline(paragraph, content)
            i += 1
            continue

        # bold-only line = sub-heading / table caption
        if re.fullmatch(r"\*\*[^*]+\*\*", stripped):
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.space_before = Pt(8)
            paragraph.paragraph_format.space_after = Pt(4)
            paragraph.paragraph_format.keep_with_next = True
            add_inline(paragraph, stripped)
            i += 1
            continue

        # paragraph: join wrapped lines until a blank/special line
        buffer = [stripped]
        i += 1
        while i < len(lines) and not is_special(lines[i]):
            buffer.append(lines[i].strip())
            i += 1
        paragraph = doc.add_paragraph()
        add_inline(paragraph, " ".join(buffer))

    if in_code:
        flush_code()


# --------------------------------------------------------------------------- #
# Build
# --------------------------------------------------------------------------- #
def convert(source: Path, target: Path, title: str) -> None:
    doc = build_document(title)
    render_markdown(doc, source.read_text(encoding="utf-8"))
    doc.save(target)
    print(f"wrote {target.relative_to(ROOT)}")


def cover(doc: Document, subtitle: str) -> None:
    for _ in range(6):
        doc.add_paragraph()
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title.add_run("APPENDICES")
    run.bold = True
    _set_font(run, BODY_FONT, Pt(28))

    line = doc.add_paragraph()
    line.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = line.add_run("Bookar — Online Vehicle Rental and Booking System")
    _set_font(run, BODY_FONT, Pt(14))
    run.italic = True

    gap = doc.add_paragraph()
    gap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = gap.add_run(subtitle)
    _set_font(run, BODY_FONT, Pt(12))

    doc.add_page_break()


def main() -> int:
    DOCS.mkdir(exist_ok=True)
    items = [
        ("appendix-a-user-manual.md", "appendix-a-user-manual.docx", "Appendix A — User Manual"),
        ("appendix-b-uat.md", "appendix-b-uat.docx", "Appendix B — User Acceptance Testing"),
        ("appendix-d-pseudocode.md", "appendix-d-pseudocode.docx", "Appendix D — Pseudocode"),
    ]

    for md_name, docx_name, title in items:
        source = DOCS / md_name
        if not source.exists():
            print(f"missing {source}", file=sys.stderr)
            return 1
        convert(source, DOCS / docx_name, title)

    combined = build_document("Bookar — Appendices")
    cover(combined, "User Manual · User Acceptance Testing · Pseudocode")
    for index, (md_name, _, _) in enumerate(items):
        if index:
            combined.add_page_break()
        render_markdown(combined, (DOCS / md_name).read_text(encoding="utf-8"))
    target = DOCS / "appendices-combined.docx"
    combined.save(target)
    print(f"wrote {target.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
