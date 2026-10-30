from pathlib import Path
from uuid import uuid4

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from fastapi import HTTPException

from app.models import GeneratedNotes

ACCENT = RGBColor(91, 67, 196)
DARK = RGBColor(35, 38, 50)


def _add_page_number(paragraph) -> None:
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.add_run("Smart Notes Generator  •  ")
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    run._r.append(begin)
    instruction = OxmlElement("w:instrText")
    instruction.text = "PAGE"
    run._r.append(instruction)
    separator = OxmlElement("w:fldChar")
    separator.set(qn("w:fldCharType"), "separate")
    run._r.append(separator)
    result = OxmlElement("w:t")
    result.text = "1"
    run._r.append(result)
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.append(end)


def _add_bullet_list(document: Document, items: list[str]) -> None:
    for item in items:
        document.add_paragraph(item, style="List Bullet")


def _add_questions(document: Document, heading: str, questions: list) -> None:
    if not questions:
        return
    document.add_heading(heading, level=1)
    for index, item in enumerate(questions, start=1):
        paragraph = document.add_paragraph()
        paragraph.add_run(f"{index}. {item.question}").bold = True
        document.add_paragraph(f"Answer: {item.answer}")


def create_docx(notes: GeneratedNotes, output_dir: Path) -> str:
    output_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}.docx"
    output_path = output_dir / filename
    document = Document()
    section = document.sections[0]
    section.top_margin = Inches(0.75)
    section.bottom_margin = Inches(0.75)
    section.left_margin = Inches(0.9)
    section.right_margin = Inches(0.9)

    normal = document.styles["Normal"]
    normal.font.name = "Aptos"
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor(50, 55, 70)
    for name in ("Title", "Heading 1", "Heading 2"):
        document.styles[name].font.name = "Aptos Display"
        document.styles[name].font.color.rgb = ACCENT if name != "Title" else DARK
    document.styles["Heading 1"].font.size = Pt(16)
    document.styles["Heading 2"].font.size = Pt(12)
    section.footer.paragraphs[0].text = ""
    _add_page_number(section.footer.paragraphs[0])
    update_fields = OxmlElement("w:updateFields")
    update_fields.set(qn("w:val"), "true")
    document.settings.element.append(update_fields)

    title = document.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title.paragraph_format.space_before = Pt(100)
    title_run = title.add_run(notes.lecture_title)
    title_run.bold = True
    title_run.font.name = "Aptos Display"
    title_run.font.size = Pt(28)
    title_run.font.color.rgb = DARK
    subtitle = document.add_paragraph("STUDY NOTES")
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle.runs[0].font.color.rgb = ACCENT
    subtitle.runs[0].font.size = Pt(12)
    document.add_page_break()

    contents = ["Overview and Introduction"]
    if notes.important_concepts:
        contents.append("Important Concepts")
    if notes.topics:
        contents.append("Detailed Topic-Wise Explanation")
    if notes.definitions:
        contents.append("Key Definitions")
    if notes.terminologies:
        contents.append("Important Terminologies")
    for heading, items in (
        ("Examples", notes.examples),
        ("Formulas", notes.formulas),
        ("Important Points to Remember", notes.important_points),
    ):
        if items:
            contents.append(heading)
    contents.append("Summary")
    for heading, items in (
        ("Potential Exam Questions", notes.potential_exam_questions),
        ("Multiple-Choice Questions", notes.mcqs),
        ("Short-Answer Questions", notes.short_answer_questions),
        ("Long-Answer Questions", notes.long_answer_questions),
    ):
        if items:
            contents.append(heading)
    document.add_heading("Contents", level=1)
    _add_bullet_list(document, contents)
    document.add_page_break()

    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    header_run = header.add_run("SMART NOTES GENERATOR")
    header_run.font.size = Pt(8)
    header_run.font.color.rgb = ACCENT

    document.add_heading("Overview and Introduction", level=1)
    document.add_paragraph(notes.overview)

    if notes.important_concepts:
        document.add_heading("Important Concepts", level=1)
        for concept in notes.important_concepts:
            document.add_heading(concept.title, level=2)
            document.add_paragraph(concept.explanation)

    if notes.topics:
        document.add_heading("Detailed Topic-Wise Explanation", level=1)
        for topic in notes.topics:
            document.add_heading(topic.title, level=2)
            document.add_paragraph(topic.explanation)
            _add_bullet_list(document, topic.key_points)

    for heading, items in (("Key Definitions", notes.definitions), ("Important Terminologies", notes.terminologies)):
        if items:
            document.add_heading(heading, level=1)
            for item in items:
                paragraph = document.add_paragraph()
                run = paragraph.add_run(f"{item.term}: ")
                run.bold = True
                run.font.color.rgb = ACCENT
                paragraph.add_run(item.definition)

    for heading, items in (
        ("Examples", notes.examples),
        ("Formulas", notes.formulas),
        ("Important Points to Remember", notes.important_points),
    ):
        if items:
            document.add_heading(heading, level=1)
            _add_bullet_list(document, items)

    document.add_heading("Summary", level=1)
    document.add_paragraph(notes.summary)
    _add_questions(document, "Potential Exam Questions", notes.potential_exam_questions)

    if notes.mcqs:
        document.add_heading("Multiple-Choice Questions", level=1)
        for index, item in enumerate(notes.mcqs, start=1):
            paragraph = document.add_paragraph()
            paragraph.add_run(f"{index}. {item.question}").bold = True
            _add_bullet_list(document, item.options)
            document.add_paragraph(f"Answer: {item.answer}")
            if item.explanation:
                document.add_paragraph(f"Explanation: {item.explanation}")

    _add_questions(document, "Short-Answer Questions", notes.short_answer_questions)
    _add_questions(document, "Long-Answer Questions", notes.long_answer_questions)

    try:
        document.save(output_path)
    except Exception as exc:
        output_path.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail="The Word document could not be created.") from exc
    return filename
