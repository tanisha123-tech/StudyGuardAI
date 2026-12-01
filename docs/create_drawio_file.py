"""
Generates an official, editable Draw.io (.drawio / .xml) diagram file
for StudyGuard AI. When opened in draw.io / diagrams.net, all boxes,
arrows, text, and styles are fully editable.
"""

from pathlib import Path
import html

def escape(s):
    return html.escape(s)

def generate_drawio_xml():
    xml_content = """<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" modified="2026-10-21T16:15:00.000Z" agent="Mozilla/5.0" version="24.0.0" type="device">
  <diagram id="studyguard-workflow" name="StudyGuard AI Workflow">
    <mxGraphModel dx="1200" dy="1400" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="850" pageHeight="1100" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />

        <!-- Title Block -->
        <mxCell id="title" value="&lt;b style=&quot;font-size: 16px;&quot;&gt;StudyGuard AI: System Workflow&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 11px; color: #64748b;&quot;&gt;Early Student Dropout Prediction &amp;amp; Intervention Framework&lt;/span&gt;" style="text;html=1;align=center;verticalAlign=middle;resizable=0;points=[];autosize=1;strokeColor=none;fillColor=none;" vertex="1" parent="1">
          <mxGeometry x="240" y="20" width="370" height="40" as="geometry" />
        </mxCell>

        <!-- STAGE 1: DATA INPUT -->
        <!-- Box: Academic Data -->
        <mxCell id="box_acad_data" value="&lt;b style=&quot;font-size: 13px;&quot;&gt;Academic Data&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Semester 1 &amp;amp; 2 course grades&lt;br&gt;• Enrolled vs approved subjects&lt;br&gt;• Tuition payment &amp;amp; fee status&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#f8fafc;strokeColor=#334155;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="80" y="80" width="300" height="80" as="geometry" />
        </mxCell>

        <!-- Box: Behavioral Data -->
        <mxCell id="box_beh_data" value="&lt;b style=&quot;font-size: 13px;&quot;&gt;Behavioral Data&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Online course material views&lt;br&gt;• Raised hands in class discussions&lt;br&gt;• Attendance &amp;amp; absence records&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#f8fafc;strokeColor=#334155;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="470" y="80" width="300" height="80" as="geometry" />
        </mxCell>

        <!-- STAGE 2: PREPROCESSING -->
        <!-- Box: Academic Preprocessing -->
        <mxCell id="box_acad_prep" value="&lt;b style=&quot;font-size: 13px;&quot;&gt;Academic Preprocessing&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Clean and format student data&lt;br&gt;• Set target: Dropout (1) vs Safe (0)&lt;br&gt;• Scale grades and credit scores&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#ffffff;strokeColor=#334155;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="80" y="200" width="300" height="80" as="geometry" />
        </mxCell>

        <!-- Box: Behavioral Analytics -->
        <mxCell id="box_beh_prep" value="&lt;b style=&quot;font-size: 13px;&quot;&gt;Behavioral Analytics&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Calculate student engagement score&lt;br&gt;• Flag low attendance (&amp;gt;7 days absent)&lt;br&gt;• Measure classroom activity rate&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#ffffff;strokeColor=#334155;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="470" y="200" width="300" height="80" as="geometry" />
        </mxCell>

        <!-- STAGE 3: COMBINED FEATURES -->
        <mxCell id="box_combined" value="&lt;b style=&quot;font-size: 13px;&quot;&gt;Combined Feature Set&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Combines academic performance + behavioral activity&lt;br&gt;• Creates a complete 360-degree profile for each student&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#f8fafc;strokeColor=#334155;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="175" y="320" width="500" height="70" as="geometry" />
        </mxCell>

        <!-- STAGE 4: XGBOOST MODEL -->
        <mxCell id="box_model" value="&lt;b style=&quot;font-size: 13px; color: #0369a1;&quot;&gt;XGBoost Prediction Model&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Trained on combined academic and behavioral features&lt;br&gt;• Learns patterns of students who struggled in the past&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#f0f9ff;strokeColor=#0284c7;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="175" y="425" width="500" height="70" as="geometry" />
        </mxCell>

        <!-- STAGE 5: RISK PREDICTION -->
        <mxCell id="box_pred" value="&lt;b style=&quot;font-size: 13px;&quot;&gt;Dropout Risk Prediction&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Calculates dropout risk probability (0% to 100%)&lt;br&gt;• Classifies student: At Risk (1) vs Normal Standing (0)&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#ffffff;strokeColor=#334155;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="175" y="530" width="500" height="70" as="geometry" />
        </mxCell>

        <!-- STAGE 6: SHAP EXPLAINABILITY -->
        <mxCell id="box_shap" value="&lt;b style=&quot;font-size: 13px;&quot;&gt;SHAP Explainability (Why is the student at risk?)&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Shows the exact reasons behind each prediction&lt;br&gt;• Identifies key problems (e.g. failing exams, missing classes)&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#ffffff;strokeColor=#334155;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="175" y="635" width="500" height="70" as="geometry" />
        </mxCell>

        <!-- STAGE 7: EARLY INTERVENTION -->
        <mxCell id="box_intervention" value="&lt;b style=&quot;font-size: 13px; color: #15803d;&quot;&gt;Early Intervention &amp;amp; Counseling Support&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Prioritizes high-risk students who need urgent help&lt;br&gt;• Assigns counselors, tutoring support, and study plans&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#f0fdf4;strokeColor=#16a34a;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="175" y="740" width="500" height="70" as="geometry" />
        </mxCell>

        <!-- STAGE 8: IMPROVED RETENTION -->
        <mxCell id="box_outcome" value="&lt;b style=&quot;font-size: 13px;&quot;&gt;Improved Student Retention&lt;/b&gt;&lt;br&gt;&lt;span style=&quot;font-size: 10px; color: #475569;&quot;&gt;• Students get help before failing exams&lt;br&gt;• Higher graduation rates and better academic success&lt;/span&gt;" style="rounded=1;whiteSpace=wrap;html=1;arcSize=10;fillColor=#f8fafc;strokeColor=#64748b;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontColor=#0f172a;align=center;" vertex="1" parent="1">
          <mxGeometry x="225" y="845" width="400" height="65" as="geometry" />
        </mxCell>

        <!-- CONNECTING ARROWS -->
        <!-- Arrow 1: Acad Data -> Acad Prep -->
        <mxCell id="arrow_1" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#1e293b;strokeWidth=1.5;endArrow=classic;endFill=1;" edge="1" parent="1" source="box_acad_data" target="box_acad_prep">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Arrow 2: Beh Data -> Beh Prep -->
        <mxCell id="arrow_2" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#1e293b;strokeWidth=1.5;endArrow=classic;endFill=1;" edge="1" parent="1" source="box_beh_data" target="box_beh_prep">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Arrow 3: Acad Prep -> Combined -->
        <mxCell id="arrow_3" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#1e293b;strokeWidth=1.5;endArrow=classic;endFill=1;entryX=0.25;entryY=0;entryDx=0;entryDy=0;" edge="1" parent="1" source="box_acad_prep" target="box_combined">
          <mxGeometry relative="1" as="geometry">
            <Array as="points">
              <mxPoint x="230" y="300" />
              <mxPoint x="300" y="300" />
            </Array>
          </mxGeometry>
        </mxCell>

        <!-- Arrow 4: Beh Prep -> Combined -->
        <mxCell id="arrow_4" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#1e293b;strokeWidth=1.5;endArrow=classic;endFill=1;entryX=0.75;entryY=0;entryDx=0;entryDy=0;" edge="1" parent="1" source="box_beh_prep" target="box_combined">
          <mxGeometry relative="1" as="geometry">
            <Array as="points">
              <mxPoint x="620" y="300" />
              <mxPoint x="550" y="300" />
            </Array>
          </mxGeometry>
        </mxCell>

        <!-- Arrow 5: Combined -> Model -->
        <mxCell id="arrow_5" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#1e293b;strokeWidth=1.5;endArrow=classic;endFill=1;" edge="1" parent="1" source="box_combined" target="box_model">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Arrow 6: Model -> Prediction -->
        <mxCell id="arrow_6" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#1e293b;strokeWidth=1.5;endArrow=classic;endFill=1;" edge="1" parent="1" source="box_model" target="box_pred">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Arrow 7: Prediction -> SHAP -->
        <mxCell id="arrow_7" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#1e293b;strokeWidth=1.5;endArrow=classic;endFill=1;" edge="1" parent="1" source="box_pred" target="box_shap">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Arrow 8: SHAP -> Intervention -->
        <mxCell id="arrow_8" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#1e293b;strokeWidth=1.5;endArrow=classic;endFill=1;" edge="1" parent="1" source="box_shap" target="box_intervention">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

        <!-- Arrow 9: Intervention -> Outcome -->
        <mxCell id="arrow_9" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#1e293b;strokeWidth=1.5;endArrow=classic;endFill=1;" edge="1" parent="1" source="box_intervention" target="box_outcome">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>

      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
"""
    return xml_content

output_dir = Path(r"C:\Users\victus\OneDrive\studyguard\docs\figures")
output_dir.mkdir(parents=True, exist_ok=True)

drawio_file = output_dir / "studyguard_workflow.drawio"
xml_str = generate_drawio_xml()

with open(drawio_file, "w", encoding="utf-8") as f:
    f.write(xml_str)

# Also write to artifacts directory
artifact_dir = Path(r"C:\Users\victus\.gemini\antigravity\brain\5db5957f-5c5f-4e98-8e38-19179ad9270c")
with open(artifact_dir / "studyguard_workflow.drawio", "w", encoding="utf-8") as f:
    f.write(xml_str)

print(f"Official Draw.io File Created Successfully:")
print(f"  -> File: {drawio_file.resolve()}")
