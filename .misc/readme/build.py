#!/usr/bin/env python3
"""Writes the README's images, `.misc/readme/*.svg`, from the layouts below.

Run from anywhere with the system Python 3.9 or later; it needs only the standard library:

    python3 .misc/readme/build.py                  # rewrites the SVG files beside this script
    python3 .misc/readme/build.py --dark <dir>     # also writes copies forced to the dark palette

Every image shares one style block: the palette as CSS variables on a solid panel, redefined
under `prefers-color-scheme: dark`, so each image is legible on either GitHub theme. Text widths
come from Helvetica's metrics, padded for the wider system fonts; the build stops when a label
would leave its box or two labels overlap, instead of writing a broken image.
"""

import os
import re
import sys
from xml.sax.saxutils import escape

OUT = os.path.dirname(os.path.abspath(__file__))
W = 960

# Helvetica's advance widths per 1000 units, ASCII 32..126.
HELVETICA = [
    278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
    1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
    667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
    333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
    556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
]
OTHER = {"→": 1000, "←": 1000, "↓": 600, "·": 278, "›": 333, "✓": 800, "✗": 800, "…": 1000,
         "’": 222, "—": 1000, "–": 556, "⇢": 1000, "│": 300, "≤": 584}
SANS_PAD = 1.08  # San Francisco and Segoe UI set a little wider than Helvetica
BOLD_PAD = 1.07
MONO_EM = 0.61

SIZE = {"h": 20, "b": 16, "t": 15, "m": 14, "c": 14}
LEAD = {"h": 26, "b": 21, "t": 20, "m": 19, "c": 19}

STYLE = """
svg { --bg: #ffffff; --frame: #d1d9e0; --ink: #1f2328; --muted: #59636e; --line: #6e7781;
  --bnd: #0969da; --bnd-f: #ddf4ff; --beh: #8250df; --beh-f: #fbefff;
  --dat: #9a6700; --dat-f: #fff8c5; --bad: #cf222e; --bad-f: #ffebe9;
  --neu: #8c959f; --neu-f: #f6f8fa; }
@media (prefers-color-scheme: dark) {
  svg { --bg: #0d1117; --frame: #3d444d; --ink: #f0f6fc; --muted: #9198a1; --line: #9198a1;
    --bnd: #4493f8; --bnd-f: #0c2448; --beh: #ab7df8; --beh-f: #221a3a;
    --dat: #d29922; --dat-f: #2b2111; --bad: #f85149; --bad-f: #3a1618;
    --neu: #656c76; --neu-f: #151b23; }
}
text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica,
  Arial, sans-serif; font-size: 15px; fill: var(--ink); }
.code { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas,
  "Liberation Mono", monospace; font-size: 14px; }
.h { font-size: 20px; font-weight: 600; }
.b { font-size: 16px; font-weight: 600; }
.m { font-size: 14px; fill: var(--muted); }
.panel { fill: var(--bg); stroke: var(--frame); stroke-width: 1; }
.box { stroke-width: 1.5; }
.dash { stroke-dasharray: 6 4; }
.k-bnd { fill: var(--bnd-f); stroke: var(--bnd); } .a-bnd { fill: var(--bnd); }
.k-beh { fill: var(--beh-f); stroke: var(--beh); } .a-beh { fill: var(--beh); }
.k-dat { fill: var(--dat-f); stroke: var(--dat); } .a-dat { fill: var(--dat); }
.k-bad { fill: var(--bad-f); stroke: var(--bad); } .a-bad { fill: var(--bad); }
.k-neu { fill: var(--neu-f); stroke: var(--neu); } .a-neu { fill: var(--ink); }
.k-bg { fill: var(--bg); stroke: var(--neu); }
.ln { fill: none; stroke: var(--line); stroke-width: 1.5; }
.ln-bad { fill: none; stroke: var(--bad); stroke-width: 1.5; }
.hd { fill: var(--line); } .hd-bad { fill: var(--bad); }
.lbg { fill: var(--bg); } .p-bnd { fill: var(--bnd-f); } .p-beh { fill: var(--beh-f); }
"""


def char_width(c, mono, size):
    if mono:
        return MONO_EM * size
    o = ord(c)
    units = HELVETICA[o - 32] if 32 <= o <= 126 else OTHER.get(c, 1000)
    return units * size / 1000


def split_rich(s):
    """`a `code` b` → [("a ", False), ("code", True), (" b", False)]."""
    parts = s.split("`")
    return [(p, i % 2 == 1) for i, p in enumerate(parts) if p]


def seg_width(text, mono, size, bold=False):
    w = sum(char_width(c, mono, size if not mono else SIZE["c"]) for c in text)
    if not mono:
        w *= SANS_PAD * (BOLD_PAD if bold else 1)
    return w


def rich_width(s, cls="t"):
    size = SIZE[cls]
    bold = cls in ("h", "b")
    return sum(seg_width(t, m, size, bold) for t, m in split_rich(s))


def wrap(s, width, cls="t"):
    """Greedy wrap of a rich string, keeping `code` spans whole."""
    tokens = []
    for text, mono in split_rich(s):
        if mono:
            tokens.append("`" + text + "`")
        else:
            tokens.extend(t for t in re.split(r"(\s+)", text) if t)
    lines, cur = [], ""
    for tok in tokens:
        trial = cur + tok
        if cur and not tok.isspace() and rich_width(trial, cls) > width:
            lines.append(cur.rstrip())
            cur = tok
        else:
            cur = trial if (cur or not tok.isspace()) else cur
    if cur.strip():
        lines.append(cur.rstrip())
    return lines


class Fig:
    def __init__(self, name, title, desc):
        self.name, self.title, self.desc = name, title, desc
        self.items = []
        self.texts = []  # (x0, y0, x1, y1, label) for the overlap check
        self.h = 0

    # -- primitives ------------------------------------------------------------------------
    def rect(self, x, y, w, h, cls, rx=8):
        self.items.append(
            '<rect x="%g" y="%g" width="%g" height="%g" rx="%g" class="%s"/>' % (x, y, w, h, rx, cls))
        self.h = max(self.h, y + h)

    def text(self, x, y, s, cls="t", anchor="start", accent=None, check=True):
        """One line of rich text with its baseline at y."""
        width = rich_width(s, cls)
        x0 = {"start": x, "middle": x - width / 2, "end": x - width}[anchor]
        size = SIZE[cls]
        spans = []
        for t, mono in split_rich(s):
            c = "code" if mono else ""
            spans.append('<tspan class="%s">%s</tspan>' % (c, escape(t)) if c else escape(t))
        classes = " ".join(c for c in (cls if cls != "t" else "", accent and "a-" + accent) if c)
        attr = ' class="%s"' % classes if classes else ""
        anchor_attr = "" if anchor == "start" else ' text-anchor="%s"' % anchor
        self.items.append('<text x="%g" y="%g"%s%s xml:space="preserve">%s</text>'
                          % (x, y, attr, anchor_attr, "".join(spans)))
        if check:
            self.texts.append((x0, y - size * 0.78, x0 + width, y + size * 0.22, s))
        self.h = max(self.h, y + 6)
        return x0, x0 + width

    def label(self, x, y, s, cls="m", anchor="middle", on=None):
        """An arrow's label on a plate of the fill beneath it (`on`, a box kind), baseline at y."""
        width = rich_width(s, cls)
        x0 = {"start": x, "middle": x - width / 2, "end": x - width}[anchor]
        size = SIZE[cls]
        self.items.append('<rect x="%g" y="%g" width="%g" height="%g" class="%s"/>'
                          % (x0 - 3, y - size * 0.85, width + 6, size * 1.15, "p-" + on if on else "lbg"))
        self.text(x, y, s, cls, anchor)

    def arrow(self, pts, bad=False, dashed=False, head=True):
        (x1, y1), (x2, y2) = pts[-2], pts[-1]
        L = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
        ux, uy = (x2 - x1) / L, (y2 - y1) / L
        hl, hw = 10, 5
        line = list(pts)
        if head:
            line[-1] = (x2 - ux * (hl - 1), y2 - uy * (hl - 1))
        d = " ".join("%g,%g" % p for p in line)
        cls = ("ln-bad" if bad else "ln") + (" dash" if dashed else "")
        self.items.append('<polyline points="%s" class="%s"/>' % (d, cls))
        if head:
            bx, by = x2 - ux * hl, y2 - uy * hl
            poly = [(x2, y2), (bx - uy * hw, by + ux * hw), (bx + uy * hw, by - ux * hw)]
            self.items.append('<polygon points="%s" class="%s"/>'
                              % (" ".join("%g,%g" % p for p in poly), "hd-bad" if bad else "hd"))

    # -- composites ------------------------------------------------------------------------
    def box(self, x, y, w, kind, title=None, lines=(), h=None, dashed=False, pad=12,
            title_accent=True, wrap_to=None):
        """A box with a bold title and wrapped lines; returns its height.

        A line is a rich string, or (cls, rich string) with cls "m" (muted) or "c" (one code
        line, never wrapped)."""
        inner = (wrap_to or w) - 2 * pad
        rows = []
        if title:
            for t in wrap(title, inner, "b"):
                rows.append(("b", t))
        for ln in lines:
            cls, s = ln if isinstance(ln, tuple) else ("t", ln)
            if cls == "gap":
                rows.append(("gap", ""))
                continue
            if cls == "c":
                rows.append(("t", "`%s`" % s))
                continue
            for t in wrap(s, inner, cls):
                rows.append((cls, t))
        content = sum(LEAD[c] if c != "gap" else 8 for c, _ in rows)
        hh = h if h is not None else content + 2 * pad - 4
        self.rect(x, y, w, hh, "box k-%s%s" % (kind, " dash" if dashed else ""))
        cy = y + pad - 4
        for cls, t in rows:
            if cls == "gap":
                cy += 8
                continue
            cy += LEAD[cls]
            accent = kind if (cls == "b" and title_accent) else None
            x0, x1 = self.text(x + pad, cy - 5, t, cls, accent=accent)
            if x1 > x + w - pad + 0.5:
                raise SystemExit("%s: %r leaves its box by %.0f px" % (self.name, t, x1 - (x + w - pad)))
        if content + 2 * pad - 4 > hh + 0.5:
            raise SystemExit("%s: box %r is %d px short" % (self.name, title, content + 2 * pad - 4 - hh))
        return hh

    # -- output ----------------------------------------------------------------------------
    def check(self):
        t = self.texts
        for i in range(len(t)):
            for j in range(i + 1, len(t)):
                a, b = t[i], t[j]
                if a[0] < b[2] - 1 and b[0] < a[2] - 1 and a[1] < b[3] - 1 and b[1] < a[3] - 1:
                    raise SystemExit("%s: %r overlaps %r" % (self.name, a[4], b[4]))
            if t[i][0] < 0 or t[i][2] > W:
                raise SystemExit("%s: %r leaves the image" % (self.name, t[i][4]))

    def svg(self, height=None):
        self.check()
        H = height or self.h + 24
        head = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" role="img" '
                'aria-labelledby="title desc">\n<title id="title">%s</title>\n'
                '<desc id="desc">%s</desc>\n<style>%s</style>\n'
                % (W, H, escape(self.title), escape(self.desc), STYLE))
        panel = '<rect x="0.5" y="0.5" width="%d" height="%d" rx="12" class="panel"/>\n' % (W - 1, H - 1)
        return head + panel + "\n".join(self.items) + "\n</svg>\n"


# ==========================================================================================
# 1. How it works: one message, from the ask to the reply
# ==========================================================================================
def how_it_works():
    f = Fig("how-it-works", "One message, from the ask to the reply",
            "The api stores a new chat, its first message and the queued Run in one transaction and sends "
            "the events after the commit; the worker moves the Run to started, then to completed "
            "with the assistant's message, or to failed, unless its user cancels it first. A retry is a "
            "new Run.")
    f.text(28, 42, "One message, from the ask to the reply", "h")
    bw, gap, x0 = 272, 44, 28
    xs = [x0, x0 + bw + gap, x0 + 2 * (bw + gap)]

    f.text(28, 84, "In the api, one request", "b", accent="bnd")
    y1 = 98
    hs = [
        f.box(xs[0], y1, bw, "neu", "1 · A first message",
              ["`POST /chats` with", "`{\"message\":{\"text\":\"Hello\"}}`", ("m", "the cookie names the user")], h=126),
        f.box(xs[1], y1, bw, "bnd", "2 · One transaction",
              ["`CreateChatUseCase.create` stores the chat, its first message and its `queued` Run together"], h=126),
        f.box(xs[2], y1, bw, "bnd", "3 · After the commit",
              ["sends `UserMessageCreated` to SQS, and `ChatInitialized` for an untitled chat",
               "responds `201` with the chat"], h=126),
    ]
    for i in range(2):
        f.arrow([(xs[i] + bw, y1 + 63), (xs[i + 1], y1 + 63)])

    f.text(28, 258, "In the worker, one handling per message", "b", accent="bnd")
    y2 = 296
    f.box(xs[0], y2, bw, "neu", "4 · SQS invokes the worker",
          ["the worker's Lambda gets one message and runs its event's handlers", ("m", "`ChatInitialized` goes to `TitleChatUseCase`")], h=140)
    f.box(xs[1], y2, bw, "bnd", "5 · Start, then ask",
          ["`ReplyToMessageUseCase.reply` moves the Run to `started`, then asks the language model with the chat's history"], h=140)
    f.box(xs[2], y2, bw, "bnd", "6 · One transaction, or failed",
          ["the assistant's message and the Run `completed`;", "on any other end, the Run `failed`",
           ("m", "its text stays in the row, off the wire")], h=140)
    for i in range(2):
        f.arrow([(xs[i] + bw, y2 + 70), (xs[i + 1], y2 + 70)])
    # 3 → 4: the event crosses SQS
    mx = xs[2] + bw / 2
    f.arrow([(mx, y1 + 126), (mx, 276), (xs[0] + bw / 2, 276), (xs[0] + bw / 2, y2)])
    f.label((mx + xs[0] + bw) / 2 + 40, 281, "the event, through SQS")

    # The Run's statuses
    f.text(28, 486, "A Run's statuses", "b", accent="beh")
    ys = 544
    pw, ph = 132, 40
    px = {"queued": 60, "started": 300, "completed": 560, "failed": 560, "cancelled": 780}
    py = {"queued": ys, "started": ys, "completed": ys, "failed": ys + 92, "cancelled": ys}

    def pill(name, kind):
        f.rect(px[name], py[name], pw, ph, "box k-%s" % kind, rx=20)
        f.text(px[name] + pw / 2, py[name] + 26, "`%s`" % name, anchor="middle")

    pill("queued", "neu")
    pill("started", "neu")
    pill("completed", "beh")
    pill("failed", "bad")
    pill("cancelled", "neu")
    cy = ys + ph / 2
    f.arrow([(px["queued"] + pw, cy), (px["started"], cy)])
    f.label((px["queued"] + pw + px["started"]) / 2, cy - 8, "`moveToStarted`")
    f.arrow([(px["started"] + pw, cy), (px["completed"], cy)])
    f.label((px["started"] + pw + px["completed"]) / 2, cy - 8, "`moveToCompleted`")
    fy = py["failed"] + ph / 2
    f.arrow([(px["started"] + pw / 2, ys + ph), (px["started"] + pw / 2, fy), (px["failed"], fy)])
    f.label(px["started"] + pw / 2 + 12, fy - 8, "`moveToFailed`: any other end", anchor="start")
    qy = fy + 44
    fx = px["failed"] + pw / 2
    f.arrow([(px["queued"] + pw / 2, ys + ph), (px["queued"] + pw / 2, qy), (fx, qy), (fx, py["failed"] + ph)])
    f.label(px["queued"] + pw / 2 + 12, qy + 5, "`moveToFailed`: SQS refused the send", anchor="start")
    # the Cancel, above the row, from either active status
    uy = ys - 24
    ux = px["cancelled"] + pw / 2
    f.arrow([(px["started"] + pw / 2, ys), (px["started"] + pw / 2, uy)], head=False)
    f.arrow([(px["queued"] + pw / 2, ys), (px["queued"] + pw / 2, uy), (ux, uy), (ux, ys)])
    f.label((px["started"] + pw + ux) / 2, uy + 5, "`moveToCancelled`: its user cancels it")
    # retry
    rx = px["failed"] + pw
    ry = qy + 40
    f.arrow([(rx, fy), (rx + 40, fy), (rx + 40, ry), (px["queued"] - 30, ry),
             (px["queued"] - 30, cy), (px["queued"], cy)], dashed=True)
    f.label((rx + px["queued"]) / 2, ry + 5, "retry: `POST /chats/:chatId/runs`, a new Run of the same message")
    f.text(28, ry + 44, "Meanwhile the browser polls `GET /chats/:chatId/runs/:runId`, and sees `queued`, `started`, then `completed`, `failed` or `cancelled`.", "m")
    return f


# ==========================================================================================
# 2. Infrastructure: what `make app-start` deploys and runs, and who reaches what
# ==========================================================================================
def infrastructure():
    f = Fig("infrastructure", "The local stand",
            "make app-start deploys the tree's stage of the Alchemy stack into floci, the queues "
            "and the database, writes .alchemy/app.env, and runs apps/api and apps/workers "
            "as processes under bun --watch and apps/ui/web as Vite on the host. MODE=stack runs the "
            "api and the worker as Lambdas in floci instead. The worker alone reaches the language model.")
    f.text(28, 42, "The local stand: three processes, floci in Docker", "h")
    f.text(932, 42, "ports of the main tree; a worktree adds 10·N", "m", anchor="end")

    # row 1
    r1, h1 = 76, 64
    f.box(28, r1, 150, "neu", "browser", [("m", "or `curl`")], h=h1)
    f.box(240, r1, 230, "neu", "a debugger", [("m", "inspectors :3002, :3003")], h=h1)
    f.box(620, r1, 210, "neu", "Anthropic API", [("m", "the language model")], h=h1)
    # row 2: the processes
    r2, h2 = 214, 96
    f.box(28, r2, 150, "bnd", "`apps/ui/web`", ["Vite, :3001", "the page"], h=h2)
    f.box(240, r2, 230, "bnd", "`apps/api` :3000", ["a process", ("m", "`bun --watch`")], h=h2)
    f.box(600, r2, 230, "bnd", "`apps/workers`", ["a process", ("m", "`bun --watch`")], h=h2)
    # arrows between rows 1 and 2
    f.arrow([(103, r1 + h1), (103, r2)])
    f.label(111, (r1 + h1 + r2) / 2 + 5, "HTTP", anchor="start")
    f.arrow([(178, r1 + 48), (209, r1 + 48), (209, r2 + 48), (240, r2 + 48)])
    f.arrow([(355, r1 + h1), (355, r2)])
    f.label(363, (r1 + h1 + r2) / 2 + 5, "attaches", anchor="start")
    f.arrow([(470, r1 + 32), (612, r1 + 32), (612, r2)])
    f.arrow([(725, r2), (725, r1 + h1)])
    f.label(733, (r1 + h1 + r2) / 2 + 5, "reply, title", anchor="start")

    # floci
    mt, mb = 396, 568
    f.rect(28, mt, 904, mb - mt, "box k-bg dash")
    f.text(44, mt + 24, "floci :4566, one per machine", "b")
    ra = mt + 40
    hA = 101
    f.box(210, ra, 210, "dat", "SQS queues", ["a queue per message", ("m", "each with its dead-letter queue")], h=hA)
    f.box(440, ra, 200, "dat", "RDS `database`", ["a Postgres container", ("m", "host port 5432")], h=hA)
    # host → floci
    f.arrow([(330, r2 + h2), (330, ra)])
    f.label(322, 352, "`SendMessage`,", anchor="end")
    f.label(322, 371, "after the commit", anchor="end")
    f.arrow([(455, r2 + h2), (455, ra)])
    f.label(447, 362, "SQL", anchor="end")
    f.arrow([(625, r2 + h2), (625, ra)])
    f.label(617, 362, "SQL", anchor="end")
    f.arrow([(760, r2 + h2), (760, 384), (400, 384), (400, ra)])
    f.label(768, 352, "long polls,", anchor="start")
    f.label(768, 371, "deletes when done", anchor="start")
    # Alchemy
    py = 596
    f.box(28, py, 904, "neu", "Alchemy: `make app-start` runs `alchemy dev` on `runtime/app.stack.ts`",
          ["declares the queues and the database in floci, writes their addresses to `.alchemy/app.env`,",
           "starts the api, the worker and the web; `MODE=stack` makes the api and the worker Lambdas in floci"])
    f.arrow([(480, py), (480, mb)], dashed=True)
    f.label(488, py - 9, "declares", anchor="start")
    return f


# ==========================================================================================
# 3. Architecture: the three rings, imports point inward, a few guards and review refuse the rest
# ==========================================================================================
def architecture():
    f = Fig("architecture", "Three rings, imports point inward",
            "The boundary (apps, the kernel's clients, a module's queues and adapters) imports the "
            "behaviour (the use cases, a module's services, domain and contract), which imports "
            "the data, kernel/data. The isolated linker with tsc -b and bun lint refuse some "
            "imports that point the wrong way; review refuses the rest.")
    f.text(28, 42, "Three rings, every import points inward", "h")
    # rings
    f.rect(28, 66, 560, 486, "box k-bnd")
    f.text(46, 92, "boundary", "b", accent="bnd")
    x = 46
    for chip in ("`apps/api`", "`apps/workers`", "`apps/ui/web`"):
        x = f.text(x, 120, chip)[1] + 28
    f.text(46, 144, "the kernel's parts: `config` `llm`")
    f.text(46, 168, "a module's `queues/` and `adapters/`")

    f.rect(64, 194, 488, 334, "box k-beh")
    f.text(82, 220, "behaviour", "b", accent="beh")
    f.text(82, 248, "a module's `index.ts`, its entry")
    f.text(82, 272, "a module's `services/`")
    f.text(82, 296, "a module's `domain/` and its `index.ts`")
    f.text(82, 320, "modules: `chat`, `user`, `identity`", "m")

    f.rect(100, 346, 416, 158, "box k-dat")
    f.text(118, 372, "data", "b", accent="dat")
    f.text(118, 400, "`kernel/data`")
    f.text(118, 424, "tables, entities, repositories,")
    f.text(118, 446, "the one `init` migration")
    f.text(118, 476, "the one source of truth", "m")

    # inward arrows
    f.arrow([(480, 150), (480, 194)])
    f.label(472, 178, "imports", anchor="end", on="bnd")
    f.arrow([(480, 300), (480, 346)])
    f.label(472, 330, "imports", anchor="end", on="beh")
    # refused outward
    f.arrow([(400, 346), (400, 300)], bad=True)
    f.label(392, 330, "✗ refused", anchor="end", on="beh")

    # guards
    gx, gw = 612, 320
    f.text(gx, 92, "What refuses a wrong import", "b")
    rows = [
        ("`bun lint` `no-restricted-imports`, `no-restricted-syntax`", "a relative path"),
        ("`bun lint` `import/no-cycle`", "a cycle of imports"),
        ("`bun lint` `import/no-restricted-paths`", "a part its folder may not take"),
        ("isolated linker, `tsc -b`", "a workspace its `package.json` does not declare"),
    ]
    y = 110
    for t, d in rows:
        hh = f.box(gx, y, gw, "neu", t, [d], title_accent=False)
        y += hh + 12
    f.text(gx, y + 14, "what no tool sees, review refuses", "m")
    f.text(28, 580, "`packages/*` (generic tools) and `runtime/` sit outside the rings.", "m")
    return f


# ==========================================================================================
# 4. Module design: the inside of chat, and where a change goes
# ==========================================================================================
def module_design():
    f = Fig("module-design", "How a module is cut",
            "From a handler down: the module's controller and use cases, the services they call "
            "over its repositories, and its models' rules and factories; a change that "
            "is no fix wraps or composes a unit instead of editing it.")
    f.text(28, 42, "How a module is cut, in `chat`", "h")
    sx, sw = 28, 400
    side_x, side_w = 478, 172
    rows = [
        ("bnd", "handler · `apps/`", ["`ChatHandler` of the api and the worker", ("m", "calls one method, at most after the user's record's read"), ("m", "an event's ends its handling in one tail: what it skips and logs")]),
        ("beh", "a controller or use case · `controllers/` `use-cases/`", ["`UserChatController.askMessage` over `AskMessageUseCase`", "`ReplyToMessageUseCase.reply`", "`TitleChatUseCase.title`"]),
        ("beh", "classes with I/O the use cases call · `services/`", ["`RunLimiter` `ChatContextReader` `ChatContextSummariser`", "`contexts.read(where)`: the stored context, read once", "`limiter.ensureWithinLimits(userId)`: an ask past a limit refused"]),
        ("beh", "rules and factories · `domain/`", ["`ChatPolicy` `RunPolicy`", "`MessageFactory` `RunFactory`", ("m", "a class of statics per kind, in its model's folder")]),
    ]
    y = 66
    tops = []
    for kind, title, lines in rows:
        hh = f.box(sx, y, sw, kind, title, lines)
        tops.append((y, hh))
        y += hh + 34
    for i in range(len(tops) - 1):
        y0 = tops[i][0] + tops[i][1]
        y1 = tops[i + 1][0]
        f.arrow([(sx + 60, y0), (sx + 60, y1)])
        f.label(sx + 68, (y0 + y1) / 2 + 5, "calls" if i < 2 else "applies", anchor="start")
    # side boxes
    vy, vh = tops[1]
    ih = f.box(side_x, vy - 8, side_w, "bnd", "`queues/`, `adapters/`", ["`<Message>Queue`", "`ChatAssistant`"])
    f.arrow([(sx + sw, vy + vh / 2), (side_x, vy + vh / 2)])
    f.label((sx + sw + side_x) / 2, vy + vh / 2 - 8, "calls")
    my, mh = tops[2]
    dh = f.box(side_x, my - 4, side_w, "dat", "`kernel/data`", ["`ChatRepository`", "`MessageRepository`", "`RunRepository`"])
    f.arrow([(sx + sw, my + mh / 2), (side_x, my + mh / 2)])
    f.label((sx + sw + side_x) / 2, my + mh / 2 - 8, "calls")
    f.box(side_x, my - 4 + dh + 12, side_w, "neu", None, [("m", "and `DbTransaction`, from `packages/db`, for the writes that commit together")])

    # where a change goes
    px, pw = 672, 260
    f.text(px, 90, "Where a change goes", "b")
    f.text(px, 112, "ask in order; the first yes decides", "m")
    steps = [
        ("1 · A fix, or its own purpose", "edit the unit"),
        ("2 · Every holder needs it", "wrap: a `layer<Variant>` of the same interface"),
        ("3 · Only some callers need it", "compose: `<Model><Aspect><Role>`, `ensure<Combined>`"),
        ("4 · An order of calls", "over models of one module: a role-named service; over modules: a use case"),
    ]
    y = 128
    for q, a in steps:
        hh = f.box(px, y, pw, "neu", q, [a], title_accent=False)
        y += hh + 12
    f.box(px, y + 4, pw, "bad", None, ["Never fold a wrap or a composed unit into the one below to save lines."])
    return f


# ==========================================================================================
# 5. Rules and style: the rule files by what they bind, and the few met first
# ==========================================================================================
def rules_and_style():
    f = Fig("rules-and-style", "The rules and the code style",
            "The folders of .claude/rules by layer and library, then what a name and its "
            "body say, the file names and the two kinds of error.")
    f.text(28, 42, "The rules in `.claude/rules/`, and the ones met first", "h")
    lx, lw = 28, 330
    groups = [
        ("beh", "`principles/`", ["units, modules, records, flows", "`names.md` `words.md`"]),
        ("beh", "`effect/` `typescript/`", ["modules, schemas, functions", "layers and errors"]),
        ("beh", "`tests/`", ["cases, verdicts, doubles", "a backend, the checks"]),
        ("beh", "`data/` `deploy/`", ["tables, models, repositories", "scopes and the stack"]),
        ("beh", "`ui/`", ["what a screen ranks first"]),
        ("neu", "`workflow/`", ["commits and pull requests", "agents and the toolkit"]),
        ("neu", "`always/` `rules-for-rules/`", ["the tie-break, a library's facts", "how a rule is written and loads"]),
    ]
    y = 66
    for kind, t, lines in groups:
        hh = f.box(lx, y, lw, kind, t, lines)
        y += hh + 12
    f.text(lx, y + 10, "a file loads where its `paths:` filter matches;", "m")
    f.text(lx, y + 30, "one with none (`always/`, most of `workflow/`) loads always", "m")

    rx, rw = 380, 552
    y = 66
    y += f.box(rx, y, rw, "neu", "`words.md`: a name and its body say one thing", [
        "1  The name says the intent: what is true after the call",
        "2  The body does exactly that, one level below the name",
        "3  The sentence needs no \"and\"",
        "4  A name that will not come is a design finding",
        "5  One concept has one word and one form",
    ], title_accent=False) + 12
    y += f.box(rx, y, rw, "neu", "File names: `names.md`", [
        "`<name>.<role>.ts`: `run.model.ts` `ask-message.use-case.ts` `chat.http.ts`",
        "`<owner>-<what>.ts`: `llm-call.ts` `schema-codec.ts`",
    ], title_accent=False) + 12
    cw = (rw - 16) / 2
    wire = ["`Schema.TaggedError`", "`RunActiveError` → `409`", "`RunNotFoundError` → `404`", ("m", "the api serves it as it is")]
    inner = ["`Data.TaggedError`", "`RunStartedError`", ("m", "never reaches a response")]
    f.box(rx, y, cw, "bnd", "on the wire: `effect/errors.md`", wire)
    f.box(rx + cw + 16, y, cw, "beh", "inside the process", inner)
    return f


# ==========================================================================================
# 6. Patterns the code repeats
# ==========================================================================================
def patterns():
    f = Fig("patterns", "Patterns the code repeats",
            "Six shapes from chat: a guarded move, a move typed by its source and target, the writes in one "
            "transaction with the sends after it, errors handled once at a flow's end, "
            "a method uninterruptible but for its answer, and real services over mocked "
            "repositories.")
    f.text(28, 42, "Patterns the code repeats", "h")
    tw, gap = 444, 16
    xs = [28, 28 + tw + gap]
    tiles = [
        ("A guarded move", [
            "runs.update(RunFactory.moveToFailed(queued, …),",
            "  { status: [queued.status] })",
            "// in RunRepository.update(run, where):",
            "const { row } = yield* SchemaRowCodec",
            "  .makeUpdate(Run.cases[run.status])(run)",
            "db.update(runs).set(Struct.omit(row, ['id']))",
            "  .where(Where.encode({ ...where, id: run.id }))",
        ], "the write carries the status the Run was read in, so a Run moved since dies"),
        ("A move typed by its source and target", [
            "class RunFactory {",
            "  static moveToStarted = (queued: QueuedRun)",
            "    : StartedRun",
            "  static moveToCompleted = (started: …, …)",
            "    : CompletedRun",
            "  static moveToFailed = (active: ActiveRun, …)",
            "}",
        ], "a move the life cycle has no arrow for fails typecheck"),
        ("The writes in one transaction, sends after it", [
            "const storeMessage = Effect.fnUntraced(…",
            "  … messages.insert, then runs.insert …",
            "}, transaction.run)",
            "yield* storeMessage(message)",
            "const sent = yield* userMessages",
            "  .send(event)",
            "  .pipe(Effect.catchTag('QueueError', …))",
        ], "a delivery always finds the Run it names"),
        ("Errors handled once, at the flow's end", [
            "replies.reply(event.runId).pipe(",
            "  Effect.catchTag(['RunFinishedError',",
            "    'RunNotFoundError'], skip),",
            "  Effect.catchTag(['RunStartedError',",
            "    'LlmError'], logFailed),",
            "  Effect.onErrorIf(Cause.hasInterrupts, log))",
        ], "the main path reads as if nothing fails"),
        ("Uninterruptible but for the answer", [
            "Effect.fn('ReplyToMessageUseCase.reply')(",
            "  function* (where) {",
            "    const run = yield* runs.getOne(…)",
            "    yield* withRun(run,",
            "      (started) => answer(started).pipe(…))",
            "  }, Effect.uninterruptible)",
            "// withRun(run, work):",
            "const started = yield* runs.update(next, …)",
            "return yield* work(started).pipe(",
            "  Effect.onError((cause) =>",
            "    runs.update(",
            "      RunFactory.moveToFailed(started, cause),",
            "      { status: [started.status] })))",
        ], "an interrupt waits for the Run to start; the answer alone can stop, and `RunFactory.moveToFailed` fails the Run it started"),
        ("Real services over mocked leaves", [
            "Layer.mock(ChatRepository, chats),",
            "Layer.mock(MessageRepository, messages),",
            "Layer.mock(RunRepository, runs),",
            "transaction,",
        ], "unit suites run the real services over mocked repositories; a method a case leaves out dies"),
    ]
    y = 66
    for r in range(3):
        hs = []
        for c in range(2):
            title, code, note = tiles[r * 2 + c]
            lines = [("c", s) for s in code] + [("gap", ""), ("m", note)]
            hs.append((xs[c], title, lines))
        # equal heights per row
        heights = []
        for x, title, lines in hs:
            probe = Fig("probe", "", "")
            heights.append(probe.box(x, y, tw, "neu", title, lines))
        hh = max(heights)
        for x, title, lines in hs:
            f.box(x, y, tw, "neu", title, lines, h=hh, title_accent=False)
        y += hh + 14
    return f


# ==========================================================================================
# 7. Principles behind the patterns
# ==========================================================================================
def principles():
    f = Fig("principles", "The principles behind it",
            "Composition over folding; rules held by review over the build's few guards; one "
            "source of truth for data; minimal, then right, then hard; the reasoning committed "
            "beside the code.")
    f.text(28, 42, "The principles behind it", "h")
    rows = [
        ("Composition over folding",
         "A new purpose is a new unit that wraps or composes the old one; minimal means the plainest form in each unit, never fewer units.",
         "`principles/units.md`, `principles/simplicity.md`"),
        ("Rules held by review, a few guards in the build",
         "`bun lint`, the isolated linker and `tsc -b` refuse the boundaries they already hold before anyone reads the code; a new constraint is a rule a reviewer holds.",
         "`.claude/rules/`, `bunfig.toml`"),
        ("One source of truth for data",
         "`kernel/data` declares every table; a module's domain imports none of it and declares its own values, which a service holds in step with the tables'.",
         "`principles/records.md`, `data/tables.md`"),
        ("Minimal, then right, then hard",
         "The whole feature in its smallest form, played end to end; then its design; then the `Later` items the owner picks.",
         "`docs/knowledge/lab.md` › Minimal, right, hard"),
        ("Reasoning committed beside the code",
         "Each choice with its why and the alternative it rejected, in a `Decision:` paragraph of its commit; a `lab.md` per ticket.",
         "`commits.md`, `docs/tickets/`"),
    ]
    y = 66
    kinds = ["neu"] * 5
    for (t, what, held), k in zip(rows, kinds):
        lt, lw_, lh = wrap(t, 230, "b"), wrap(what, 390, "t"), wrap(held, 204, "m")
        hh = max(len(lt) * LEAD["b"], len(lw_) * LEAD["t"], len(lh) * LEAD["m"]) + 22
        f.rect(28, y, 904, hh, "box k-%s" % k)
        for i, ln in enumerate(wrap(t, 230, "b")):
            f.text(44, y + 30 + i * LEAD["b"], ln, "b")
        for i, ln in enumerate(wrap(what, 390, "t")):
            f.text(290, y + 29 + i * LEAD["t"], ln)
        for i, ln in enumerate(lh):
            f.text(708, y + 29 + i * LEAD["m"], ln, "m")
        y += hh + 12
    return f


FIGS = [how_it_works, infrastructure, architecture, module_design, rules_and_style, patterns, principles]


def main(argv):
    dark = None
    if len(argv) >= 2 and argv[0] == "--dark":
        dark = argv[1]
        os.makedirs(dark, exist_ok=True)
    for build in FIGS:
        fig = build()
        svg = fig.svg()
        with open(os.path.join(OUT, fig.name + ".svg"), "w", encoding="utf-8") as fh:
            fh.write(svg)
        if dark:
            forced = svg.replace("@media (prefers-color-scheme: dark)", "@media all")
            with open(os.path.join(dark, fig.name + "-dark.svg"), "w", encoding="utf-8") as fh:
                fh.write(forced)
        print("wrote", fig.name + ".svg")


if __name__ == "__main__":
    main(sys.argv[1:])
