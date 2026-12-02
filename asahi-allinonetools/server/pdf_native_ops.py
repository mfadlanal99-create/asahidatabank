import io
import json
import os
import re
import shutil
import sys
import pymupdf
import pymupdf as fitz
from pypdf import PdfReader, PdfWriter


def _safe_subset_fonts(doc: pymupdf.Document) -> None:
    try:
        doc.subset_fonts()
    except Exception:
        pass


def _copy_if_smaller_or_keep(in_path: str, out_path: str, keep_smaller_only: bool = False) -> None:
    if not keep_smaller_only:
        return
    try:
        if os.path.exists(out_path) and os.path.getsize(out_path) >= os.path.getsize(in_path):
            shutil.copy2(in_path, out_path)
    except Exception:
        pass


def cmd_compress(in_path: str, out_path: str, level: str) -> int:
    level_norm = (level or "recommended").strip().lower()
    doc = pymupdf.open(in_path)
    try:
        _safe_subset_fonts(doc)

        # Downsample embedded raster images while keeping 100% of vector text & lines crisp and selectable
        if level_norm == "extreme":
            try:
                doc.rewrite_images(dpi_threshold=110, dpi_target=85, quality=48, lossy=True, lossless=True)
            except Exception:
                pass
        elif level_norm == "recommended":
            try:
                doc.rewrite_images(dpi_threshold=150, dpi_target=120, quality=72, lossy=True, lossless=True)
            except Exception:
                pass
        elif level_norm == "less":
            try:
                doc.rewrite_images(dpi_threshold=220, dpi_target=180, quality=85, lossy=True, lossless=True)
            except Exception:
                pass

        doc.save(
            out_path,
            garbage=4,
            deflate=True,
            deflate_images=True,
            deflate_fonts=True,
            clean=False,
        )
    finally:
        doc.close()

    # Never return a compressed file that is larger than the original
    _copy_if_smaller_or_keep(in_path, out_path, keep_smaller_only=True)
    return 0


def cmd_optimize(in_path: str, out_path: str, mode: str = "screen") -> int:
    """Post-export lossless font-subset + stream deduplication pass (like iLovePDF/MyPDF)."""
    mode_norm = (mode or "screen").strip().lower()
    doc = pymupdf.open(in_path)
    try:
        _safe_subset_fonts(doc)

        if mode_norm == "screen":
            try:
                doc.rewrite_images(dpi_threshold=200, dpi_target=150, quality=82, lossy=True, lossless=True)
            except Exception:
                pass

        doc.save(
            out_path,
            garbage=4,
            deflate=True,
            deflate_images=True,
            deflate_fonts=True,
            clean=False,
        )
    finally:
        doc.close()

    _copy_if_smaller_or_keep(in_path, out_path, keep_smaller_only=True)
    return 0


def cmd_repair(in_path: str, out_path: str) -> int:
    doc = fitz.open(in_path)
    try:
        doc.save(out_path, garbage=4, deflate=True, clean=False)
    finally:
        doc.close()
    return 0


def cmd_protect(in_path: str, out_path: str, user_pw: str, owner_pw: str | None = None) -> int:
    if not user_pw:
        print("Error: user_pw must not be empty.", file=sys.stderr)
        return 1

    reader = PdfReader(in_path)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)

    if reader.metadata:
        writer.add_metadata(reader.metadata)

    writer.encrypt(
        user_password=user_pw,
        owner_password=owner_pw if owner_pw else user_pw,
        algorithm="AES-256",
    )
    with open(out_path, "wb") as f:
        writer.write(f)
    return 0


def cmd_unlock(in_path: str, out_path: str, password: str = "") -> int:
    doc = fitz.open(in_path)
    try:
        if doc.is_encrypted:
            auth = doc.authenticate(password or "")
            if auth == 0:
                print("Incorrect password: unable to decrypt PDF.", file=sys.stderr)
                return 2
        doc.save(out_path, encryption=fitz.PDF_ENCRYPT_NONE, garbage=4, deflate=True)
    finally:
        doc.close()
    return 0


def cmd_redact(in_path: str, out_path: str, spec_json_path: str) -> int:
    """True vector PDF redaction via PyMuPDF — permanently destroys redacted text without rasterizing pages."""
    with open(spec_json_path, "r", encoding="utf-8") as f:
        spec = json.load(f)

    keywords = [str(k).strip() for k in spec.get("keywords", []) if str(k).strip()]
    boxes = spec.get("boxes", [])

    doc = pymupdf.open(in_path)
    try:
        for page_idx in range(len(doc)):
            page = doc[page_idx]
            page_num = page_idx + 1
            rect = page.rect
            added = 0

            for kw in keywords:
                hits = page.search_for(kw)
                for h in hits:
                    page.add_redact_annot(h, fill=(0, 0, 0))
                    added += 1

            for b in boxes:
                if int(b.get("pageNumber", 0)) != page_num:
                    continue
                x_pct = float(b.get("xPercent", 0)) / 100.0
                y_pct = float(b.get("yPercent", 0)) / 100.0
                w_pct = max(0.01, float(b.get("widthPercent", 18)) / 100.0)
                h_pct = max(0.01, float(b.get("heightPercent", 5)) / 100.0)
                x0 = max(0.0, rect.width * x_pct)
                y0 = max(0.0, rect.height * y_pct)
                x1 = min(rect.width, x0 + rect.width * w_pct)
                y1 = min(rect.height, y0 + rect.height * h_pct)
                if x1 > x0 and y1 > y0:
                    page.add_redact_annot(pymupdf.Rect(x0, y0, x1, y1), fill=(0, 0, 0))
                    added += 1

            if added > 0:
                page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE)

        _safe_subset_fonts(doc)
        doc.save(
            out_path,
            garbage=4,
            deflate=True,
            deflate_images=True,
            deflate_fonts=True,
            clean=False,
        )
    finally:
        doc.close()
    return 0


def _parse_cell_value(val: str):
    if val is None:
        return ""
    s = str(val).strip()
    if not s:
        return ""
    if re.fullmatch(r"-?\d+(\.\d+)?", s):
        try:
            return int(s) if "." not in s else float(s)
        except ValueError:
            return s
    return s


def cmd_pdf_to_excel(in_path: str, out_path: str, one_sheet: bool = False) -> int:
    """Native PyMuPDF table detection + openpyxl export (like iLovePDF / MyPDF)."""
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment

    wb = openpyxl.Workbook()
    wb.remove(wb.active)

    doc = pymupdf.open(in_path)
    try:
        combined_rows = []
        header_font = Font(bold=True, color="FFFFFF")
        header_fill = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")

        for idx, page in enumerate(doc, start=1):
            page_rows = []
            try:
                tabs = page.find_tables()
                if tabs and tabs.tables:
                    for t in tabs.tables:
                        extracted = t.extract()
                        for r in extracted:
                            cleaned = [_parse_cell_value(c) for c in r]
                            if any(c != "" for c in cleaned):
                                page_rows.append(cleaned)
            except Exception:
                pass

            if not page_rows:
                # Fallback: group words by Y line and split wide horizontal gaps into columns
                words = page.get_text("words")
                words.sort(key=lambda w: (round(w[1] / 4.0), w[0]))
                lines = []
                for w in words:
                    if not lines or abs(lines[-1][0][1] - w[1]) > 5.0:
                        lines.append([w])
                    else:
                        lines[-1].append(w)
                for ln in lines:
                    ln.sort(key=lambda w: w[0])
                    cells = []
                    cur = ln[0][4]
                    prev_x1 = ln[0][2]
                    for w in ln[1:]:
                        if w[0] - prev_x1 > 18.0:
                            cells.append(_parse_cell_value(cur))
                            cur = w[4]
                        else:
                            cur += " " + w[4]
                        prev_x1 = w[2]
                    cells.append(_parse_cell_value(cur))
                    if any(c != "" for c in cells):
                        page_rows.append(cells)

            if not page_rows:
                page_rows = [[f"Page {idx} (No extractable text)"]]

            if one_sheet:
                if idx > 1:
                    combined_rows.append([])
                combined_rows.append([f"--- Page {idx} ---"])
                combined_rows.extend(page_rows)
            else:
                ws = wb.create_sheet(title=f"Page_{idx}")
                for r_idx, row in enumerate(page_rows, start=1):
                    ws.append(row)
                    if r_idx == 1:
                        for c_idx in range(1, len(row) + 1):
                            cell = ws.cell(row=1, column=c_idx)
                            cell.font = header_font
                            cell.fill = header_fill
                            cell.alignment = Alignment(vertical="center")
                for col in ws.columns:
                    max_len = max((len(str(c.value or "")) for c in col), default=8)
                    ws.column_dimensions[col[0].column_letter].width = min(50, max(10, max_len + 3))

        if one_sheet or len(wb.sheetnames) == 0:
            ws = wb.create_sheet(title="Extracted_Data")
            for row in (combined_rows or [["No extractable text"]]):
                ws.append(row)
            for col in ws.columns:
                max_len = max((len(str(c.value or "")) for c in col), default=8)
                ws.column_dimensions[col[0].column_letter].width = min(50, max(10, max_len + 3))

        wb.save(out_path)
    finally:
        doc.close()
    return 0


def cmd_pdf_to_pptx(in_path: str, out_path: str) -> int:
    """Convert PDF pages to editable PowerPoint (.pptx) slides with movable text boxes & embedded images."""
    from pptx import Presentation
    from pptx.dml.color import RGBColor
    from pptx.util import Inches, Pt

    doc = pymupdf.open(in_path)
    try:
        prs = Presentation()
        if len(doc) > 0:
            first_rect = doc[0].rect
            # Match PDF page aspect ratio cleanly in PowerPoint inches (72 pt = 1 inch)
            prs.slide_width = Inches(max(4.0, min(20.0, first_rect.width / 72.0)))
            prs.slide_height = Inches(max(3.0, min(20.0, first_rect.height / 72.0)))

        blank_layout = prs.slide_layouts[6]

        for page in doc:
            slide = prs.slides.add_slide(blank_layout)
            p_rect = page.rect
            scale_x = prs.slide_width / max(1.0, p_rect.width)
            scale_y = prs.slide_height / max(1.0, p_rect.height)

            # 1. Place embedded images as movable picture objects
            seen_xrefs = set()
            for img_info in page.get_images(full=True):
                xref = img_info[0]
                if xref in seen_xrefs:
                    continue
                seen_xrefs.add(xref)
                try:
                    img_rects = page.get_image_rects(xref)
                    base_img = doc.extract_image(xref)
                    img_bytes = base_img.get("image")
                    if not img_bytes or not img_rects:
                        continue
                    for r in img_rects:
                        if r.width < 4 or r.height < 4:
                            continue
                        left = int(max(0, r.x0) * scale_x)
                        top = int(max(0, r.y0) * scale_y)
                        width = int(max(1, r.width) * scale_x)
                        height = int(max(1, r.height) * scale_y)
                        slide.shapes.add_picture(io.BytesIO(img_bytes), left, top, width=width, height=height)
                except Exception:
                    continue

            # 2. Place editable text boxes with font size, bold, italic, and color
            text_dict = page.get_text("dict")
            text_blocks = [b for b in text_dict.get("blocks", []) if b.get("type") == 0]

            if text_blocks:
                for block in text_blocks:
                    x0, y0, x1, y1 = block["bbox"]
                    bw = max(12.0, x1 - x0)
                    bh = max(10.0, y1 - y0)
                    tx_box = slide.shapes.add_textbox(
                        int(max(0, x0) * scale_x),
                        int(max(0, y0) * scale_y),
                        int((bw + 6.0) * scale_x),
                        int((bh + 4.0) * scale_y),
                    )
                    tf = tx_box.text_frame
                    tf.word_wrap = True
                    tf.margin_left = 0
                    tf.margin_right = 0
                    tf.margin_top = 0
                    tf.margin_bottom = 0

                    first_para = True
                    for line in block.get("lines", []):
                        spans = line.get("spans", [])
                        if not spans:
                            continue
                        p = tf.paragraphs[0] if first_para else tf.add_paragraph()
                        first_para = False
                        for span in spans:
                            txt = span.get("text", "")
                            if not txt:
                                continue
                            run = p.add_run()
                            run.text = txt
                            fsize = float(span.get("size", 11.0))
                            run.font.size = Pt(max(6.0, min(72.0, fsize)))
                            flags = int(span.get("flags", 0))
                            if flags & 16:
                                run.font.bold = True
                            if flags & 2:
                                run.font.italic = True
                            color_int = int(span.get("color", 0))
                            r_c = (color_int >> 16) & 0xFF
                            g_c = (color_int >> 8) & 0xFF
                            b_c = color_int & 0xFF
                            run.font.color.rgb = RGBColor(r_c, g_c, b_c)
            elif not seen_xrefs:
                # Scanned/vector-only page fallback: render compact JPEG slide
                pix = page.get_pixmap(dpi=130)
                img_bytes = pix.tobytes("jpeg", jpg_quality=80)
                slide.shapes.add_picture(
                    io.BytesIO(img_bytes), 0, 0, width=prs.slide_width, height=prs.slide_height
                )

        prs.save(out_path)
    finally:
        doc.close()
    return 0


def cmd_pdf_to_jpg(in_path: str, out_path: str, dpi: int = 180, fmt: str = "jpg") -> int:
    """Native MuPDF C++ page renderer — crisp fonts, gradients, transparency, zero browser font drift."""
    import zipfile

    fmt_norm = "png" if (fmt or "").lower() == "png" else "jpg"
    dpi_val = max(72, min(350, int(dpi or 180)))
    doc = pymupdf.open(in_path)
    try:
        page_count = len(doc)
        if page_count == 0:
            raise ValueError("PDF has 0 pages.")

        if page_count == 1:
            pix = doc[0].get_pixmap(dpi=dpi_val, alpha=False)
            if fmt_norm == "png":
                pix.save(out_path)
            else:
                with open(out_path, "wb") as f:
                    f.write(pix.tobytes("jpeg", jpg_quality=92))
        else:
            with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
                for idx, page in enumerate(doc, start=1):
                    pix = page.get_pixmap(dpi=dpi_val, alpha=False)
                    img_bytes = (
                        pix.tobytes("png")
                        if fmt_norm == "png"
                        else pix.tobytes("jpeg", jpg_quality=92)
                    )
                    zf.writestr(f"page_{idx:03d}.{fmt_norm}", img_bytes)
    finally:
        doc.close()
    return 0


def cmd_merge_zip(in_zip_path: str, out_path: str) -> int:
    """Merge ordered PDFs inside a ZIP natively with PyMuPDF (preserves outlines, forms, deduplicates fonts)."""
    import zipfile

    out_doc = pymupdf.open()
    try:
        with zipfile.ZipFile(in_zip_path, "r") as zf:
            names = sorted(n for n in zf.namelist() if n.lower().endswith(".pdf"))
            if not names:
                raise ValueError("No PDF files found in merge bundle.")
            for name in names:
                pdf_bytes = zf.read(name)
                src = pymupdf.open(stream=pdf_bytes, filetype="pdf")
                try:
                    out_doc.insert_pdf(src)
                finally:
                    src.close()

        _safe_subset_fonts(out_doc)
        out_doc.save(
            out_path,
            garbage=4,
            deflate=True,
            deflate_images=True,
            deflate_fonts=True,
            clean=False,
        )
    finally:
        out_doc.close()
    return 0


def cmd_crop(in_path: str, out_path: str, spec_json_path: str) -> int:
    """Native PyMuPDF cropbox — trims margins without losing bookmarks, forms, or vector streams."""
    with open(spec_json_path, "r", encoding="utf-8") as f:
        spec = json.load(f)

    top_pt = float(spec.get("top", 0))
    bottom_pt = float(spec.get("bottom", 0))
    left_pt = float(spec.get("left", 0))
    right_pt = float(spec.get("right", 0))
    target_pages = set(int(p) for p in spec.get("pages", []) if int(p) > 0)

    doc = pymupdf.open(in_path)
    try:
        for idx, page in enumerate(doc, start=1):
            if target_pages and idx not in target_pages:
                continue
            r = page.rect
            x0 = min(r.x1 - 36, r.x0 + max(0.0, left_pt))
            y0 = min(r.y1 - 36, r.y0 + max(0.0, top_pt))
            x1 = max(x0 + 36, r.x1 - max(0.0, right_pt))
            y1 = max(y0 + 36, r.y1 - max(0.0, bottom_pt))
            page.set_cropbox(pymupdf.Rect(x0, y0, x1, y1))

        doc.save(
            out_path,
            garbage=4,
            deflate=True,
            deflate_images=True,
            deflate_fonts=True,
            clean=False,
        )
    finally:
        doc.close()
    return 0


def main() -> int:
    if len(sys.argv) < 2:
        print(
            "Usage: pdf_native_ops.py <compress|optimize|repair|protect|unlock|redact|pdf-to-excel|pdf-to-pptx> ...",
            file=sys.stderr,
        )
        return 1

    subcmd = sys.argv[1].lower()
    try:
        if subcmd == "compress":
            if len(sys.argv) < 5:
                print("Usage: pdf_native_ops.py compress <in.pdf> <out.pdf> <level>", file=sys.stderr)
                return 1
            return cmd_compress(sys.argv[2], sys.argv[3], sys.argv[4])

        if subcmd == "optimize":
            if len(sys.argv) < 4:
                print("Usage: pdf_native_ops.py optimize <in.pdf> <out.pdf> [mode]", file=sys.stderr)
                return 1
            mode = sys.argv[4] if len(sys.argv) >= 5 else "screen"
            return cmd_optimize(sys.argv[2], sys.argv[3], mode)

        if subcmd == "repair":
            if len(sys.argv) < 4:
                print("Usage: pdf_native_ops.py repair <in.pdf> <out.pdf>", file=sys.stderr)
                return 1
            return cmd_repair(sys.argv[2], sys.argv[3])

        if subcmd == "protect":
            if len(sys.argv) < 5:
                print("Usage: pdf_native_ops.py protect <in.pdf> <out.pdf> <user_pw> [owner_pw]", file=sys.stderr)
                return 1
            owner_pw = sys.argv[5] if len(sys.argv) >= 6 else None
            return cmd_protect(sys.argv[2], sys.argv[3], sys.argv[4], owner_pw)

        if subcmd == "unlock":
            if len(sys.argv) < 4:
                print("Usage: pdf_native_ops.py unlock <in.pdf> <out.pdf> [password]", file=sys.stderr)
                return 1
            pw = sys.argv[4] if len(sys.argv) >= 5 else ""
            return cmd_unlock(sys.argv[2], sys.argv[3], pw)

        if subcmd == "redact":
            if len(sys.argv) < 5:
                print("Usage: pdf_native_ops.py redact <in.pdf> <out.pdf> <spec.json>", file=sys.stderr)
                return 1
            return cmd_redact(sys.argv[2], sys.argv[3], sys.argv[4])

        if subcmd == "pdf-to-excel":
            if len(sys.argv) < 4:
                print("Usage: pdf_native_ops.py pdf-to-excel <in.pdf> <out.xlsx> [one_sheet]", file=sys.stderr)
                return 1
            one_sheet = len(sys.argv) >= 5 and sys.argv[4].lower() in ("1", "true", "yes")
            return cmd_pdf_to_excel(sys.argv[2], sys.argv[3], one_sheet)

        if subcmd == "pdf-to-pptx":
            if len(sys.argv) < 4:
                print("Usage: pdf_native_ops.py pdf-to-pptx <in.pdf> <out.pptx>", file=sys.stderr)
                return 1
            return cmd_pdf_to_pptx(sys.argv[2], sys.argv[3])

        if subcmd == "pdf-to-jpg":
            if len(sys.argv) < 4:
                print("Usage: pdf_native_ops.py pdf-to-jpg <in.pdf> <out> [dpi] [fmt]", file=sys.stderr)
                return 1
            dpi = int(sys.argv[4]) if len(sys.argv) >= 5 else 180
            fmt = sys.argv[5] if len(sys.argv) >= 6 else "jpg"
            return cmd_pdf_to_jpg(sys.argv[2], sys.argv[3], dpi, fmt)

        if subcmd == "merge":
            if len(sys.argv) < 4:
                print("Usage: pdf_native_ops.py merge <in.zip> <out.pdf>", file=sys.stderr)
                return 1
            return cmd_merge_zip(sys.argv[2], sys.argv[3])

        if subcmd == "crop":
            if len(sys.argv) < 5:
                print("Usage: pdf_native_ops.py crop <in.pdf> <out.pdf> <spec.json>", file=sys.stderr)
                return 1
            return cmd_crop(sys.argv[2], sys.argv[3], sys.argv[4])

        print(f"Unknown subcommand: {subcmd}", file=sys.stderr)
        return 1
    except Exception as exc:
        print(f"PDF operation '{subcmd}' failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
