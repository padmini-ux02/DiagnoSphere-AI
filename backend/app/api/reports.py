import io
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.database_models import User, Prediction
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/pdf/{prediction_id}")
def generate_pdf_report(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    pred = db.query(Prediction).filter(
        Prediction.id == prediction_id,
        Prediction.user_id == current_user.id
    ).first()
    
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction record not found.")
        
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )
    
    styles = getSampleStyleSheet()
    
    # Custom Styles for Premium medical look
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=colors.HexColor('#0f172a'),
        spaceAfter=15
    )
    
    section_title = ParagraphStyle(
        'SecTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#0284c7'),
        spaceBefore=15,
        spaceAfter=10
    )
    
    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#334155')
    )
    
    bullet_style = ParagraphStyle(
        'BulletCustom',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#334155'),
        leftIndent=15,
        spaceBefore=3
    )

    story = []
    
    # Header Banner - Clinic Letterhead style
    letterhead_data = [
        [Paragraph("<b>DIAGNOSPHERE AI CLINICAL DIAGNOSTIC SYSTEMS</b>", ParagraphStyle('LH_Title', fontName='Helvetica-Bold', fontSize=15, leading=17, textColor=colors.HexColor('#0f5132'))),
         Paragraph("<i>HIPAA Secure Patient Portal Assessor</i>", ParagraphStyle('LH_Sub', fontName='Helvetica-Oblique', fontSize=8, leading=10, textColor=colors.HexColor('#4b5563'), alignment=2))]
    ]
    letterhead_table = Table(letterhead_data, colWidths=[350, 180])
    letterhead_table.setStyle(TableStyle([
        ('LINEBELOW', (0,0), (-1,-1), 1.5, colors.HexColor('#b45309')),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(letterhead_table)
    story.append(Spacer(1, 15))
    
    # Patient & Report Meta Table
    meta_data = [
        ["Patient Name:", current_user.full_name or "N/A", "Report Date:", pred.created_at.strftime("%Y-%m-%d %H:%M")],
        ["Patient Email:", current_user.email, "Diagnostic Target:", pred.disease_type.upper().replace("_", " ")],
        ["Record ID:", f"MP-{pred.id:06d}", "Confidence Score:", f"{pred.confidence_score}%"]
    ]
    meta_table = Table(meta_data, colWidths=[110, 180, 110, 130])
    meta_table.setStyle(TableStyle([
        ('TEXTCOLOR', (0,0), (-1,-1), colors.HexColor('#1c1917')),
        ('FONTNAME', (0,0), (-1,-1), 'Helvetica'),
        ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
        ('FONTNAME', (2,0), (2,-1), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,-1), 10),
        ('PADDING', (0,0), (-1,-1), 7),
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#fdfbf7')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e7e5e4')),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 15))
    
    # Prediction Probability Dashboard Card
    severity_colors = {
        "Low": colors.HexColor("#0f5132"),      # Deep forest green
        "Moderate": colors.HexColor("#b45309"), # Gold bronze
        "High": colors.HexColor("#c2410c"),     # Warm orange
        "Critical": colors.HexColor("#9f1239")  # Rose burgundy
    }
    sev_color = severity_colors.get(pred.severity_level, colors.HexColor("#0f5132"))
    
    # Prediction Probability Dashboard Card Style definitions
    dash_header_style = ParagraphStyle(
        'DashHeader',
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=11,
        textColor=colors.HexColor('#0f5132'),
        alignment=1
    )
    dash_score_style = ParagraphStyle(
        'DashScore',
        fontName='Helvetica-Bold',
        fontSize=28,
        leading=32,
        textColor=colors.HexColor('#1c1917'),
        alignment=1
    )
    dash_sev_style = ParagraphStyle(
        'DashSeverity',
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=sev_color,
        alignment=1
    )
    
    prob_data = [
        [Paragraph("Calculated Disease Probability", dash_header_style), Paragraph("Diagnostic Severity Level", dash_header_style)],
        [Paragraph(f"{pred.risk_score}%", dash_score_style), Paragraph(pred.severity_level, dash_sev_style)]
    ]
    prob_table = Table(prob_data, colWidths=[265, 265])
    prob_table.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#fcfaf2')),
        ('PADDING', (0,0), (-1,-1), 14),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#e7e5e4')),
        ('LINEBEFORE', (1,0), (1,-1), 0.8, colors.HexColor('#e7e5e4')),
    ]))
    story.append(prob_table)
    story.append(Spacer(1, 15))
    
    # Input Features Table
    story.append(Paragraph("Patient Diagnostic Biomarkers", section_title))
    input_rows = []
    # Display in columns
    input_items = list(pred.inputs.items())
    for i in range(0, len(input_items), 2):
        col1_key, col1_val = input_items[i]
        col2_key, col2_val = input_items[i+1] if i+1 < len(input_items) else ("", "")
        
        # Format keys nicely
        col1_disp = col1_key.replace("Mean", " Mean")
        col2_disp = col2_key.replace("Mean", " Mean") if col2_key else ""
        
        input_rows.append([col1_disp, str(col1_val), col2_disp, str(col2_val)])
        
    input_table = Table(input_rows, colWidths=[180, 85, 180, 85])
    input_table.setStyle(TableStyle([
        ('TEXTCOLOR', (0,0), (-1,-1), colors.HexColor('#1c1917')),
        ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
        ('FONTNAME', (2,0), (2,-1), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,-1), 9),
        ('PADDING', (0,0), (-1,-1), 5),
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#fcfbf9')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e7e5e4')),
    ]))
    story.append(input_table)
    story.append(Spacer(1, 15))
    
    # SHAP Explainable AI Table
    if pred.shap_values:
        story.append(Paragraph("Explainable AI (XAI) Biomarker Diagnostics", section_title))
        story.append(Paragraph("The table below details how individual clinical parameters influenced this patient's risk calculation. Positive (+) values indicate risk-increasing parameters, while negative (-) values indicate risk-reducing factors.", body_style))
        story.append(Spacer(1, 8))
        
        shap_rows = [["Biomarker", "Influence Weight", "Risk Contribution"]]
        # Sort by absolute SHAP value descending
        sorted_shap = sorted(pred.shap_values.items(), key=lambda x: abs(x[1]), reverse=True)
        for key, val in sorted_shap:
            direction = "Risk Increaser (+)" if val >= 0 else "Risk Decreaser (-)"
            val_str = f"+{val:.4f}" if val >= 0 else f"{val:.4f}"
            shap_rows.append([key.replace("Mean", " Mean"), val_str, direction])
            
        shap_table = Table(shap_rows, colWidths=[200, 130, 200])
        # Color the rows according to positive/negative values
        t_style = [
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#fcfaf2')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.HexColor('#0f5132')),
            ('PADDING', (0,0), (-1,-1), 5),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e7e5e4')),
            ('FONTSIZE', (0,0), (-1,-1), 9),
        ]
        for idx, (key, val) in enumerate(sorted_shap, start=1):
            if val >= 0:
                t_style.append(('TEXTCOLOR', (1, idx), (2, idx), colors.HexColor('#9f1239'))) # dark burgundy
            else:
                t_style.append(('TEXTCOLOR', (1, idx), (2, idx), colors.HexColor('#0f5132'))) # forest green
        
        shap_table.setStyle(TableStyle(t_style))
        story.append(shap_table)
        story.append(Spacer(1, 15))

    # Clinical Recommendations
    story.append(Paragraph("Personalized Preventive Recommendations", section_title))
    for rec in pred.recommendations or []:
        story.append(Paragraph(f"• {rec}", bullet_style))
    if not pred.recommendations:
        story.append(Paragraph("No specific warning indicators observed. Maintain standard health protocols.", bullet_style))
    story.append(Spacer(1, 20))
    
    # Disclaimer
    story.append(Paragraph("<b>Disclaimer:</b> This diagnostic prediction report is generated by an Artificial Intelligence system and is intended strictly for clinical evaluation assistance. It does not replace professional medical diagnosis, advice, or treatment. Please discuss these results with your doctor.", ParagraphStyle('D', parent=body_style, fontSize=7.5, leading=11, textColor=colors.HexColor('#78716c'), spaceBefore=20)))

    doc.build(story)
    buffer.seek(0)
    
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=diagnosphere_report_{pred.id}.pdf"}
    )

@router.get("/excel/export")
def export_excel_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    preds = db.query(Prediction).filter(
        Prediction.user_id == current_user.id
    ).order_by(Prediction.created_at.desc()).all()
    
    if not preds:
        raise HTTPException(status_code=400, detail="No prediction records to export.")
        
    data = []
    for p in preds:
        row = {
            "Prediction ID": f"DS-{p.id:06d}",
            "Date": p.created_at.strftime("%Y-%m-%d %H:%M"),
            "Disease Type": p.disease_type.upper().replace("_", " "),
            "Probability (%)": p.risk_score,
            "Severity Level": p.severity_level,
            "Confidence Score (%)": p.confidence_score,
        }
        
        # Unpack inputs
        for k, v in p.inputs.items():
            row[f"Input: {k}"] = v
            
        data.append(row)
        
    df = pd.DataFrame(data)
    
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name="Prediction History")
        
    output.seek(0)
    
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=diagnosphere_history_export.xlsx"}
    )
