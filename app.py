import base64
import datetime
import html
import io
from pathlib import Path
from typing import Optional
import urllib.parse

from fpdf import FPDF
import numpy as np
from PIL import Image
import streamlit as st

# Compatibility shim for streamlit-drawable-canvas on newer Streamlit versions
try:
    import streamlit.elements.image as st_image

    if not hasattr(st_image, "image_to_url"):
        from streamlit.elements.lib import image_utils

        st_image.image_to_url = image_utils.image_to_url
except Exception:
    pass

try:
    from streamlit_drawable_canvas import st_canvas

    CANVAS_AVAILABLE = True
except Exception:
    st_canvas = None
    CANVAS_AVAILABLE = False


# =============================================================================
# PAGE CONFIGURATION (Must be the first Streamlit call)
# =============================================================================
st.set_page_config(
    page_title="Krom Zurus | Printing & Branding",
    page_icon="🖨️",
    layout="wide",
    initial_sidebar_state="collapsed",
)


# =============================================================================
# BRAND CONSTANTS & DATA
# =============================================================================
COMPANY_NAME = "Krom Zurus"
TAGLINE = "Fast, Neat & Affordable Printing & Design Since 2004"
WHATSAPP_NUMBER_RAW = "233244629051"
WHATSAPP_BASE_URL = f"https://wa.me/{WHATSAPP_NUMBER_RAW}"
PRIMARY_PHONE_INTL = "+233 24 462 9051"
SECONDARY_PHONE_INTL = "+233 27 462 9051"
PRIMARY_PHONE_LOCAL = "024 462 9051"
SECONDARY_PHONE_LOCAL = "027 462 9051"
EMAIL_ADDRESS = "kromzurus@gmail.com"
FACTORY_ADDRESS = "N1 Highway, Essipon, Sekondi-Takoradi, Ghana"
POSTAL_ADDRESS = "P. O. Box 560, Sekondi, Takoradi"
OFFICE_ADDRESS = "Takoradi, Behind SSNIT Building"

# CMYK + Brand Palette
COLOR_BG_MAIN = "#FFFFFF"
COLOR_BG_SOFT = "#F8F9FA"
COLOR_RED = "#D92332"
COLOR_CHARCOAL = "#1F2933"
COLOR_CYAN = "#00AEEF"
COLOR_MAGENTA = "#EC008C"
COLOR_YELLOW = "#FFF200"
COLOR_WHATSAPP = "#25D366"

SERVICE_CATEGORIES = [
    {
        "category": "Design & Publishing",
        "icon": "🎨",
        "accent": COLOR_CYAN,
        "description": "Creative concepting, editorial layouts, and professional book production.",
        "services": [
            "Graphic design",
            "Book printing and publishing",
            "Book binding and finishing",
        ],
    },
    {
        "category": "Printing",
        "icon": "🖨️",
        "accent": COLOR_MAGENTA,
        "description": "Crisp short-run digital, high-volume offset, and bold wide-format prints.",
        "services": [
            "Digital printing",
            "Offset printing",
            "Large-format printing (banners, stickers, and signage)",
        ],
    },
    {
        "category": "Business & Marketing Materials",
        "icon": "💼",
        "accent": COLOR_RED,
        "description": "Everyday corporate stationery and high-impact promotional print collateral.",
        "services": [
            "Business cards",
            "Flyers and brochures",
            "Calendars",
            "Receipt and invoice books",
        ],
    },
    {
        "category": "Events",
        "icon": "🎊",
        "accent": COLOR_YELLOW,
        "description": "Dignified memorial stationery and memorable celebration print suites.",
        "services": [
            "Invitations",
            "Funeral packages",
        ],
    },
    {
        "category": "Branding & Packaging",
        "icon": "📦",
        "accent": COLOR_CHARCOAL,
        "description": "Custom apparel, corporate gift items, and shelf-ready product packaging.",
        "services": [
            "T-shirt branding",
            "Souvenir branding",
            "Packaging and labels",
        ],
    },
]

ALL_SERVICES = [
    service
    for group in SERVICE_CATEGORIES
    for service in group["services"]
]

JOB_ROLES = [
    "Graphic Designer",
    "Machine Operator / Printer",
    "Book Binder & Finisher",
    "Sales / Front Desk Officer",
    "Customer Service",
    "Internship / National Service",
    "Other",
]


# =============================================================================
# UTILITY HELPERS
# =============================================================================
def clean_html(html_str: str) -> str:
    """Strip leading whitespace per line so CommonMark never renders HTML as code."""
    return "\n".join(line.lstrip() for line in html_str.splitlines()).strip()


def load_logo_base64() -> Optional[tuple[str, str]]:
    """Load logo.png with graceful fallback to logo.jpg / Screenshot.jpg."""
    candidates = [
        ("logo.png", "image/png"),
        ("logo.jpg", "image/jpeg"),
        ("Screenshot.jpg", "image/jpeg"),
    ]
    base_dir = Path(__file__).resolve().parent if "__file__" in globals() else Path(".")
    for filename, mime_type in candidates:
        for search_path in (base_dir / filename, Path(filename)):
            if search_path.is_file():
                try:
                    raw = search_path.read_bytes()
                    if raw:
                        return base64.b64encode(raw).decode("ascii"), mime_type
                except Exception:
                    continue
    return None


def build_whatsapp_url(message: str = "") -> str:
    """Build a properly URL-encoded wa.me link for mobile and desktop WhatsApp Web."""
    if not message.strip():
        return WHATSAPP_BASE_URL
    encoded = urllib.parse.quote(message.strip(), safe="")
    return f"{WHATSAPP_BASE_URL}?text={encoded}"


def extract_canvas_signature(canvas_result) -> Optional[Image.Image]:
    """
    Safely detect whether the user drew on the canvas and return a clean,
    tightly cropped white-background RGB PIL Image, or None if blank/unavailable.
    """
    if canvas_result is None or getattr(canvas_result, "image_data", None) is None:
        return None

    img_data = canvas_result.image_data
    if not isinstance(img_data, np.ndarray) or img_data.ndim != 3 or img_data.shape[2] < 4:
        return None

    alpha = img_data[:, :, 3]
    rgb = img_data[:, :, :3]
    # Ink exists where pixel is visible (alpha > 15) and darker than near-white
    ink_mask = (alpha > 15) & (np.min(rgb, axis=2) < 245)
    if not np.any(ink_mask):
        return None

    # Composite RGBA onto a solid white background
    rgba_img = Image.fromarray(img_data.astype("uint8"), mode="RGBA")
    white_bg = Image.new("RGBA", rgba_img.size, (255, 255, 255, 255))
    composited = Image.alpha_composite(white_bg, rgba_img).convert("RGB")

    # Tightly crop around the ink with gentle padding
    ys, xs = np.where(ink_mask)
    pad = 12
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(composited.width, int(xs.max()) + pad + 1)
    y1 = min(composited.height, int(ys.max()) + pad + 1)
    return composited.crop((x0, y0, x1, y1))


def image_to_base64_png(img: Image.Image) -> str:
    """Encode a PIL Image as a base64 PNG string."""
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("ascii")


def sanitize_pdf_text(text: str) -> str:
    """Normalize punctuation and enforce Latin-1 safety for FPDF built-in fonts."""
    replacements = {
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2013": "-",
        "\u2014": "--",
        "\u2022": "*",
        "\u00a0": " ",
    }
    for src, dst in replacements.items():
        text = text.replace(src, dst)
    return text.encode("latin-1", "replace").decode("latin-1")


def generate_application_pdf(
    full_name: str,
    phone: str,
    email: str,
    role: str,
    skills: str,
    app_date: datetime.date,
    sig_mode: str,
    typed_signature: str,
    drawn_signature_img: Optional[Image.Image],
) -> bytes:
    """Generate a formal, print-ready A4 PDF application letter using fpdf2."""
    pdf = FPDF(orientation="P", unit="mm", format="A4")
    pdf.set_auto_page_break(auto=True, margin=18)
    pdf.add_page()

    # Top CMYK accent bar
    bar_y = 8
    bar_w = 190 / 4
    cmyk_rgb = [
        (0, 174, 239),   # Cyan
        (236, 0, 140),   # Magenta
        (255, 242, 0),   # Yellow
        (217, 35, 50),   # Krom Zurus Red
    ]
    for idx, (r, g, b) in enumerate(cmyk_rgb):
        pdf.set_fill_color(r, g, b)
        pdf.rect(10 + idx * bar_w, bar_y, bar_w, 2.2, style="F")

    pdf.set_y(16)

    # Applicant Header
    pdf.set_font("Helvetica", "B", 15)
    pdf.set_text_color(31, 41, 51)
    pdf.cell(0, 8, sanitize_pdf_text(full_name), ln=True)

    contact_parts = []
    if phone.strip():
        contact_parts.append(f"Tel / WhatsApp: {phone.strip()}")
    if email.strip():
        contact_parts.append(f"Email: {email.strip()}")
    if contact_parts:
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(90, 100, 110)
        pdf.cell(0, 6, sanitize_pdf_text("  |  ".join(contact_parts)), ln=True)

    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(90, 100, 110)
    pdf.cell(0, 6, sanitize_pdf_text(f"Date: {app_date.strftime('%B %d, %Y')}"), ln=True)

    # Divider line
    pdf.ln(3)
    pdf.set_draw_color(220, 224, 229)
    pdf.line(10, pdf.get_y(), 200, pdf.get_y())
    pdf.ln(6)

    # Recipient Address Block
    pdf.set_font("Helvetica", "B", 11)
    pdf.set_text_color(31, 41, 51)
    pdf.cell(0, 6, "The Manager,", ln=True)
    pdf.set_font("Helvetica", "", 11)
    pdf.cell(0, 6, "Krom Zurus,", ln=True)
    pdf.cell(0, 6, "P. O. Box 560, Sekondi, Takoradi,", ln=True)
    pdf.cell(0, 6, "(Office: Behind SSNIT Building, Takoradi)", ln=True)
    pdf.ln(6)

    # Salutation & Subject
    pdf.set_font("Helvetica", "", 11)
    pdf.cell(0, 6, "Dear Sir/Madam,", ln=True)
    pdf.ln(3)

    pdf.set_font("Helvetica", "B", 11.5)
    pdf.set_text_color(217, 35, 50)
    subject = f"APPLICATION FOR THE POSITION OF {role.upper()}"
    pdf.multi_cell(0, 6.5, sanitize_pdf_text(subject))
    pdf.ln(3)

    # Letter Body
    pdf.set_font("Helvetica", "", 11)
    pdf.set_text_color(31, 41, 51)

    p1 = (
        f"I am writing to express my strong interest in applying for the position of {role} "
        f"at Krom Zurus. Having admired your reputation for fast, neat, and affordable printing, "
        f"publishing, and branding solutions across Sekondi-Takoradi since 2004, I would be "
        f"honored to contribute my dedication and craftsmanship to your team."
    )
    pdf.multi_cell(0, 6.2, sanitize_pdf_text(p1))
    pdf.ln(4)

    pdf.set_font("Helvetica", "B", 11)
    pdf.cell(0, 6, "Key Skills & Experience:", ln=True)
    pdf.set_font("Helvetica", "", 11)
    pdf.multi_cell(0, 6.2, sanitize_pdf_text(skills.strip()))
    pdf.ln(4)

    p3 = (
        "I am reliable, detail-oriented, and eager to uphold Krom Zurus's high standards of "
        "quality and customer satisfaction. Thank you for considering my application. I welcome "
        "the opportunity to discuss how I can add value to your operations."
    )
    pdf.multi_cell(0, 6.2, sanitize_pdf_text(p3))
    pdf.ln(8)

    # Closing & Signature
    pdf.cell(0, 6, "Yours faithfully,", ln=True)
    pdf.ln(4)

    if sig_mode == "Draw Signature" and drawn_signature_img is not None:
        img_buf = io.BytesIO()
        drawn_signature_img.save(img_buf, format="PNG")
        img_buf.seek(0)
        aspect = drawn_signature_img.height / max(1, drawn_signature_img.width)
        target_w = 48.0
        target_h = min(22.0, max(10.0, target_w * aspect))
        pdf.image(img_buf, x=10, y=pdf.get_y(), w=target_w, h=target_h)
        pdf.ln(target_h + 2)
    elif sig_mode == "Type Signature" and typed_signature.strip():
        pdf.set_font("Times", "BI", 18)
        pdf.set_text_color(31, 41, 51)
        pdf.cell(0, 10, sanitize_pdf_text(typed_signature.strip()), ln=True)
    else:
        pdf.ln(8)

    pdf.set_draw_color(160, 168, 176)
    pdf.line(10, pdf.get_y(), 75, pdf.get_y())
    pdf.ln(2)
    pdf.set_font("Helvetica", "B", 11)
    pdf.set_text_color(31, 41, 51)
    pdf.cell(0, 6, sanitize_pdf_text(full_name), ln=True)

    # Footer inside PDF
    pdf.set_y(-18)
    pdf.set_font("Helvetica", "I", 8.5)
    pdf.set_text_color(130, 138, 148)
    pdf.cell(
        0,
        5,
        "Generated via Krom Zurus Career Portal | N1 Highway, Essipon & Behind SSNIT Building, Takoradi",
        align="C",
    )

    return bytes(pdf.output())


# =============================================================================
# GLOBAL STYLING (CSS)
# =============================================================================
CUSTOM_CSS = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Dancing+Script:wght@600;700&display=swap');

html, body, [class*="css"] {
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    color: #1F2933;
}

.stApp {
    background-color: #F8F9FA;
}

.block-container {
    max-width: 1180px;
    padding-top: 1.5rem;
    padding-bottom: 2.5rem;
}

/* CMYK Top Ribbon */
.cmyk-bar {
    height: 6px;
    width: 100%;
    border-radius: 999px;
    background: linear-gradient(
        90deg,
        #00AEEF 0%, #00AEEF 25%,
        #EC008C 25%, #EC008C 50%,
        #FFF200 50%, #FFF200 75%,
        #D92332 75%, #D92332 100%
    );
    margin-bottom: 1.1rem;
}

/* Dashboard Header */
.kz-header-card {
    background: #FFFFFF;
    border-radius: 18px;
    padding: 1.5rem 1.85rem;
    box-shadow: 0 8px 28px rgba(31, 41, 51, 0.06);
    border: 1px solid #ECEFF2;
    margin-bottom: 1.25rem;
}

.kz-header-flex {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    flex-wrap: wrap;
}

.kz-brand-block {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    flex-wrap: wrap;
}

.kz-logo-img {
    max-height: 76px;
    max-width: 210px;
    object-fit: contain;
    border-radius: 10px;
}

.kz-logo-fallback {
    display: inline-flex;
    align-items: baseline;
    gap: 0.25rem;
    padding: 0.5rem 0.9rem;
    background: #FFFFFF;
    border: 2px solid #F1F3F5;
    border-radius: 12px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.kz-logo-krom {
    font-size: 1.85rem;
    font-weight: 800;
    color: #1F2933;
    letter-spacing: -0.04em;
    text-transform: lowercase;
}

.kz-logo-zurus {
    font-size: 1.85rem;
    font-weight: 800;
    color: #D92332;
    letter-spacing: 0.02em;
    text-transform: uppercase;
}

.kz-cmyk-dots {
    display: inline-flex;
    gap: 4px;
    margin-left: 6px;
    align-self: center;
}

.kz-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
}

.kz-welcome-title {
    font-size: 1.45rem;
    font-weight: 800;
    color: #1F2933;
    margin: 0 0 0.2rem 0;
    line-height: 1.2;
}

.kz-tagline {
    font-size: 0.96rem;
    font-weight: 600;
    color: #D92332;
    margin: 0;
}

.kz-badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.85rem;
}

.kz-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
    font-weight: 600;
    color: #1F2933;
    background: #F8F9FA;
    border: 1px solid #E5E9EE;
    padding: 0.36rem 0.78rem;
    border-radius: 999px;
}

.kz-badge-red {
    border-color: rgba(217, 35, 50, 0.28);
    background: rgba(217, 35, 50, 0.06);
    color: #B41B28;
}

.kz-badge-cyan {
    border-color: rgba(0, 174, 239, 0.35);
    background: rgba(0, 174, 239, 0.07);
    color: #0077A8;
}

.kz-badge-green {
    border-color: rgba(37, 211, 102, 0.38);
    background: rgba(37, 211, 102, 0.09);
    color: #15803D;
}

/* Styled Navigation Tabs */
.stTabs [data-baseweb="tab-list"] {
    gap: 0.5rem;
    background-color: #FFFFFF;
    padding: 0.45rem;
    border-radius: 14px;
    border: 1px solid #E6E9ED;
    box-shadow: 0 2px 10px rgba(31, 41, 51, 0.04);
}

.stTabs [data-baseweb="tab"] {
    height: 44px;
    border-radius: 10px;
    padding: 0 1.2rem;
    font-weight: 700;
    font-size: 0.95rem;
    color: #4B5563;
    background-color: transparent;
}

.stTabs [aria-selected="true"] {
    background-color: #D92332 !important;
    color: #FFFFFF !important;
}

.stTabs [data-baseweb="tab-highlight"] {
    display: none;
}

/* General Cards */
.kz-card {
    background: #FFFFFF;
    border-radius: 16px;
    padding: 1.5rem 1.65rem;
    border: 1px solid #ECEFF2;
    box-shadow: 0 4px 18px rgba(31, 41, 51, 0.045);
    margin-bottom: 1.15rem;
}

.kz-hero-card {
    background: linear-gradient(135deg, #FFFFFF 0%, #FFF7F8 100%);
    border-left: 5px solid #D92332;
}

.kz-section-heading {
    font-size: 1.32rem;
    font-weight: 800;
    color: #1F2933;
    margin: 0.35rem 0 0.85rem 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.kz-accent-bar {
    width: 36px;
    height: 4px;
    background: #D92332;
    border-radius: 4px;
    margin-bottom: 0.75rem;
}

/* Service Cards */
.kz-service-card {
    background: #FFFFFF;
    border-radius: 15px;
    padding: 1.25rem 1.3rem;
    border: 1px solid #ECEFF2;
    box-shadow: 0 4px 16px rgba(31, 41, 51, 0.04);
    height: 100%;
    margin-bottom: 0.85rem;
}

.kz-service-title {
    font-size: 1.05rem;
    font-weight: 800;
    color: #1F2933;
    margin: 0 0 0.3rem 0;
}

.kz-service-desc {
    font-size: 0.85rem;
    color: #52606D;
    margin: 0 0 0.75rem 0;
    line-height: 1.45;
}

.kz-service-list {
    margin: 0;
    padding-left: 1.15rem;
    color: #1F2933;
    font-size: 0.92rem;
    font-weight: 600;
    line-height: 1.7;
}

/* Locations & Contact Cards */
.kz-info-label {
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #D92332;
    margin-bottom: 0.3rem;
}

.kz-info-title {
    font-size: 1.08rem;
    font-weight: 800;
    color: #1F2933;
    margin-bottom: 0.4rem;
}

.kz-info-text {
    font-size: 0.94rem;
    color: #3E4C59;
    line-height: 1.6;
    margin: 0;
}

/* WhatsApp Primary CTA Button */
.wa-cta-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
    background-color: #25D366;
    color: #FFFFFF !important;
    text-decoration: none !important;
    font-weight: 700;
    font-size: 1rem;
    padding: 0.82rem 1.45rem;
    border-radius: 12px;
    box-shadow: 0 6px 18px rgba(37, 211, 102, 0.28);
    transition: transform 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
    width: 100%;
    text-align: center;
    box-sizing: border-box;
}

.wa-cta-btn:hover {
    background-color: #1EBE5D;
    transform: translateY(-1px);
    box-shadow: 0 8px 22px rgba(37, 211, 102, 0.36);
    color: #FFFFFF !important;
}

/* Order Summary Box */
.kz-summary-box {
    background: #FFFFFF;
    border: 1.5px dashed #00AEEF;
    border-radius: 14px;
    padding: 1.25rem 1.35rem;
    font-size: 0.93rem;
    line-height: 1.65;
    color: #1F2933;
    white-space: pre-wrap;
    margin-bottom: 1rem;
}

/* Formal Letter Preview */
.kz-letter-paper {
    background: #FFFFFF;
    border: 1px solid #DDE2E8;
    border-top: 5px solid #D92332;
    border-radius: 12px;
    padding: 2rem 2.1rem;
    box-shadow: 0 10px 28px rgba(31, 41, 51, 0.06);
    color: #1F2933;
    line-height: 1.68;
    font-size: 0.96rem;
}

.kz-typed-sig {
    font-family: 'Dancing Script', 'Brush Script MT', 'Segoe Script', cursive;
    font-size: 2rem;
    font-weight: 700;
    color: #1F2933;
    line-height: 1.2;
    margin: 0.35rem 0 0.25rem 0;
}

/* Footer */
.kz-footer {
    text-align: center;
    padding: 1.4rem 0.5rem 0.4rem 0.5rem;
    margin-top: 2rem;
    border-top: 1px solid #E4E8EC;
    color: #616E7C;
    font-size: 0.88rem;
    font-weight: 500;
}

@media (max-width: 768px) {
    .block-container {
        padding-top: 0.85rem;
        padding-left: 0.85rem;
        padding-right: 0.85rem;
    }
    .kz-header-card {
        padding: 1.15rem 1.15rem;
    }
    .kz-welcome-title {
        font-size: 1.2rem;
    }
    .kz-letter-paper {
        padding: 1.25rem 1.15rem;
    }
    .stTabs [data-baseweb="tab"] {
        padding: 0 0.75rem;
        font-size: 0.86rem;
    }
}
</style>
"""

st.markdown(CUSTOM_CSS, unsafe_allow_html=True)


# =============================================================================
# HEADER DASHBOARD
# =============================================================================
def render_dashboard_header() -> None:
    st.markdown('<div class="cmyk-bar"></div>', unsafe_allow_html=True)

    logo_data = load_logo_base64()
    if logo_data is not None:
        b64_str, mime_type = logo_data
        logo_html = f'<img src="data:{mime_type};base64,{b64_str}" alt="Krom Zurus Logo" class="kz-logo-img" />'
    else:
        logo_html = (
            '<div class="kz-logo-fallback">'
            '<span class="kz-logo-krom">krom</span>'
            '<span class="kz-logo-zurus">ZURUS</span>'
            '<span class="kz-cmyk-dots">'
            '<span class="kz-dot" style="background:#00AEEF;"></span>'
            '<span class="kz-dot" style="background:#EC008C;"></span>'
            '<span class="kz-dot" style="background:#FFF200; border:1px solid #E2D500;"></span>'
            '<span class="kz-dot" style="background:#D92332;"></span>'
            "</span>"
            "</div>"
        )

    quick_wa_url = build_whatsapp_url(
        "Hello Krom Zurus! I would like to make an inquiry about your printing and branding services."
    )

    header_html = clean_html(
        f"""
        <div class="kz-header-card">
            <div class="kz-header-flex">
                <div class="kz-brand-block">
                    {logo_html}
                    <div>
                        <h1 class="kz-welcome-title">Welcome to {COMPANY_NAME}</h1>
                        <p class="kz-tagline">{TAGLINE}</p>
                        <div class="kz-badge-row">
                            <span class="kz-badge kz-badge-red">🏆 Est. 2004 • 20+ Years Experience</span>
                            <span class="kz-badge kz-badge-cyan">🏭 Factory &amp; Takoradi Office</span>
                            <span class="kz-badge kz-badge-green">💬 Direct WhatsApp Ordering</span>
                        </div>
                    </div>
                </div>
                <div style="min-width: 220px;">
                    <a href="{quick_wa_url}" target="_blank" rel="noopener noreferrer" class="wa-cta-btn">
                        💬 Chat with Us on WhatsApp
                    </a>
                </div>
            </div>
        </div>
        """
    )
    st.markdown(header_html, unsafe_allow_html=True)


# =============================================================================
# TAB 1: HOME SECTION
# =============================================================================
def render_home_tab() -> None:
    hero_html = clean_html(
        f"""
        <div class="kz-card kz-hero-card">
            <div class="kz-accent-bar"></div>
            <h2 style="margin:0 0 0.55rem 0; font-size:1.45rem; font-weight:800; color:#1F2933;">
                Sekondi-Takoradi’s Trusted Printing Press, Publishing House &amp; Branding Partner
            </h2>
            <p style="margin:0; font-size:0.98rem; line-height:1.7; color:#3E4C59;">
                Since 2004, <strong>{COMPANY_NAME}</strong> has delivered vibrant color accuracy, crisp finishing,
                and dependable turnaround times for businesses, institutions, authors, churches, and families
                across the Western Region and beyond. From sharp offset &amp; digital runs to custom apparel,
                packaging, and full book publishing, we turn your ideas into print you can be proud of.
            </p>
        </div>
        """
    )
    st.markdown(hero_html, unsafe_allow_html=True)

    # Services Section
    st.markdown(
        '<div class="kz-section-heading">✨ Our Services</div>',
        unsafe_allow_html=True,
    )

    row1_cols = st.columns(3, gap="medium")
    for idx in range(3):
        group = SERVICE_CATEGORIES[idx]
        items_html = "".join(
            f"<li>{html.escape(item)}</li>" for item in group["services"]
        )
        card_html = clean_html(
            f"""
            <div class="kz-service-card" style="border-top: 4px solid {group['accent']};">
                <div class="kz-service-title">{group['icon']} {html.escape(group['category'])}</div>
                <p class="kz-service-desc">{html.escape(group['description'])}</p>
                <ul class="kz-service-list">{items_html}</ul>
            </div>
            """
        )
        with row1_cols[idx]:
            st.markdown(card_html, unsafe_allow_html=True)

    row2_cols = st.columns(2, gap="medium")
    for idx, col in zip((3, 4), row2_cols):
        group = SERVICE_CATEGORIES[idx]
        items_html = "".join(
            f"<li>{html.escape(item)}</li>" for item in group["services"]
        )
        border_color = "#EAB308" if group["accent"] == COLOR_YELLOW else group["accent"]
        card_html = clean_html(
            f"""
            <div class="kz-service-card" style="border-top: 4px solid {border_color};">
                <div class="kz-service-title">{group['icon']} {html.escape(group['category'])}</div>
                <p class="kz-service-desc">{html.escape(group['description'])}</p>
                <ul class="kz-service-list">{items_html}</ul>
            </div>
            """
        )
        with col:
            st.markdown(card_html, unsafe_allow_html=True)

    # Locations Card (Two side-by-side columns)
    st.markdown(
        '<div class="kz-section-heading">📍 Our Locations</div>',
        unsafe_allow_html=True,
    )

    loc_col1, loc_col2 = st.columns(2, gap="medium")
    with loc_col1:
        st.markdown(
            clean_html(
                f"""
                <div class="kz-card" style="border-left: 4px solid #00AEEF; height: 100%;">
                    <div class="kz-info-label">Production Hub &amp; Mailing</div>
                    <div class="kz-info-title">🏭 Factory &amp; Mailing Address</div>
                    <p class="kz-info-text">
                        <strong>Physical Location:</strong> {FACTORY_ADDRESS}<br/>
                        <strong>Postal Address:</strong> {POSTAL_ADDRESS}
                    </p>
                </div>
                """
            ),
            unsafe_allow_html=True,
        )

    with loc_col2:
        st.markdown(
            clean_html(
                f"""
                <div class="kz-card" style="border-left: 4px solid #EC008C; height: 100%;">
                    <div class="kz-info-label">Walk-In Consultations &amp; Pickups</div>
                    <div class="kz-info-title">🏢 Town Office</div>
                    <p class="kz-info-text">
                        <strong>Office Location:</strong> {OFFICE_ADDRESS}<br/>
                        <strong>City:</strong> Sekondi-Takoradi, Western Region, Ghana
                    </p>
                </div>
                """
            ),
            unsafe_allow_html=True,
        )

    # Direct Contact & WhatsApp CTA Card
    st.markdown(
        '<div class="kz-section-heading">📞 Direct Contact &amp; WhatsApp Desk</div>',
        unsafe_allow_html=True,
    )

    direct_wa = build_whatsapp_url(
        "Hello Krom Zurus! I visited your app and would like to speak with your team."
    )
    contact_html = clean_html(
        f"""
        <div class="kz-card" style="border-left: 4px solid #25D366;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1.25rem;">
                <div>
                    <div class="kz-info-label">Reach Our Print &amp; Branding Team</div>
                    <p class="kz-info-text" style="font-size:1rem;">
                        <strong>Phone / WhatsApp:</strong> {PRIMARY_PHONE_LOCAL} ({PRIMARY_PHONE_INTL}) &nbsp;/&nbsp; {SECONDARY_PHONE_LOCAL} ({SECONDARY_PHONE_INTL})<br/>
                        <strong>Email:</strong> <a href="mailto:{EMAIL_ADDRESS}" style="color:#D92332; font-weight:700; text-decoration:none;">{EMAIL_ADDRESS}</a>
                    </p>
                </div>
                <div style="min-width:250px;">
                    <a href="{direct_wa}" target="_blank" rel="noopener noreferrer" class="wa-cta-btn">
                        💬 Chat with Us on WhatsApp
                    </a>
                </div>
            </div>
        </div>
        """
    )
    st.markdown(contact_html, unsafe_allow_html=True)


# =============================================================================
# TAB 2: PLACE AN ORDER SECTION
# =============================================================================
def render_order_tab() -> None:
    st.markdown(
        clean_html(
            """
            <div class="kz-card" style="border-left: 5px solid #D92332;">
                <h2 style="margin:0 0 0.35rem 0; font-size:1.3rem; font-weight:800; color:#1F2933;">
                    🛒 Quick Print &amp; Branding Order Builder
                </h2>
                <p style="margin:0; font-size:0.95rem; color:#52606D;">
                    Select the services you need, add any specifications, and send your structured order
                    straight to our WhatsApp desk in one click.
                </p>
            </div>
            """
        ),
        unsafe_allow_html=True,
    )

    left_col, right_col = st.columns([1.2, 1.0], gap="large")

    with left_col:
        st.markdown("#### 1. Customer & Service Details")
        customer_name = st.text_input(
            "Customer Name *",
            placeholder="Enter your full name or company name",
            key="order_customer_name",
        )
        customer_phone = st.text_input(
            "Phone Number (Optional)",
            placeholder="e.g., 024 000 0000",
            key="order_customer_phone",
        )
        selected_services = st.multiselect(
            "Select Services *",
            options=ALL_SERVICES,
            placeholder="Choose one or more printing & branding services...",
            key="order_services",
        )

        st.markdown("#### 2. Custom Order Details (Optional)")
        detail_c1, detail_c2 = st.columns(2)
        with detail_c1:
            quantity = st.text_input(
                "Quantity",
                placeholder="e.g., 500 copies, 50 shirts",
                key="order_quantity",
            )
        with detail_c2:
            deadline = st.text_input(
                "Expected Delivery / Deadline",
                placeholder="e.g., Friday, Dec 22 / Urgent (48 hrs)",
                key="order_deadline",
            )

        additional_notes = st.text_area(
            "Additional Details / Specifications",
            placeholder="Paper size (A4/A5), GSM, single/double-sided, colors, garment sizes, finishing, or design notes...",
            height=120,
            key="order_notes",
        )

    with right_col:
        st.markdown("#### 3. Live Order Summary & WhatsApp Send")

        clean_name = customer_name.strip()
        clean_phone = customer_phone.strip()
        clean_qty = quantity.strip()
        clean_deadline = deadline.strip()
        clean_notes = additional_notes.strip()

        services_lines = (
            "\n".join(f"• {svc}" for svc in selected_services)
            if selected_services
            else "• (No service selected yet)"
        )

        summary_lines = [
            "Hello Krom Zurus! I would like to place an order:",
            "",
            f"*Customer Name:* {clean_name if clean_name else '[Required]'}",
        ]
        if clean_phone:
            summary_lines.append(f"*Phone:* {clean_phone}")
        summary_lines.append("")
        summary_lines.append("*Selected Services:*")
        summary_lines.append(services_lines)

        if clean_qty:
            summary_lines.append(f"\n*Quantity:* {clean_qty}")
        if clean_deadline:
            summary_lines.append(f"*Expected Delivery / Deadline:* {clean_deadline}")
        if clean_notes:
            summary_lines.append(f"*Additional Details:* {clean_notes}")

        summary_lines.append("\nPlease share a quote and turnaround confirmation. Thank you!")
        order_message = "\n".join(summary_lines)

        escaped_preview = html.escape(order_message)
        st.markdown(
            f'<div class="kz-summary-box">{escaped_preview}</div>',
            unsafe_allow_html=True,
        )

        if not clean_name:
            st.warning("Please enter your **Customer Name** first to activate your WhatsApp order link.")
        elif not selected_services:
            st.info("Select at least **one service** from the list to complete your order.")
        else:
            wa_order_url = build_whatsapp_url(order_message)
            st.markdown(
                clean_html(
                    f"""
                    <a href="{wa_order_url}" target="_blank" rel="noopener noreferrer" class="wa-cta-btn">
                        📲 Send Order on WhatsApp
                    </a>
                    """
                ),
                unsafe_allow_html=True,
            )
            st.caption(
                f"Opens WhatsApp directly to Krom Zurus ({PRIMARY_PHONE_INTL}) with your order pre-filled."
            )


# =============================================================================
# TAB 3: APPLY FOR A JOB SECTION
# =============================================================================
def render_job_application_tab() -> None:
    st.markdown(
        clean_html(
            """
            <div class="kz-card" style="border-left: 5px solid #00AEEF;">
                <h2 style="margin:0 0 0.35rem 0; font-size:1.3rem; font-weight:800; color:#1F2933;">
                    💼 Join the Krom Zurus Team
                </h2>
                <p style="margin:0; font-size:0.95rem; color:#52606D;">
                    Complete your details below, sign electronically, generate an official PDF application
                    letter, and send your application directly to our management team via WhatsApp.
                </p>
            </div>
            """
        ),
        unsafe_allow_html=True,
    )

    col_form, col_sig = st.columns([1.15, 1.0], gap="large")

    with col_form:
        st.markdown("#### 1. Applicant Details")
        full_name = st.text_input(
            "Full Name *",
            placeholder="e.g., Kwame Mensah",
            key="job_full_name",
        )
        c_phone, c_email = st.columns(2)
        with c_phone:
            phone = st.text_input(
                "Phone Number / WhatsApp",
                placeholder="e.g., 024 123 4567",
                key="job_phone",
            )
        with c_email:
            email = st.text_input(
                "Email Address (Optional)",
                placeholder="e.g., kwame@example.com",
                key="job_email",
            )

        selected_role = st.selectbox(
            "Role Applying For *",
            options=JOB_ROLES,
            key="job_role_select",
        )
        custom_role = ""
        if selected_role == "Other":
            custom_role = st.text_input(
                "Specify Role *",
                placeholder="Enter the position you are applying for",
                key="job_custom_role",
            )

        effective_role = custom_role.strip() if selected_role == "Other" else selected_role

        skills = st.text_area(
            "Key Skills & Experience *",
            placeholder="Describe your relevant printing, graphic design, binding, machine operation, sales, or customer service experience...",
            height=135,
            key="job_skills",
        )
        app_date = st.date_input(
            "Application Date",
            value=datetime.date.today(),
            key="job_date",
        )

    with col_sig:
        st.markdown("#### 2. Electronic Signature")
        sig_options = ["Draw Signature", "Type Signature"] if CANVAS_AVAILABLE else ["Type Signature"]
        sig_mode = st.radio(
            "Choose Signature Method",
            options=sig_options,
            horizontal=True,
            key="job_sig_mode",
        )

        drawn_sig_img: Optional[Image.Image] = None
        typed_sig: str = ""

        if sig_mode == "Draw Signature" and CANVAS_AVAILABLE and st_canvas is not None:
            st.caption("Sign inside the white box below using your mouse or finger:")
            try:
                canvas_result = st_canvas(
                    fill_color="rgba(255, 255, 255, 0)",
                    stroke_width=2.5,
                    stroke_color="#000000",
                    background_color="#FFFFFF",
                    height=160,
                    width=420,
                    drawing_mode="freedraw",
                    key="job_signature_canvas",
                )
                drawn_sig_img = extract_canvas_signature(canvas_result)
                if drawn_sig_img is not None:
                    st.success("Signature captured.")
                else:
                    st.caption("Canvas is currently blank — draw your signature above.")
            except Exception:
                st.warning(
                    "Signature canvas could not initialize in this browser view. "
                    "Please switch to **Type Signature**."
                )
        else:
            typed_sig = st.text_input(
                "Type Your Full Signature",
                value=full_name.strip() if full_name.strip() else "",
                placeholder="Type your name to render an electronic signature",
                key="job_typed_signature",
            )
            if typed_sig.strip():
                st.markdown(
                    clean_html(
                        f"""
                        <div style="background:#FFFFFF; border:1px solid #E2E8F0; border-radius:10px; padding:0.75rem 1rem; margin-top:0.4rem;">
                            <div style="font-size:0.75rem; color:#64748B; text-transform:uppercase; letter-spacing:0.05em;">Signature Preview</div>
                            <div class="kz-typed-sig">{html.escape(typed_sig.strip())}</div>
                        </div>
                        """
                    ),
                    unsafe_allow_html=True,
                )

    st.markdown("---")
    st.markdown("#### 3. Application Letter Preview, PDF Download & WhatsApp Submission")

    clean_full_name = full_name.strip()
    clean_skills = skills.strip()
    missing_fields = []
    if not clean_full_name:
        missing_fields.append("Full Name")
    if not effective_role:
        missing_fields.append("Role Applying For")
    if not clean_skills:
        missing_fields.append("Key Skills & Experience")

    if missing_fields:
        st.info(
            "Please complete the required fields to generate your official Application Letter: **"
            + ", ".join(missing_fields)
            + "**."
        )
        return

    # Build Signature HTML for Letter Preview
    if sig_mode == "Draw Signature" and drawn_sig_img is not None:
        sig_b64 = image_to_base64_png(drawn_sig_img)
        signature_html = (
            f'<img src="data:image/png;base64,{sig_b64}" alt="Applicant Signature" '
            f'style="max-height:72px; max-width:220px; display:block; margin:0.4rem 0 0.35rem 0;" />'
        )
        sig_status_note = "Signed electronically (drawn signature on attached PDF letter)."
    elif sig_mode == "Type Signature" and typed_sig.strip():
        signature_html = f'<div class="kz-typed-sig">{html.escape(typed_sig.strip())}</div>'
        sig_status_note = f"Signed electronically by {typed_sig.strip()}."
    else:
        signature_html = '<div style="height:28px; color:#94A3B8; font-style:italic; font-size:0.85rem;">(No signature added yet)</div>'
        sig_status_note = "Pending signature."

    contact_line_parts = []
    if phone.strip():
        contact_line_parts.append(f"Tel / WhatsApp: {html.escape(phone.strip())}")
    if email.strip():
        contact_line_parts.append(f"Email: {html.escape(email.strip())}")
    contact_line_html = (
        f'<div style="color:#52606D; font-size:0.9rem;">{" &nbsp;|&nbsp; ".join(contact_line_parts)}</div>'
        if contact_line_parts
        else ""
    )

    formatted_date = app_date.strftime("%B %d, %Y")
    skills_html = html.escape(clean_skills).replace("\n", "<br/>")

    letter_html = clean_html(
        f"""
        <div class="kz-letter-paper">
            <div style="margin-bottom:1.1rem; padding-bottom:0.85rem; border-bottom:1px solid #E5E9EE;">
                <div style="font-size:1.18rem; font-weight:800; color:#1F2933;">{html.escape(clean_full_name)}</div>
                {contact_line_html}
                <div style="color:#52606D; font-size:0.9rem;">Date: {html.escape(formatted_date)}</div>
            </div>
            <div style="margin-bottom:1.15rem;">
                <strong>The Manager,</strong><br/>
                {COMPANY_NAME},<br/>
                {POSTAL_ADDRESS}<br/>
                <em>(Office: Behind SSNIT Building, Takoradi)</em>
            </div>
            <p style="margin-bottom:0.75rem;">Dear Sir/Madam,</p>
            <p style="margin-bottom:0.9rem; font-weight:800; color:#D92332; text-transform:uppercase;">
                APPLICATION FOR THE POSITION OF {html.escape(effective_role)}
            </p>
            <p style="margin-bottom:0.85rem;">
                I am writing to express my strong interest in applying for the position of
                <strong>{html.escape(effective_role)}</strong> at {COMPANY_NAME}. Having admired your
                reputation for fast, neat, and affordable printing, publishing, and branding solutions
                across Sekondi-Takoradi since 2004, I would be honored to contribute my dedication and
                craftsmanship to your team.
            </p>
            <p style="margin-bottom:0.3rem;"><strong>Key Skills &amp; Experience:</strong></p>
            <p style="margin-bottom:0.85rem; background:#F8F9FA; padding:0.75rem 0.95rem; border-radius:8px; border-left:3px solid #00AEEF;">
                {skills_html}
            </p>
            <p style="margin-bottom:1.25rem;">
                I am reliable, detail-oriented, and eager to uphold {COMPANY_NAME}’s high standards of
                quality and customer satisfaction. Thank you for considering my application. I welcome the
                opportunity to discuss how I can add value to your operations.
            </p>
            <p style="margin-bottom:0.25rem;">Yours faithfully,</p>
            {signature_html}
            <div style="border-top:1px solid #9AA5B1; width:220px; padding-top:0.3rem; font-weight:700;">
                {html.escape(clean_full_name)}
            </div>
        </div>
        """
    )
    st.markdown(letter_html, unsafe_allow_html=True)

    st.write("")
    action_col1, action_col2 = st.columns(2, gap="medium")

    with action_col1:
        try:
            pdf_bytes = generate_application_pdf(
                full_name=clean_full_name,
                phone=phone.strip(),
                email=email.strip(),
                role=effective_role,
                skills=clean_skills,
                app_date=app_date,
                sig_mode=sig_mode,
                typed_signature=typed_sig,
                drawn_signature_img=drawn_sig_img,
            )
            safe_filename = "_".join(clean_full_name.lower().split()) or "applicant"
            st.download_button(
                label="📄 Download Letter as PDF",
                data=pdf_bytes,
                file_name=f"Krom_Zurus_Application_{safe_filename}.pdf",
                mime="application/pdf",
                use_container_width=True,
            )
        except Exception as exc:
            st.error(f"Could not generate PDF: {exc}")

    with action_col2:
        skills_summary = (
            clean_skills if len(clean_skills) <= 350 else clean_skills[:347] + "..."
        )
        wa_app_lines = [
            f"Hello {COMPANY_NAME}! I would like to submit a job application:",
            "",
            f"*Applicant Name:* {clean_full_name}",
            f"*Role Applying For:* {effective_role}",
            f"*Date:* {formatted_date}",
        ]
        if phone.strip():
            wa_app_lines.append(f"*Phone / WhatsApp:* {phone.strip()}")
        if email.strip():
            wa_app_lines.append(f"*Email:* {email.strip()}")
        wa_app_lines.extend(
            [
                "",
                "*Key Skills & Experience:*",
                skills_summary,
                "",
                f"_{sig_status_note}_",
                "I have my signed PDF application letter ready to share upon request. Thank you!",
            ]
        )
        wa_app_url = build_whatsapp_url("\n".join(wa_app_lines))
        st.markdown(
            clean_html(
                f"""
                <a href="{wa_app_url}" target="_blank" rel="noopener noreferrer" class="wa-cta-btn">
                    📲 Send Application on WhatsApp
                </a>
                """
            ),
            unsafe_allow_html=True,
        )


# =============================================================================
# MAIN APPLICATION ENTRYPOINT
# =============================================================================
def main() -> None:
    render_dashboard_header()

    tab_home, tab_order, tab_jobs = st.tabs(
        ["🏠 Home", "🛒 Place an Order", "💼 Apply for a Job"]
    )

    with tab_home:
        render_home_tab()

    with tab_order:
        render_order_tab()

    with tab_jobs:
        render_job_application_tab()

    st.markdown(
        '<div class="kz-footer">© 2026 Krom Zurus | Takoradi, Ghana • Powered by Streamlit</div>',
        unsafe_allow_html=True,
    )


if __name__ == "__main__":
    main()
