"""
Generates a clean, simple, and easy-to-read architecture diagram for StudyGuard AI.
Uses simple everyday language without heavy jargon, while maintaining a professional
IEEE/academic flowchart look (no AI cartoon icons, no glossy clip-art).
Outputs 300 DPI PNG and vector PDF.
"""

from pathlib import Path
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch

# Configure clean, simple typography
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['Arial', 'Helvetica', 'DejaVu Sans']

# Canvas: 9 inches wide by 12 inches high
fig, ax = plt.subplots(figsize=(9, 12), dpi=300)
fig.patch.set_facecolor('#FFFFFF')
ax.set_facecolor('#FFFFFF')

ax.set_xlim(0, 100)
ax.set_ylim(0, 125)
ax.axis('off')

# Simple, professional color palette
BORDER_COLOR = '#334155'     # Slate 700 (clean, crisp dark line)
BOX_BG_DEFAULT = '#FFFFFF'   # Pure White
BOX_BG_DATA = '#F8FAFC'      # Very light slate tint
BOX_BG_MODEL = '#F0F9FF'     # Soft clean sky tint for model
BOX_BG_SUCCESS = '#F0FDF4'   # Soft clean mint tint for success
TEXT_TITLE = '#0F172A'       # Slate 900
TEXT_BODY = '#475569'        # Slate 600
ARROW_COLOR = '#1E293B'      # Dark crisp arrow

def draw_simple_box(ax, x, y, w, h, title, points, bg=BOX_BG_DEFAULT, border=BORDER_COLOR, title_col=TEXT_TITLE):
    """Draws a clean, rounded technical box with clear, simple bullet points."""
    box = FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.2,rounding_size=0.8",
        linewidth=1.2,
        edgecolor=border,
        facecolor=bg,
        zorder=2
    )
    ax.add_patch(box)
    
    # Title
    ax.text(
        x + w / 2, y + h - 1.5,
        title,
        ha='center', va='top',
        fontsize=10, fontweight='bold',
        color=title_col,
        zorder=3
    )
    
    # Body points
    curr_y = y + h - 3.5
    for pt in points:
        ax.text(
            x + w / 2, curr_y,
            pt,
            ha='center', va='top',
            fontsize=8.2,
            color=TEXT_BODY,
            zorder=3
        )
        curr_y -= 1.6

def draw_arrow(ax, start_x, start_y, end_x, end_y, label=None):
    """Draws a crisp, standard technical flowchart arrow."""
    arrow = patches.FancyArrowPatch(
        (start_x, start_y), (end_x, end_y),
        arrowstyle="-|>,head_width=3.5,head_length=5",
        linewidth=1.2,
        color=ARROW_COLOR,
        zorder=4
    )
    ax.add_patch(arrow)
    if label:
        mid_x = (start_x + end_x) / 2
        mid_y = (start_y + end_y) / 2
        ax.text(
            mid_x + 1.2, mid_y,
            label,
            ha='left', va='center',
            fontsize=7.5, fontweight='bold',
            color='#0369A1',
            bbox=dict(boxstyle="square,pad=0.15", fc="white", ec="none", alpha=0.9),
            zorder=5
        )

# ==============================================================================
# HEADER
# ==============================================================================
ax.text(50, 122, "StudyGuard AI: System Workflow", 
        ha='center', va='center', fontsize=13, fontweight='bold', color=TEXT_TITLE)
ax.text(50, 119.5, "Early Student Dropout Prediction & Intervention Framework", 
        ha='center', va='center', fontsize=8.5, style='italic', color=TEXT_BODY)

ax.plot([15, 85], [118, 118], color='#CBD5E1', linewidth=1.0)

# ==============================================================================
# STAGE 1: INPUT DATA
# ==============================================================================
draw_simple_box(
    ax, x=8, y=105, w=39, h=10.5,
    title="Academic Data",
    points=[
        "Semester 1 & 2 course grades",
        "Enrolled vs approved subjects",
        "Tuition payment & fee status"
    ],
    bg='#F8FAFC'
)

draw_simple_box(
    ax, x=53, y=105, w=39, h=10.5,
    title="Behavioral Data",
    points=[
        "Online course material views",
        "Raised hands in class discussions",
        "Attendance and absence records"
    ],
    bg='#F8FAFC'
)

# ==============================================================================
# STAGE 2: DATA PREPARATION
# ==============================================================================
draw_arrow(ax, 27.5, 105, 27.5, 99.5)
draw_arrow(ax, 72.5, 105, 72.5, 99.5)

draw_simple_box(
    ax, x=8, y=89, w=39, h=10.5,
    title="Academic Preprocessing",
    points=[
        "Clean and format student data",
        "Set target: Dropout (1) vs Safe (0)",
        "Scale grades and credit scores"
    ]
)

draw_simple_box(
    ax, x=53, y=89, w=39, h=10.5,
    title="Behavioral Analytics",
    points=[
        "Calculate student engagement score",
        "Flag low attendance (>7 days absent)",
        "Measure classroom activity rate"
    ]
)

# ==============================================================================
# STAGE 3: MERGED FEATURES
# ==============================================================================
draw_arrow(ax, 27.5, 89, 27.5, 84)
draw_arrow(ax, 72.5, 89, 72.5, 84)

ax.plot([27.5, 50], [84, 84], color=ARROW_COLOR, linewidth=1.2)
ax.plot([72.5, 50], [84, 84], color=ARROW_COLOR, linewidth=1.2)
draw_arrow(ax, 50, 84, 50, 80)

draw_simple_box(
    ax, x=15, y=71.5, w=70, h=8.5,
    title="Combined Feature Set",
    points=[
        "Combines academic performance + behavioral activity",
        "Creates a complete 360-degree profile for each student"
    ],
    bg='#F8FAFC'
)

# ==============================================================================
# STAGE 4: MACHINE LEARNING MODEL
# ==============================================================================
draw_arrow(ax, 50, 71.5, 50, 66)

draw_simple_box(
    ax, x=15, y=57.5, w=70, h=8.5,
    title="XGBoost Prediction Model",
    points=[
        "Trained on combined academic and behavioral features",
        "Learns patterns of students who struggled in the past"
    ],
    bg=BOX_BG_MODEL, border='#0284C7', title_col='#0369A1'
)

# ==============================================================================
# STAGE 5: PREDICTION RESULT
# ==============================================================================
draw_arrow(ax, 50, 57.5, 50, 52)

draw_simple_box(
    ax, x=15, y=43.5, w=70, h=8.5,
    title="Dropout Risk Prediction",
    points=[
        "Calculates dropout risk probability (0% to 100%)",
        "Classifies student: At Risk (1) vs Normal Standing (0)"
    ]
)

# ==============================================================================
# STAGE 6: EXPLAINABILITY (SHAP)
# ==============================================================================
draw_arrow(ax, 50, 43.5, 50, 38)

draw_simple_box(
    ax, x=15, y=29.5, w=70, h=8.5,
    title="SHAP Explainability (Why is the student at risk?)",
    points=[
        "Shows the exact reasons behind each prediction",
        "Identifies key problems (e.g. failing exams, missing classes)"
    ]
)

# ==============================================================================
# STAGE 7: EARLY INTERVENTION
# ==============================================================================
draw_arrow(ax, 50, 29.5, 50, 24)

draw_simple_box(
    ax, x=15, y=15.5, w=70, h=8.5,
    title="Early Intervention & Counseling Support",
    points=[
        "Prioritizes high-risk students who need urgent help",
        "Assigns counselors, tutoring support, and study plans"
    ],
    bg=BOX_BG_SUCCESS, border='#16A34A', title_col='#15803D'
)

# ==============================================================================
# STAGE 8: FINAL OUTCOME
# ==============================================================================
draw_arrow(ax, 50, 15.5, 50, 10.5)

draw_simple_box(
    ax, x=22, y=3.5, w=56, h=7.0,
    title="Improved Student Retention",
    points=[
        "Students get help before failing exams",
        "Higher graduation rates and better academic success"
    ],
    bg='#F8FAFC', border='#64748B'
)

# Save files
output_dir = Path(r"C:\Users\victus\OneDrive\studyguard\docs\figures")
output_dir.mkdir(parents=True, exist_ok=True)

png_path = output_dir / "studyguard_workflow_simple.png"
pdf_path = output_dir / "studyguard_workflow_simple.pdf"

plt.savefig(png_path, dpi=300, bbox_inches='tight', facecolor='#FFFFFF')
plt.savefig(pdf_path, dpi=300, bbox_inches='tight', facecolor='#FFFFFF')

# Copy to artifact directory
artifact_dir = Path(r"C:\Users\victus\.gemini\antigravity\brain\5db5957f-5c5f-4e98-8e38-19179ad9270c")
artifact_dir.mkdir(parents=True, exist_ok=True)
plt.savefig(artifact_dir / "studyguard_workflow_simple.png", dpi=300, bbox_inches='tight', facecolor='#FFFFFF')
plt.close()

print("Simple Academic Diagram Generated Successfully:")
print(f"  -> PNG: {png_path.resolve()}")
print(f"  -> PDF: {pdf_path.resolve()}")
