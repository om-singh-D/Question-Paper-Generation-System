import sys
sys.stdout.reconfigure(encoding='utf-8')
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def generate_exam_paper(filename: str, paper_data: dict, is_faculty_copy: bool = False):
    """
    Generates a beautifully structured PDF for the exam paper.
    If is_faculty_copy is True, includes rubrics and CO mappings.
    """
    # 1. Setup Document
    doc = SimpleDocTemplate(filename, pagesize=letter, rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40)
    story = []
    
    # 2. Setup Typography Styles
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'UnivHeader',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=16,
        leading=20,
        alignment=1 # Centered
    )
    
    sub_title_style = ParagraphStyle(
        'SubHeader',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=14,
        alignment=1 # Centered
    )

    section_style = ParagraphStyle(
        'SectionHeader',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        spaceBefore=12,
        spaceAfter=6
    )

    question_style = ParagraphStyle(
        'QuestionText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14
    )
    
    meta_style = ParagraphStyle(
        'MetaText',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#555555")
    )

    # 3. Add Header Section
    story.append(Paragraph(paper_data.get("university_name", "NATIONAL INSTITUTE OF TECHNOLOGY"), title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph(f"End Semester Examination — {paper_data.get('semester', 'Spring 2026')}", sub_title_style))
    story.append(Paragraph(f"<b>Course:</b> {paper_data.get('course_name')} ({paper_data.get('course_code')})", sub_title_style))
    story.append(Spacer(1, 15))
    
    # 4. Add Exam Meta Info (Duration & Max Marks)
    meta_info = [
        [Paragraph(f"<b>Time Allowed:</b> {paper_data.get('duration', '3 Hours')}", question_style), 
         Paragraph(f"<b>Maximum Marks:</b> {paper_data.get('max_marks', '100')}", ParagraphStyle('RightText', parent=question_style, alignment=2))]
    ]
    meta_table = Table(meta_info, colWidths=[260, 260])
    meta_table.setStyle(TableStyle([
        ('LINEBELOW', (0,0), (-1,-1), 1, colors.black),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6)
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 15))

    # 5. Loop Through Sections and Populate Questions
    for section in paper_data.get("sections", []):
        story.append(Paragraph(f"<b>{section['name']}: {section['description']}</b>", section_style))
        story.append(Spacer(1, 6))
        
        for idx, q in enumerate(section.get("questions", [])):
            q_num = idx + 1
            
            # Layout the question text and marks side by side
            q_row = [
                Paragraph(f"Q{q_num}. {q['text']}", question_style),
                Paragraph(f"[{q['marks']} M]", ParagraphStyle('RightText', parent=question_style, alignment=2))
            ]
            
            q_table = Table([q_row], colWidths=[460, 60])
            q_table.setStyle(TableStyle([
                ('VALIGN', (0,0), (-1,-1), 'TOP'),
                ('BOTTOMPADDING', (0,0), (-1,-1), 8)
            ]))
            story.append(q_table)
            
            # If it's the Faculty Copy, append the marking rubric, Bloom level, and CO mapping metadata immediately underneath
            if is_faculty_copy:
                meta_label = f"↳ <b>Mapping:</b> {q.get('co', 'CO1')} | <b>Bloom:</b> {q.get('bloom', 'Understand')} | <b>Difficulty:</b> {q.get('difficulty', 'Medium')}"
                story.append(Paragraph(meta_label, meta_style))
                story.append(Spacer(1, 2))
                
                rubric_items = q.get("rubric", [])
                # Ensure rubric is a list of dicts (LLM sometimes returns a single dict)
                if isinstance(rubric_items, dict):
                    rubric_items = list(rubric_items.values()) if rubric_items else []
                rubric_parts = []
                for r in rubric_items:
                    if isinstance(r, dict):
                        rubric_parts.append(f"{r.get('point', '?')} ({r.get('marks', '?')}M)")
                rubric_text = "↳ <b>Marking Rubric:</b> " + (', '.join(rubric_parts) if rubric_parts else 'See attached scheme')
                story.append(Paragraph(rubric_text, meta_style))
                story.append(Spacer(1, 8))

    # 6. Build PDF File
    doc.build(story)
    print(f"🎉 PDF generated successfully: {filename}")

if __name__ == "__main__":
    # Mock data structured exactly like our database configurations and LangGraph engine outputs
    mock_paper = {
        "university_name": "SMART ENGINEERING UNIVERSITY",
        "course_name": "Artificial Intelligence",
        "course_code": "CS-401",
        "semester": "Semester VI",
        "duration": "3 Hours",
        "max_marks": 100,
        "sections": [
            {
                "name": "SECTION A",
                "description": "Answer all questions. Each question carries 5 marks.",
                "questions": [
                    {
                        "text": "Compare and contrast Depth-First Search (DFS) and Breadth-First Search (BFS) in terms of time and space complexity.",
                        "marks": 5,
                        "co": "CO1",
                        "bloom": "Analyze",
                        "difficulty": "Medium",
                        "rubric": [{"point": "DFS vs BFS definition", "marks": 2}, {"point": "Complexity comparison Table", "marks": 3}]
                    }
                ]
            },
            {
                "name": "SECTION B",
                "description": "Answer any two questions. Each question carries 15 marks.",
                "questions": [
                    {
                        "text": "Trace the execution of the A* Search Algorithm step-by-step on a graph with 5 nodes, showing the updates to the open and closed lists using a heuristic function.",
                        "marks": 15,
                        "co": "CO2",
                        "bloom": "Apply",
                        "difficulty": "Hard",
                        "rubric": [{"point": "Admissibility rule explanation", "marks": 3}, {"point": "Correct graph tracing", "marks": 8}, {"point": "Final shortest path sequence", "marks": 4}]
                    }
                ]
            }
        ]
    }

    # Generate Student Version
    generate_exam_paper("Exam_Paper_Student.pdf", mock_paper, is_faculty_copy=False)
    # Generate Faculty Version
    generate_exam_paper("Exam_Paper_Faculty.pdf", mock_paper, is_faculty_copy=True)
