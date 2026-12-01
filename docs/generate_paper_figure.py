"""
Script to generate an ultra-clean, publication-ready IEEE/ACM conference architecture diagram
for StudyGuard AI. Avoids cartoon icons, pastel buttons, and AI-generator artifacts.
Outputs 300 DPI PNG and vector PDF.
"""

from pathlib import Path
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch

# Configure publication-grade styling
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['DejaVu Sans', 'Arial', 'Helvetica']
plt.rcParams['mathtext.fontset'] = 'dejavusans'

# Setup canvas (Width: 10 inches, Height: 13.8 inches for crisp vertical flow)
fig, ax = plt.subplots(figsize=(10, 13.8), dpi=300)
fig.patch.set_facecolor('#FFFFFF')
ax.set_facecolor('#FFFFFF')

# Set coordinate bounds
ax.set_xlim(0, 100)
ax.set_ylim(0, 138)
ax.axis('off')

# Styling constants - Academic IEEE/ACM Palette
COLOR_BG_DATA = '#F8FAFC'      # Clean Slate tint
COLOR_BG_CARD = '#FFFFFF'      # Pure White
COLOR_BG_HIGHLIGHT = '#F0FDF4' # Subtle Green for outcome
COLOR_BORDER_DARK = '#1E293B'  # Slate 800
COLOR_BORDER_MUTED = '#475569' # Slate 600
COLOR_PRIMARY_NAVY = '#0F172A' # Slate 900
COLOR_TEXT_MAIN = '#0F172A'    # Black/Slate 900
COLOR_TEXT_MUTED = '#334155'   # Slate 700
ARROW_COLOR = '#1E293B'        # Slate 800

def draw_academic_box(ax, x, y, w, h, title, subtitle_lines, bg_color='#FFFFFF', border_color='#334155', title_color='#0F172A'):
    """Draws a clean, publication-standard technical block."""
    box = FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.2,rounding_size=1.0",
        linewidth=1.2,
        edgecolor=border_color,
        facecolor=bg_color,
        zorder=2
    )
    ax.add_patch(box)
    
    # Title
    ax.text(
        x + w / 2, y + h - 1.8,
        title,
        ha='center', va='top',
        fontsize=9.5, fontweight='bold',
        color=title_color,
        zorder=3
    )
    
    # Subtitle lines
    line_y = y + h - 3.8
    for line in subtitle_lines:
        ax.text(
            x + w / 2, line_y,
            line,
            ha='center', va='top',
            fontsize=7.8,
            color=COLOR_TEXT_MUTED,
            zorder=3
        )
        line_y -= 1.65

def draw_arrow(ax, start_x, start_y, end_x, end_y, label=None):
    """Draws crisp technical flowchart arrow."""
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
            fontsize=7.2, fontweight='bold',
            color='#1E3A8A',
            bbox=dict(boxstyle="square,pad=0.15", fc="white", ec="none", alpha=0.9),
            zorder=5
        )

# ==============================================================================
# FIGURE TITLE & METADATA
# ==============================================================================
ax.text(50, 134.5, "STUDYGUARD AI: SYSTEM ARCHITECTURE & DATA FLOW", 
        ha='center', va='center', fontsize=12.5, fontweight='bold', color=COLOR_PRIMARY_NAVY)
ax.text(50, 132.0, "Explainable Multimodal Machine Learning Framework for Student Dropout Triage", 
        ha='center', va='center', fontsize=8.5, style='italic', color=COLOR_TEXT_MUTED)

# Section line
ax.plot([8, 92], [130.5, 130.5], color='#CBD5E1', linewidth=1.0)

# ==============================================================================
# STAGE 1: DATA INTAKE (Parallel Streams)
# ==============================================================================
draw_academic_box(
    ax, x=6, y=116, w=41, h=12,
    title="ACADEMIC DATASET STREAM (SIS)",
    subtitle_lines=[
        r"Feature Dimension: $x_{acad} \in \mathbb{R}^{35}$  ($N = 4,424$ cohorts)",
        "Demographics: Age at Enrollment, Gender, Marital Status",
        "Socioeconomic: Debtor Status, Tuition Fee Timeliness",
        "Curricular Units: Sem 1 & 2 Enrolled, Approved, Grades"
    ],
    bg_color='#F8FAFC', border_color='#334155'
)

draw_academic_box(
    ax, x=53, y=116, w=41, h=12,
    title="LMS TELEMETRY STREAM",
    subtitle_lines=[
        r"Feature Dimension: $x_{beh} \in \mathbb{R}^{12}$  (LMS digital logs)",
        "Active Questioning: Raised Hands Telemetry",
        "Resource Interaction: Visited Materials, Content Hits",
        "Engagement: Discussion Group Posts, Announcement Views",
        "Attendance Logs: Chronic Absenteeism Flag (>7 Days)"
    ],
    bg_color='#F8FAFC', border_color='#334155'
)

# ==============================================================================
# STAGE 2: PREPROCESSING & ANALYTICS
# ==============================================================================
draw_arrow(ax, 26.5, 116, 26.5, 110)
draw_arrow(ax, 73.5, 116, 73.5, 110)

draw_academic_box(
    ax, x=6, y=98, w=41, h=12,
    title="DATA PREPROCESSING & ENCODING",
    subtitle_lines=[
        r"Target Binarization: $y \in \{0, 1\}$ (1: Dropout, 0: Retained)",
        "Deterministic Categorical & Ordinal Label Encoding",
        "Stratified Performance Tier Mapping (L, M, H)",
        r"StandardScaler Transformation: $\tilde{x} = (x - \mu) / \sigma$"
    ],
    bg_color='#FFFFFF', border_color='#334155'
)

draw_academic_box(
    ax, x=53, y=98, w=41, h=12,
    title="BEHAVIORAL RISK ANALYTICS MODULE",
    subtitle_lines=[
        r"Engagement: $ES = (0.30H + 0.40V + 0.20A + 0.10D) / 100 \in [0, 1]$",
        r"Behavioral Risk Score: $BRS = 1.0 - ES \in [0, 1]$",
        r"Academic Pass Ratio: $APR = 0.5(Appr_1/Enr_1 + Appr_2/Enr_2)$",
        r"Academic Deficit Index: $AD = 1.0 - APR \in [0, 1]$"
    ],
    bg_color='#FFFFFF', border_color='#334155'
)

# ==============================================================================
# STAGE 3: MULTIMODAL FEATURE FUSION
# ==============================================================================
draw_arrow(ax, 26.5, 98, 26.5, 92)
draw_arrow(ax, 73.5, 98, 73.5, 92)

ax.plot([26.5, 50], [92, 92], color=ARROW_COLOR, linewidth=1.2)
ax.plot([73.5, 50], [92, 92], color=ARROW_COLOR, linewidth=1.2)
draw_arrow(ax, 50, 92, 50, 88, label="Multimodal Concatenation")

draw_academic_box(
    ax, x=8, y=78, w=84, h=10,
    title="MULTIMODAL FEATURE FUSION & LINKAGE LAYER",
    subtitle_lines=[
        r"Fused Representation: $\mathbf{x} = [\mathbf{x}_{acad}^\top, \mathbf{x}_{beh}^\top]^\top \in \mathbb{R}^{48}$",
        "Stratified Empirical Linkage (Observable 1st-Sem Tier & Gender; Zero Target Leakage)",
        "Engineered Indicator: Integrated Risk Index = 50(1 - APR) + 0.35(BRS) + 15(Absence)"
    ],
    bg_color='#F8FAFC', border_color='#1E293B'
)

# ==============================================================================
# STAGE 4: CLASSIFIER
# ==============================================================================
draw_arrow(ax, 50, 78, 50, 72)

draw_academic_box(
    ax, x=8, y=62, w=84, h=10,
    title="MULTIMODAL GRADIENT-BOOSTED DECISION TREES (XGBOOST)",
    subtitle_lines=[
        r"Model Specification: 120 Estimators, Max Depth = 5, Subsample = 0.85, ColSample = 0.85",
        r"Objective: $\mathcal{L}^{(t)} = \sum l(y_i, \hat{y}_i^{(t-1)} + f_t(\mathbf{x}_i)) + \gamma T + \frac{1}{2}\lambda \sum w_j^2$",
        r"5-Fold Stratified CV Benchmark: Accuracy 87.41% $\pm$ 1.10%, ROC-AUC 0.9233 $\pm$ 0.0095"
    ],
    bg_color='#FFFFFF', border_color='#1E3A8A', title_color='#1E3A8A'
)

# ==============================================================================
# STAGE 5: CALIBRATED INFERENCE & YOUDEN'S J
# ==============================================================================
draw_arrow(ax, 50, 62, 50, 56)

draw_academic_box(
    ax, x=8, y=46, w=84, h=10,
    title="CALIBRATED INFERENCE & YOUDEN'S J THRESHOLD DERIVATION",
    subtitle_lines=[
        r"Calibrated Dropout Probability: $\hat{P}(y = 1 \mid \mathbf{x}) = \sigma(\sum f_k(\mathbf{x})) \in [0, 1]$",
        r"Optimal Decision Threshold: $\tau^* = \arg\max_{\tau} [Sensitivity(\tau) + Specificity(\tau) - 1] = 0.3565$",
        r"Performance at $\tau^* = 0.3565$: Recall = 86.62% (vs 78.17% at 0.50), False Negatives reduced 62 $\rightarrow$ 38"
    ],
    bg_color='#F8FAFC', border_color='#334155'
)

# ==============================================================================
# STAGE 6: TREESHAP EXPLAINABILITY
# ==============================================================================
draw_arrow(ax, 50, 46, 50, 40)

draw_academic_box(
    ax, x=8, y=30, w=84, h=10,
    title="TREESHAP LOCAL & GLOBAL EXPLAINABILITY ENGINE",
    subtitle_lines=[
        r"Exact Game-Theoretic Decomposition: $f(\mathbf{x}) = \phi_0 + \sum_{j=1}^{48} \phi_j(\mathbf{x})$",
        "Key Predictive Drivers: Academic Pass Ratio (23.87%), 2nd Sem Approved Units (10.57%), Tuition Fees (7.31%)",
        "Individual Prescriptions: Generates waterfall feature attributions separating acute risk vs protective factors"
    ],
    bg_color='#FFFFFF', border_color='#334155'
)

# ==============================================================================
# STAGE 7: ALLOTMENT QUEUE
# ==============================================================================
draw_arrow(ax, 50, 30, 50, 24)

draw_academic_box(
    ax, x=8, y=14, w=84, h=10,
    title="INTERVENTION PRIORITY SCORE (IPS) & CAPACITY-CONSTRAINED ALLOTMENT",
    subtitle_lines=[
        r"Convex Priority Score: $IPS(\mathbf{x}) = 0.40\hat{P} + 0.25(AD) + 0.20(BRS) + 0.15(Absence) \in [0, 1]$",
        r"Strict Analytical Bound: $\sum w_i = 1.0, w_i \geq 0, X_i \in [0, 1] \Rightarrow 0 \leq IPS(\mathbf{x}) \leq 1.0$",
        "Triage Queue: Tier 1 Critical (IPS >= 0.65, SLA 24-48h) | Tier 2 Targeted (0.40 <= IPS < 0.65, SLA 7d)"
    ],
    bg_color='#F0FDF4', border_color='#15803D', title_color='#15803D'
)

# ==============================================================================
# STAGE 8: CLOSED-LOOP OUTCOME
# ==============================================================================
draw_arrow(ax, 50, 14, 50, 9)

draw_academic_box(
    ax, x=15, y=2, w=70, h=7,
    title="LONGITUDINAL MONITORING & CLOSED-LOOP RETENTION FEEDBACK",
    subtitle_lines=[
        "Academic Recovery Agreements, Longitudinal Risk Delta Tracking, and Semester Outcome Verification"
    ],
    bg_color='#F1F5F9', border_color='#64748B'
)

# Save high-res outputs to project directory
output_dir = Path(r"C:\Users\victus\OneDrive\studyguard\docs\figures")
output_dir.mkdir(parents=True, exist_ok=True)

png_path = output_dir / "studyguard_architecture_ieee.png"
pdf_path = output_dir / "studyguard_architecture_ieee.pdf"

plt.savefig(png_path, dpi=300, bbox_inches='tight', facecolor='#FFFFFF')
plt.savefig(pdf_path, dpi=300, bbox_inches='tight', facecolor='#FFFFFF')

# Also save directly to artifact directory for embedding and chat inspection
artifact_dir = Path(r"C:\Users\victus\.gemini\antigravity\brain\5db5957f-5c5f-4e98-8e38-19179ad9270c")
artifact_dir.mkdir(parents=True, exist_ok=True)
plt.savefig(artifact_dir / "studyguard_architecture_ieee.png", dpi=300, bbox_inches='tight', facecolor='#FFFFFF')
plt.close()

print(f"IEEE Publication Figure Generated Successfully:")
print(f"  -> Project PNG (300 DPI): {png_path.resolve()}")
print(f"  -> Vector PDF:            {pdf_path.resolve()}")
print(f"  -> Artifact PNG:          {(artifact_dir / 'studyguard_architecture_ieee.png').resolve()}")
