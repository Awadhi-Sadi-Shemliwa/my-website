#!/usr/bin/env python3
"""
make-og.py — regenerate the social card and the PWA/Apple icons.

Everything is composed from the existing brand assets so the output stays in
step with the site: the signature wordmark (public/logo-mark.webp), the near-
black brand ground, the aurora glow and the Tanzanian flag bar.

    python scripts/og/make-og.py

Writes public/og-image.png (1200x630), public/icon-512.png, public/icon-192.png
and public/apple-touch-icon.png (180x180).
"""
from __future__ import annotations

import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUBLIC = os.path.join(ROOT, "public")
WORDMARK = os.path.join(PUBLIC, "logo-mark.webp")

BG = (5, 7, 13, 255)          # #05070d — the site's dark ground
TZ_GREEN = (30, 181, 58)      # #1eb53a
TZ_YELLOW = (252, 209, 22)    # #fcd116
TZ_BLUE = (0, 163, 221)       # #00a3dd

FONTS = "C:/Windows/Fonts"


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    """A system font, falling back to Pillow's default if it is missing."""
    for candidate in (os.path.join(FONTS, name), name):
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            continue
    return ImageFont.load_default()


def tracked_text(draw, xy, text, fnt, fill, tracking=0.0, anchor_center=True):
    """Draw text with letter-spacing — Pillow has no tracking of its own."""
    widths = [draw.textlength(ch, font=fnt) for ch in text]
    total = sum(widths) + tracking * max(len(text) - 1, 0)
    x, y = xy
    if anchor_center:
        x -= total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += w + tracking
    return total


def backdrop(w: int, h: int, bar: int) -> Image.Image:
    """Brand ground + aurora + faint grid + flag bars, at any size."""
    img = Image.new("RGBA", (w, h), BG)

    # Aurora: flag green lifting from the top-left, flag blue from the
    # bottom-right. Kept low-alpha and heavily blurred — it should read as a
    # glow behind the ground, never as a gradient wash over it.
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse([-w * 0.30, -h * 0.55, w * 0.42, h * 0.45], fill=TZ_GREEN + (58,))
    g.ellipse([w * 0.58, h * 0.55, w * 1.30, h * 1.55], fill=TZ_BLUE + (52,))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=max(w, h) * 0.16))
    img = Image.alpha_composite(img, glow)

    # Grid, matching the .grid-bg overlay on the site.
    grid = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grid)
    step = max(int(w / 25), 16)
    line = (255, 255, 255, 9)
    for x in range(0, w, step):
        gd.line([(x, 0), (x, h)], fill=line, width=1)
    for y in range(0, h, step):
        gd.line([(0, y), (w, y)], fill=line, width=1)
    img = Image.alpha_composite(img, grid)

    # Flag bars, top and bottom.
    d = ImageDraw.Draw(img)
    third = w / 3
    for i, colour in enumerate((TZ_GREEN, TZ_YELLOW, TZ_BLUE)):
        x0, x1 = i * third, (i + 1) * third
        d.rectangle([x0, 0, x1, bar], fill=colour + (255,))
        d.rectangle([x0, h - bar, x1, h], fill=colour + (255,))

    return img


def wordmark(target_width: int) -> Image.Image:
    """The signature, scaled to a width and kept white on transparency.

    The source file carries uneven transparent padding, so crop to the ink
    first — otherwise every "centred" composition sits visibly off-centre.
    """
    mark = Image.open(WORDMARK).convert("RGBA")
    box = mark.getbbox()
    if box:
        mark = mark.crop(box)
    scale = target_width / mark.width
    return mark.resize(
        (target_width, max(int(mark.height * scale), 1)), Image.LANCZOS
    )


def make_og() -> None:
    W, H = 1200, 630
    img = backdrop(W, H, bar=8)
    d = ImageDraw.Draw(img)

    mark = wordmark(560)
    subtitle_f = font("segoeuib.ttf", 25)
    location_f = font("segoeui.ttf", 24)
    domain_f = font("consola.ttf", 19)

    gap_mark, divider_h, gap_div, gap_sub = 30, 4, 30, 24
    sub_h = subtitle_f.size + 8
    loc_h = location_f.size + 8

    block = mark.height + gap_mark + divider_h + gap_div + sub_h + gap_sub + loc_h
    # Nudge the block up so the domain line at the foot keeps clear air above it.
    y = int((H - block) / 2) - 26

    img.alpha_composite(mark, (int((W - mark.width) / 2), y))
    y += mark.height + gap_mark

    bar_w = 150
    x0 = (W - bar_w) / 2
    for i, colour in enumerate((TZ_GREEN, TZ_YELLOW, TZ_BLUE)):
        d.rectangle(
            [x0 + i * bar_w / 3, y, x0 + (i + 1) * bar_w / 3, y + divider_h],
            fill=colour + (255,),
        )
    y += divider_h + gap_div

    tracked_text(
        d,
        (W / 2, y),
        "MSC DATA SCIENCE  ·  ASSOCIATE DATA SCIENTIST  ·  FULL-STACK DEVELOPER",
        subtitle_f,
        (255, 255, 255, 244),
        tracking=1.6,
    )
    y += sub_h + gap_sub

    tracked_text(
        d,
        (W / 2, y),
        "London, United Kingdom",
        location_f,
        (255, 255, 255, 160),
        tracking=0.6,
    )

    tracked_text(
        d,
        (W / 2, H - 66),
        "AWADHISHEMLIWA.ABRDNS.COM",
        domain_f,
        (255, 255, 255, 118),
        tracking=4.2,
    )

    out = os.path.join(PUBLIC, "og-image.png")
    img.convert("RGB").save(out, "PNG", optimize=True)
    print(f"wrote {out} ({img.width}x{img.height})")


def make_icons() -> None:
    """One 512 master, downsampled — square icons need their own composition."""
    S = 512
    img = backdrop(S, S, bar=14)
    d = ImageDraw.Draw(img)

    mark = wordmark(376)
    caption_f = font("consolab.ttf", 24)
    gap, caption_h = 30, caption_f.size + 8

    # Centre the mark *and* its caption as one block, or the icon reads as
    # top-heavy with dead space along the bottom edge.
    top = int((S - (mark.height + gap + caption_h)) / 2)
    img.alpha_composite(mark, (int((S - mark.width) / 2), top))

    tracked_text(
        d,
        (S / 2, top + mark.height + gap),
        "DATA  ·  CODE",
        caption_f,
        (255, 255, 255, 155),
        tracking=6.0,
    )

    for name, size in (
        ("icon-512.png", 512),
        ("icon-192.png", 192),
        ("apple-touch-icon.png", 180),
    ):
        out = os.path.join(PUBLIC, name)
        resized = img if size == S else img.resize((size, size), Image.LANCZOS)
        resized.convert("RGB").save(out, "PNG", optimize=True)
        print(f"wrote {out} ({size}x{size})")


if __name__ == "__main__":
    make_og()
    make_icons()
