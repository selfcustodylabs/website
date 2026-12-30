#!/usr/bin/env python3
"""Generate per-page Open Graph images for all docs.

Walks docs/**/*.md and *.mdx, parses the frontmatter title, and renders a 1200x630 PNG
to static/img/og/ following the URL slug structure. Writes a manifest file
at src/data/ogManifest.json mapping doc URL paths to image paths.

Design system
-------------
Left column carries the words: site name, section trail, title. Between it and
the band runs a strip of steel with eleven places, punched where the SHA-256 of
the page URL has a 1. Right band carries the evidence: a section photograph, or
a drawing of what the page explains (og_theme.py). Everything is derived from
the URL, so regenerating produces byte-identical output and git stays quiet.

The site-wide card is the homepage's steel plate with three words punched.

Fonts: Archivo for the words, Martian Mono for values in the drawings, both cut
into scripts/assets/fonts/.
"""
import json
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageStat

sys.path.insert(0, str(Path(__file__).resolve().parent))
from og_theme import (  # noqa: E402
    AMBER, BAND_BG, BAND_X, BAND_W, BG, DISPLAY_BOLD, HEIGHT, MUTED,
    MUTED_BRIGHT, MOTIF_BY_URL, ON_STEEL, PAD, PHOTO_TARGET_LUMA, SCALE,
    STEEL_RULE, STEEL_SHADE, STRIP_HOLES, STRIP_W, TEXT_MAX_W, TEXT_SEMI, WHITE,
    WIDTH, draw_motif, entropy_bytes, font, punch, steel,
)

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
NOTES = ROOT / "notes"
IMG_DIR = ROOT / "static" / "img"
OG_DIR = IMG_DIR / "og"
MANIFEST = ROOT / "src" / "data" / "ogManifest.json"
BRAND_CARD = IMG_DIR / "social-card.png"
LOGO_MARK = Path(__file__).resolve().parent / "assets" / "logo-mark.png"

FRONTMATTER_RE = re.compile(r"^---\n(.*?)\n---", re.DOTALL)
TITLE_RE = re.compile(r'^title:\s*"?(.*?)"?\s*$', re.MULTILINE)
SLUG_RE = re.compile(r'^slug:\s*"?(.*?)"?\s*$', re.MULTILINE)

# Section label shown in the breadcrumb eyebrow, keyed by top-level docs dir.
SECTION_LABELS = {
    "advanced": "Advanced",
    "bitcoin-node": "Bitcoin Node",
    "coreboot": "Coreboot",
    "learn": "Learn",
    "libreboot": "Libreboot",
    "nostr-signing-device": "Nostr Signing Device",
    "reference": "Reference",
    "security": "Security",
    "seedsigner": "SeedSigner",
    "wallet-setup": "Wallet Setup",
}

# Photographs used in the right band. Exact URL matches win over prefixes.
# Only real photographs qualify: UI screenshots and printed diagrams turn to
# unreadable mush once cropped to the band. Dice covers every page about rolling
# your own entropy, which is what the seed-generation and passphrase guides are.
PHOTO_EXACT = {
    "/docs/learn/keys/": "seed/dice.webp",
    "/docs/learn/keys/seed/": "seed/dice.webp",
    "/docs/learn/keys/random/": "seed/dice.webp",
    "/docs/learn/keys/passphrase/": "seed/dice.webp",
    "/docs/security/": "seed/dice.webp",
    "/docs/wallet-setup/backup-verification/": "seed/metalseed.webp",
    "/docs/reference/faq/lost-seed/": "seed/metalseed.webp",
    "/docs/advanced/bitcoin-computer/": "libreboot/plug.webp",
    "/docs/advanced/bitcoin-computer/choice/": "coreboot/t430s.webp",
    "/docs/advanced/bitcoin-computer/setup/": "libreboot/floating-setup.webp",
    "/docs/libreboot/build/": "libreboot/floating-setup.webp",
    "/docs/libreboot/build-flashprog/": "libreboot/plug.webp",
    "/docs/libreboot/flashing-bios/": "libreboot/soic8.webp",
    "/docs/libreboot/requirements/": "libreboot/dual-chip.webp",
    "/docs/libreboot/update-bios/": "libreboot/floating-clip.webp",
    "/docs/libreboot/raspberry-pico/": "libreboot/pico.webp",
    "/docs/libreboot/raspberry-pico/build-serprog/": "libreboot/connection.webp",
    "/docs/coreboot/build/": "coreboot/connection.webp",
    "/docs/coreboot/requirements/": "coreboot/connection.webp",
    "/docs/coreboot/external-flashing/": "libreboot/connection.webp",
    "/docs/libreboot/raspberry-pico/connection/": "libreboot/floating-setup.webp",
    "/docs/coreboot/internal/flashing-bios/": "coreboot/connection.webp",
}

PHOTO_PREFIX = {
    "/docs/libreboot/": "libreboot/t480s.webp",
    "/docs/coreboot/": "coreboot/t430s.webp",
    "/docs/nostr-signing-device/": "nsd/nsd.webp",
    "/docs/seedsigner/": "seedsigner/finished-microsd.webp",
}


def parse_frontmatter(text):
    m = FRONTMATTER_RE.match(text)
    if not m:
        return None, None
    fm = m.group(1)
    title = TITLE_RE.search(fm)
    slug = SLUG_RE.search(fm)
    return (title.group(1).strip() if title else None,
            slug.group(1).strip() if slug else None)


def doc_path_to_url(md_path: Path):
    """Compute the public URL slug for a doc file (e.g. /docs/learn/keys/seed/).

    README.md and index.md collapse to the parent directory URL.
    Frontmatter slug fields are ignored: file path always matches the canonical URL.
    """
    rel = md_path.relative_to(DOCS).with_suffix("")
    parts = list(rel.parts)
    if parts and parts[-1].lower() in ("index", "readme"):
        parts.pop()
    return "/docs/" + "/".join(parts) + ("/" if parts else "")


def url_to_image_name(url: str) -> str:
    """Convert /docs/learn/keys/seed/ -> learn-keys-seed.png (and /docs/ -> docs-index.png)."""
    s = url.strip("/").removeprefix("docs").strip("/")
    if not s:
        return "docs-index.png"
    return s.replace("/", "-") + ".png"


def breadcrumb(url: str) -> str:
    """Section trail over the title: /docs/learn/keys/seed/ -> Learn / Keys."""
    if url.startswith("/notes/"):
        return "Field notes"
    parts = [p for p in url.strip("/").split("/") if p][1:]
    if not parts:
        return "Guides"
    trail = [SECTION_LABELS.get(parts[0], parts[0].replace("-", " "))]
    if len(parts) > 2:
        trail.append(parts[1].replace("-", " "))
    return " / ".join(t[0].upper() + t[1:] for t in trail)


def motif_for(url: str) -> str:
    """Motif for a page with no photograph. Missing entries are a hard error so a
    new doc can never silently fall back to unrelated artwork."""
    try:
        return MOTIF_BY_URL[url]
    except KeyError:
        raise SystemExit(
            f"no motif mapped for {url}; add it to MOTIF_BY_URL in scripts/og_theme.py"
        )


def photo_for(url: str):
    rel = PHOTO_EXACT.get(url)
    if rel is None:
        for prefix, candidate in PHOTO_PREFIX.items():
            if url.startswith(prefix):
                rel = candidate
                break
    if rel is None:
        return None
    p = IMG_DIR / rel
    return p if p.exists() else None


def wrap_text(draw, text, fnt, max_width):
    words = text.split()
    lines, cur = [], []
    for w in words:
        trial = " ".join(cur + [w])
        if draw.textlength(trial, font=fnt) <= max_width or not cur:
            cur.append(w)
        else:
            lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return lines


def fit_title(draw, title, max_width, max_height, max_lines=4):
    """Largest display size where the title fits both the line count and the body height."""
    for size in (64, 59, 54, 50, 46, 42, 38):
        fnt = font(DISPLAY_BOLD, size)
        lines = wrap_text(draw, title, fnt, max_width)
        if len(lines) <= max_lines and len(lines) * int(size * 1.09) * SCALE <= max_height:
            return fnt, lines, size
    fnt = font(DISPLAY_BOLD, 38)
    return fnt, wrap_text(draw, title, fnt, max_width)[:max_lines], 38


def draw_photo_band(img, photo_path, url):
    """Cover-crop the photo into the band, toned down to sit with the drawings.

    The crop window is offset deterministically by URL, so the handful of pages
    that share a photograph (the dice, the ThinkPads, the NSD board) are framed
    differently instead of rendering as duplicates."""
    band_w, band_h = BAND_W * SCALE, HEIGHT * SCALE
    src = Image.open(photo_path).convert("RGB")
    ratio = max(band_w / src.width, band_h / src.height)
    src = src.resize(
        (max(band_w, int(src.width * ratio)), max(band_h, int(src.height * ratio))),
        Image.LANCZOS,
    )
    slack_x, slack_y = src.width - band_w, src.height - band_h
    shift = entropy_bytes(url + "#crop", 2)
    left = int(slack_x * (0.18 + 0.64 * shift[0] / 255))
    top = int(slack_y * (0.18 + 0.64 * shift[1] / 255))
    crop = src.crop((left, top, left + band_w, top + band_h))

    # Normalise exposure first. The source photos range from a white-background
    # product shot to a near-black laptop screen; without this the dark ones
    # disappear into the band once the scrim goes on.
    mean = ImageStat.Stat(crop.convert("L")).mean[0]
    gain = min(2.8, max(0.70, PHOTO_TARGET_LUMA / max(mean, 1.0)))
    if abs(gain - 1.0) > 0.02:
        crop = crop.point(lambda v: min(255, int(v * gain)))

    # Pull half of the colour out, so photographs from many sources read as one
    # set, and sink the rest a little so the title stays the brightest thing.
    crop = Image.blend(crop, crop.convert("L").convert("RGB"), 0.5)
    crop = Image.blend(Image.new("RGB", crop.size, BG), crop, 0.78)
    img.paste(crop, (BAND_X * SCALE, 0))


def render_card(title, url, out_path):
    img = Image.new("RGB", (WIDTH * SCALE, HEIGHT * SCALE), BG)
    draw = ImageDraw.Draw(img)

    # Right band
    draw.rectangle([(BAND_X * SCALE, 0), (WIDTH * SCALE, HEIGHT * SCALE)], fill=BAND_BG)
    photo = photo_for(url)
    if photo:
        draw_photo_band(img, photo, url)
    else:
        draw_motif(img, url, motif_for(url))
    # The strip: eleven places from the first bits of the page's hash.
    plate = steel(STRIP_W * SCALE, HEIGHT * SCALE)
    img.paste(plate, (BAND_X * SCALE, 0))
    bits = int.from_bytes(entropy_bytes(url, 2), "big") >> (16 - STRIP_HOLES)
    step = HEIGHT / STRIP_HOLES
    for i in range(STRIP_HOLES):
        on = bits >> (STRIP_HOLES - 1 - i) & 1
        punch(draw, BAND_X + STRIP_W / 2, step * (i + 0.5), 7.5, on)

    # Site name behind the site's round mark
    by = PAD
    draw.ellipse([(PAD * SCALE, (by + 5) * SCALE), ((PAD + 14) * SCALE, (by + 19) * SCALE)],
                 fill=AMBER)
    draw.text(((PAD + 26) * SCALE, by * SCALE), "Self Custody Labs",
              font=font(DISPLAY_BOLD, 21), fill=WHITE)

    # Body: trail and title travel together, optically centred between the name
    # and the footer, so short and four-line titles both sit right.
    body_top, body_bottom = 140 * SCALE, (HEIGHT - PAD - 62) * SCALE
    trail_f = font(TEXT_SEMI, 24)
    trail_block = 50 * SCALE
    title_f, lines, size = fit_title(
        draw, title, TEXT_MAX_W * SCALE, body_bottom - body_top - trail_block
    )
    line_h = int(size * 1.09) * SCALE
    block_h = trail_block + len(lines) * line_h
    gy = body_top + (body_bottom - body_top - block_h) // 2

    draw.text((PAD * SCALE, gy), breadcrumb(url), font=trail_f, fill=AMBER)
    ty = gy + trail_block
    for i, line in enumerate(lines):
        draw.text((PAD * SCALE, ty + i * line_h), line, font=title_f, fill=WHITE)

    draw.text((PAD * SCALE, (HEIGHT - PAD - 24) * SCALE), "selfcustodylabs.com",
              font=font(TEXT_SEMI, 22), fill=MUTED)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    card = img.resize((WIDTH, HEIGHT), Image.LANCZOS)
    if photo:
        # 256 dithered colours keep a photo card well under the 300 KB that some
        # chat apps stop previewing at.
        card = card.quantize(256, method=Image.Quantize.MEDIANCUT,
                             dither=Image.Dither.FLOYDSTEINBERG)
    card.save(out_path, "PNG", optimize=True)


# The words the homepage's plate opens with, by their places in the BIP39 list
# (EXAMPLE in src/components/landing/SeedPlate.jsx).
BRAND_WORDS = (("REWARD", 0b10111000101), ("SYMPTOM", 0b11011100100), ("RUDE", 0b10111100111))


def render_brand_card(out_path):
    """The site-wide card, for every route without its own: the homepage's words
    on the left and its steel plate, three words punched, on the right."""
    img = Image.new("RGB", (WIDTH * SCALE, HEIGHT * SCALE), BG)
    draw = ImageDraw.Draw(img)

    mark_px = 92
    mark = Image.open(LOGO_MARK).convert("RGBA").resize(
        (mark_px * SCALE, mark_px * SCALE), Image.LANCZOS)
    img.paste(mark, (PAD * SCALE, 64 * SCALE), mark)
    draw.text(((PAD + mark_px + 20) * SCALE, (64 + mark_px // 2) * SCALE), "Self Custody Labs",
              font=font(DISPLAY_BOLD, 27), fill=WHITE, anchor="lm")

    title_f = font(DISPLAY_BOLD, 64)
    for i, line in enumerate(("Hold your own", "Bitcoin keys.")):
        draw.text((PAD * SCALE, (246 + i * 68) * SCALE), line, font=title_f, fill=WHITE)
    text_f = font(TEXT_SEMI, 25)
    for i, line in enumerate(("Dice-rolled seeds, air-gapped signing,", "your own node.")):
        draw.text((PAD * SCALE, (412 + i * 34) * SCALE), line, font=text_f, fill=MUTED_BRIGHT)
    draw.text((PAD * SCALE, (HEIGHT - PAD - 24) * SCALE), "selfcustodylabs.com",
              font=font(TEXT_SEMI, 22), fill=AMBER)

    # The plate, running off the right edge as if it lies half in frame.
    px, py, pw, ph = 598, 64, WIDTH - 598 + 20, HEIGHT - 128
    mask = Image.new("L", (pw * SCALE, ph * SCALE), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [(0, 0), (pw * SCALE, ph * SCALE)], radius=12 * SCALE, fill=255)
    base = Image.new("RGB", mask.size, STEEL_SHADE)
    img.paste(base, (px * SCALE, (py + 4) * SCALE), mask)
    img.paste(steel(pw * SCALE, ph * SCALE), (px * SCALE, py * SCALE), mask)

    num_f, word_f = font(TEXT_SEMI, 21), font(DISPLAY_BOLD, 25)
    rows, pad = 8, 22
    row_h = (ph - 2 * pad) / rows
    for r in range(rows):
        cy = py + pad + row_h * (r + 0.5)
        if r:
            y = (cy - row_h / 2) * SCALE
            draw.line([((px + 22) * SCALE, y), (WIDTH * SCALE, y)], fill=STEEL_RULE, width=SCALE)
        draw.text(((px + 36) * SCALE, cy * SCALE), str(r + 1), font=num_f, fill=ON_STEEL, anchor="mm")
        word, value = BRAND_WORDS[r] if r < len(BRAND_WORDS) else (None, 0)
        for c in range(11):
            cx = px + 74 + c * 27 + (c // 4) * 11
            punch(draw, cx, cy, 11, value >> (10 - c) & 1)
        if word:
            draw.text(((px + 392) * SCALE, cy * SCALE), word, font=word_f, fill=ON_STEEL, anchor="lm")

    img.resize((WIDTH, HEIGHT), Image.LANCZOS).save(out_path, "PNG", optimize=True)


def main():
    OG_DIR.mkdir(parents=True, exist_ok=True)
    manifest, cards = {}, []
    # .mdx too: four docs are MDX, and until Oct 2026 this loop missed them,
    # so they silently shipped the generic social card.
    for md in sorted([*DOCS.rglob("*.md"), *DOCS.rglob("*.mdx")]):
        text = md.read_text(encoding="utf-8")
        title, _slug = parse_frontmatter(text)
        if not title:
            continue
        url = doc_path_to_url(md)
        image_name = url_to_image_name(url)
        cards.append((title, url, OG_DIR / image_name))
        manifest[url] = f"/img/og/{image_name}"
    # Field notes: the blog plugin routes notes/<name>.md to /notes/<name>/
    # (no date in the file name, no slug), so the URL comes from the path here too.
    for md in sorted(NOTES.glob("*.md")):
        title, _slug = parse_frontmatter(md.read_text(encoding="utf-8"))
        if not title:
            continue
        url = f"/notes/{md.stem}/"
        image_name = url_to_image_name(url)
        cards.append((title, url, OG_DIR / image_name))
        manifest[url] = f"/img/og/{image_name}"
    with ProcessPoolExecutor() as pool:
        for job in [pool.submit(render_card, *card) for card in cards]:
            job.result()
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n")
    render_brand_card(BRAND_CARD)
    print(f"Generated {len(cards)} OG images + social-card.png, "
          f"manifest at {MANIFEST.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
