#!/usr/bin/env python3
"""Generates the SVG templates of the Gesellschaftspyramide (labelled-figure) and prints the label positions.
Run: python3 .vibe/sketches/pyramide.py  -> src/images/gesellschaftspyramide-{3,4,5}.svg
The SVG holds no text: the names of the tiers are the `labels` of the labelled-figure (translatable).
viewBox 400 x 320; the pyramid spans y = 24 .. 296, apex at x = 200, base from x = 20 to 380."""
import os
W, H = 400, 320
TOP, BOT = 24.0, 296.0
APEX = 200.0
HALF = 180.0
FILLS = ["#e0b84a", "#d79a4e", "#c9855a", "#b8765e", "#a56a5a"]  # from the top: gold, sand, clay, brown tones
def half_at(y):
    return HALF * (y - TOP) / (BOT - TOP)
def svg(n):
    step = (BOT - TOP) / n
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">']
    for i in range(n):
        y0, y1 = TOP + i * step, TOP + (i + 1) * step
        gap = 1.5
        a0, a1 = half_at(y0) + (gap if i else 0), half_at(y1) - gap
        if i == 0:
            pts = f"{APEX:.1f},{y0 + 1:.1f} {APEX + a1:.1f},{y1 - gap:.1f} {APEX - a1:.1f},{y1 - gap:.1f}"
        else:
            pts = f"{APEX - a0:.1f},{y0 + gap:.1f} {APEX + a0:.1f},{y0 + gap:.1f} {APEX + a1:.1f},{y1 - gap:.1f} {APEX - a1:.1f},{y1 - gap:.1f}"
        out.append(f'<polygon points="{pts}" fill="{FILLS[i * (5 // n) if n < 5 else i]}" stroke="#5b4a2a" stroke-width="2" stroke-linejoin="round"/>')
    out.append("</svg>")
    return "\n".join(out) + "\n"
def labels(n):
    step = (BOT - TOP) / n
    pos = [(50, round((TOP + (i + 0.55) * step) / H * 100, 1)) for i in range(n)]
    return pos
if __name__ == "__main__":
    os.makedirs("src/images", exist_ok=True)
    for n in (3, 4, 5):
        open(f"src/images/gesellschaftspyramide-{n}.svg", "w").write(svg(n))
        print(n, labels(n))
