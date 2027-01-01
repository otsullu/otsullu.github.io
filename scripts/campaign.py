"""
campaign.py
Exports one campaign's trades to a CSV, checks them, and builds its web pages.
It never commits or pushes.

Usage:
    python scripts/campaign.py ant                export, check, build
    python scripts/campaign.py ant --build-only   rebuild pages from the last CSV
    python scripts/campaign.py ant --snapshot     also record CAGR, TPD and profit or loss for
                                                  the newest episode (once, when it is published)

Settings: data/campaigns/<slug>.json (cards, episodes, later annotations).
To add an annotation to a card:
    "annotations": [ { "date": "2027-01-05", "text": "..." } ]

Requirements: pip install pyodbc
"""

import csv
import html
import io
import json
import os
import re
import shutil
import sys
from datetime import date, datetime
from decimal import Decimal
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SITE = "https://otsullu.com"
LINKEDIN = "https://www.linkedin.com/in/samvishwas/"
EDUCATION_NOTE = "Education only, not investment advice."
PROFESSOR_NOTE = "Professor Ullu is a fictional character created by Sam Vishwas"
COLUMNS = ["RecId", "OrderId", "ChainId", "Leg", "TradeDate", "Action", "OSIKey", "Expiry",
           "Strike", "Qty", "Price", "Gross", "Commission", "Fees", "Net", "ChainNetToDate",
           "StatusAfterRow"]
CENT = Decimal("0.01")
CONTRACTION = re.compile(
    r"\b(?:\w+n['’]t|\w+['’](?:re|ve|ll|d|m)|(?:it|that|there|here|what|who|let|he|she)['’]s)\b", re.I)


class Stop(Exception):
    """A check failed. Nothing already published is changed."""


def source_root(cfg):
    onedrive = os.environ.get("OneDrive")
    if not onedrive:
        raise Stop("The OneDrive folder was not found on this computer.")
    root = Path(onedrive) / "OTS Ullu" / "Trading In Public" / cfg["symbol"]
    if not root.is_dir():
        raise Stop(f"Campaign folder not found: {root}")
    return root


# ── TRANSACTIONS CSV ─────────────────────────────────────────────────
def fetch_trades(cfg):
    import pyodbc
    conn = pyodbc.connect(
        r"DRIVER={ODBC Driver 18 for SQL Server};SERVER=localhost\SQLEXPRESS;"
        "DATABASE=UlluMVP1DB;Trusted_Connection=yes;TrustServerCertificate=yes;", timeout=15)
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT [RecId], [OrderNo], [ChainId], [TransactionDate], [StatusCode], [OSIKey],
                   [ExpiryDate], [StrikePrice], [Quantity], [Premium], [FeesGiven], [Fees],
                   [Amount], [AcNum]
            FROM [trade].[OptionsTransaction]
            WHERE [SYM] = ? AND [TransactionDate] >= ?
            ORDER BY [TransactionDate], [RecId]
        """, cfg["symbol"], cfg["startDate"])
        return cur.fetchall()
    finally:
        conn.close()


def make_rows(trades):
    """One dict of text values per leg. The account number is checked, never exported."""
    if len({t.AcNum for t in trades}) > 1:
        raise Stop("Trades from more than one account were found.")
    rows, legs, totals = [], {}, {}
    for t in trades:
        if t.StatusCode not in (1, 3) or t.OrderNo is None:
            raise Stop(f"RecId {t.RecId} is an assignment, an expiry or a trade without an order "
                       "number. These need review items 5 and 6 first.")
        action, status = ("STO", "Open") if t.StatusCode == 1 else ("BTC", "Closed")
        if (t.Quantity < 0) != (action == "STO"):
            raise Stop(f"RecId {t.RecId}: the quantity does not fit the action {action}.")
        gross = (-t.Quantity * t.Premium * 100).quantize(CENT)
        commission = t.FeesGiven.quantize(CENT)
        fees = (t.Fees - t.FeesGiven).quantize(CENT)
        net = t.Amount.quantize(CENT)
        if gross - commission - fees != net:
            raise Stop(f"RecId {t.RecId}: Gross - Commission - Fees does not equal Net.")
        order = t.OrderNo.strip()
        legs[order] = legs.get(order, 0) + 1
        totals[t.ChainId] = totals.get(t.ChainId, Decimal(0)) + net
        values = [t.RecId, order, t.ChainId, legs[order], t.TransactionDate.isoformat(), action,
                  t.OSIKey.strip(), t.ExpiryDate.isoformat(), t.StrikePrice.quantize(CENT),
                  t.Quantity, t.Premium.quantize(CENT), gross, commission, fees, net,
                  totals[t.ChainId], status]
        rows.append({c: str(v) for c, v in zip(COLUMNS, values)})
    return rows


def csv_text(rows):
    out = io.StringIO()
    w = csv.DictWriter(out, COLUMNS, lineterminator="\n")
    w.writeheader()
    w.writerows(rows)
    return out.getvalue()


def check_unchanged(old, new):
    old_lines, new_lines = old.splitlines(), new.splitlines()
    for i, line in enumerate(old_lines):
        now = new_lines[i] if i < len(new_lines) else "(missing)"
        if line != now:
            raise Stop(f"Line {i + 1} of the CSV would change.\n  Now in file: {line}\n"
                       f"  From database: {now}\nThe old file was kept.")


def check_totals(cfg, rows):
    for want in cfg["expectedTotals"]:
        hits = [r["ChainNetToDate"] for r in rows
                if r["ChainId"] == want["chain"] and r["OrderId"] == want["throughOrder"]]
        got = hits[-1] if hits else "nothing"
        if got != want["net"]:
            raise Stop(f"Chain {want['chain']} through order {want['throughOrder']}: "
                       f"expected {want['net']}, found {got}.")


def write_safely(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(text, encoding="utf-8", newline="\n")
    os.replace(tmp, path)


def export(cfg, path, trades=None):
    rows = make_rows(fetch_trades(cfg) if trades is None else trades)
    text = csv_text(rows)
    check_totals(cfg, rows)
    if path.exists():
        check_unchanged(path.read_text(encoding="utf-8"), text)
    write_safely(path, text)
    return len(rows)


# ── PUBLIC DOWNLOAD ──────────────────────────────────────────────────
def public_csv(cfg, text):
    """Name of the website copy, stamped with the local time its content last changed.
    Unchanged content keeps its name. Returns (path, older copies to remove)."""
    folder = REPO / "data" / "campaigns" / cfg["slug"]
    stem = f"OTS_Ullu_TIB_{cfg['symbol']}-Transactions-"
    old = sorted(folder.glob(stem + "*.csv"))
    if old and old[-1].read_text(encoding="utf-8") == text:
        return old[-1], old[:-1]
    return folder / f"{stem}{datetime.now():%Y-%m-%d-%H%M}.csv", old


# ── KEY MEASURES AT PUBLICATION ──────────────────────────────────────
def snapshot_path(cfg, episode_id):
    return REPO / "data" / "campaigns" / cfg["slug"] / f"snapshot-{episode_id}.json"


def take_snapshot(cfg, rows):
    """The platform's own open-position figures, frozen for one episode. Dollars are per
    position (per-share values x 100 x contracts)."""
    import pyodbc
    conn = pyodbc.connect(
        r"DRIVER={ODBC Driver 18 for SQL Server};SERVER=localhost\SQLEXPRESS;"
        "DATABASE=UlluMVP1DB;Trusted_Connection=yes;TrustServerCertificate=yes;", timeout=15)
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT [RecId], ABS([OpnQty]) AS [Qty], [TPD], [Stake], [CAGR],
                   [ClsdChnNetPrmAmt] AS [Realized], [OnLnkClsNetPrmAmt] AS [OpenPnL], [CrnPrc]
            FROM [rpt].[vwOpenOptionPosition] WHERE [SYM] = ?""", cfg["symbol"])
        found = {str(r.RecId): r for r in cur.fetchall()}
        cur.execute("SELECT [TimeUpdated], [IsSession] FROM [mkt].[vwStockMark] WHERE [SYM] = ?", cfg["symbol"])
        mark = cur.fetchone()
    finally:
        conn.close()
    chains, last, net = [], {}, {}
    for r in rows:
        if r["ChainId"] not in chains:
            chains.append(r["ChainId"])
        last[r["ChainId"]] = r
        net[r["ChainId"]] = net.get(r["ChainId"], Decimal(0)) + Decimal(r["Net"])
    positions = []
    for i, chain in enumerate(chains, 1):
        leg = last[chain]
        if leg["StatusAfterRow"] != "Open":
            continue
        p = found.pop(leg["RecId"], None)
        if p is None or None in (p.TPD, p.Stake, p.CAGR, p.OpenPnL):
            raise Stop(f"Position {i}: the platform has no complete figures for RecId {leg['RecId']}.")
        if p.Realized.quantize(CENT) != net[chain] - Decimal(leg["Net"]):
            raise Stop(f"Position {i}: realized profit differs between the platform and the CSV.")
        size = 100 * p.Qty
        positions.append({"position": i, "expiry": leg["Expiry"], "strike": leg["Strike"],
                          "contracts": abs(int(leg["Qty"])), "net": str(net[chain]),
                          "tpd": str((p.TPD * size).quantize(CENT)),
                          "stake": str((p.Stake * size).quantize(CENT)),
                          "cagr": str(Decimal(p.CAGR).quantize(CENT)),
                          "openPnl": str(p.OpenPnL.quantize(CENT))})
    if found:
        raise Stop(f"Open positions missing from the CSV: {', '.join(found)}")
    if not positions:
        raise Stop("There are no open positions to record.")
    realized = [{"position": i, "amount": str(net[c] - (Decimal(last[c]["Net"])
                 if last[c]["StatusAfterRow"] == "Open" else 0))} for i, c in enumerate(chains, 1)]
    return {"episode": cfg["episodes"][-1]["id"], "asOf": mark.TimeUpdated.date().isoformat(),
            "marketOpen": bool(mark.IsSession), "positions": positions, "realized": realized}


def signed(v):
    v = Decimal(v)
    return ("+" if v > 0 else "") + money(v)


def slot(position):
    """Each position keeps one color for good: slots 1 to 5, then gray."""
    return f"p{position}" if position <= 5 else "p0"


def put_name(strike):
    return f"{money(strike).removesuffix('.00')} put"


def position_name(p):
    return f'Position {p["position"]} <span class="cmp-put">({put_name(p["strike"])})</span>'


def bars(items, reach):
    """One bar per position; length is the size of the number, and a loss is drawn hollow.
    items: (position, name, value, text). reach: the value that fills the full width."""
    out = []
    for position, name, value, text in items:
        fill = (f'<i class="{slot(position)}{" cmp-loss" if value < 0 else ""}" '
                f'style="width:{abs(value) / reach * 100:.2f}%"></i>') if value else ""
        out.append(f'<li><span class="cmp-name">{name}</span><span class="cmp-value">{text}</span>'
                   f'<span class="cmp-track">{fill}</span></li>')
    return f'<ul>{"".join(out)}</ul>'


def long_date(iso):
    d = date.fromisoformat(iso)
    return f"{d:%B} {d.day}, {d.year}"


def as_of(snap):
    """Standing rule: every page with market figures says which moment they belong to."""
    return f"{long_date(snap['asOf'])} " + ("during market hours" if snap["marketOpen"] else "close")


def panel_as_of(snap, rows):
    """Premium and shares follow the CSV, so they can be newer than the recorded figures."""
    newest = max(r["TradeDate"] for r in rows)
    if newest > snap["asOf"]:
        return (f"Premium and shares include trades through {long_date(newest)}. "
                f"Other figures as of {as_of(snap)}")
    return f"Figures as of {as_of(snap)}"


def episode_as_of(snap, published):
    if snap["asOf"] == published:
        return f"Figures as of {as_of(snap)}, when this episode was published"
    return f"Figures as of {as_of(snap)}. This episode was published on {long_date(published)}"


def file_as_of(path):
    """'As of' text for the download, from the time stamp in its name (Pacific time)."""
    t = datetime.strptime(path.stem[-15:], "%Y-%m-%d-%H%M")
    return f"As of {t:%B} {t.day}, {t.year}, {t.hour % 12 or 12}:{t:%M %p} PT"


def profit_note(snap):
    both = sum(Decimal(r["amount"]) for r in snap["realized"]) + sum(Decimal(p["openPnl"]) for p in snap["positions"])
    return (f"Net premium kept is cash received, not profit. On {long_date(snap['asOf'])}, "
            f"realized plus unrealized profit or loss was {signed(both)}.")


def measures(snap):
    """Each total with one bar per position under it. No figure appears twice."""
    pos = snap["positions"]
    tpd = sum(Decimal(p["tpd"]) for p in pos)
    stake = sum(Decimal(p["stake"]) for p in pos)
    # Same rule as the platform, on the pooled daily rate: (1 + TPD / Stake) ^ 365 - 1
    cagr = ((1 + float(tpd / stake)) ** 365 - 1) * 100
    realized = {r["position"]: Decimal(r["amount"]) for r in snap["realized"]}
    earlier = sum(v for k, v in realized.items() if k not in {p["position"] for p in pos})
    won, still = sum(realized.values()), sum(Decimal(p["openPnl"]) for p in pos)

    def column(pick, show):
        return [(p["position"], position_name(p), float(pick(p)), show(pick(p))) for p in pos]
    done = column(lambda p: realized[p["position"]], signed)
    live = column(lambda p: Decimal(p["openPnl"]), signed)
    time = column(lambda p: Decimal(p["tpd"]), money)
    pace = column(lambda p: Decimal(p["cagr"]), lambda v: f"{v:,.2f}%")

    def largest(*columns):
        return max(abs(v) for items in columns for _, _, v, _ in items) or 1
    dollars = largest(done, live)    # both profit columns share one scale

    def block(label, total, note, items, reach):
        return (f'<section class="cmp-measure"><h3>{label}</h3><p class="cmp-total">{total}</p>'
                f'<p class="cmp-kpi-note">{note}</p>{bars(items, reach)}</section>')
    names = "".join(f'<li><b><i class="cmp-dot {slot(p["position"])}"></i>{position_name(p)}</b>'
                    f'<span>{nice_date(p["expiry"])}</span></li>' for p in pos)
    count = len(pos)
    closed = f", {signed(earlier)} from positions now closed" if earlier else ""
    return f"""
  <div class="cmp-measures">
    <section class="cmp-measure cmp-names"><h3>Open positions</h3><p class="cmp-total">{count}</p><p class="cmp-kpi-note">cash-secured puts</p><ul>{names}</ul></section>
    {block("Realized", signed(won), "from closed puts" + closed, done, dollars)}
    {block("Unrealized", signed(still), "if closed that day", live, dollars)}
    {block("TPD", money(tpd), "time value earned per day", time, largest(time))}
    {block("CAGR", f"{cagr:,.2f}%", "a pace, not a forecast", pace, largest(pace))}
  </div>"""


# ── TEXT HELPERS ─────────────────────────────────────────────────────
def esc(s):
    return html.escape(str(s), quote=True)


def money(v):
    v = Decimal(v)
    return f"{'-' if v < 0 else ''}${abs(v):,.2f}"


def nice_date(iso):
    d = date.fromisoformat(iso)
    return f"{d:%b} {d.day}, {d.year}"


def inline(s):
    """Bold, italic, links and escaped characters. The words stay untouched."""
    s = esc(re.sub(r"\\([\\_*.])", r"\1", s))
    s = s.replace("@Sam Vishwas", f'<a href="{LINKEDIN}" target="_blank" rel="noopener">Sam Vishwas</a>')
    s = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    return re.sub(r"\*(.+?)\*", r"<em>\1</em>", s)


def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def is_rule(line):
    return bool(re.fullmatch(r"\|[\s:|-]+\|", line.strip()))


def markdown(text):
    """The small set of Markdown that the scripts use."""
    out = []
    for block in re.split(r"\n\s*\n", text.strip()):
        lines = block.splitlines()
        if block.startswith("## "):
            out.append(f'<h2 class="article-section-heading">{inline(block[3:])}</h2>')
        elif all(x.startswith("- ") for x in lines):
            out.append("<ul>" + "".join(f"<li>{inline(x[2:])}</li>" for x in lines) + "</ul>")
        elif block.startswith("|"):
            head = "".join(f'<th scope="col">{inline(c)}</th>' for c in cells(lines[0]))
            body = "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in cells(x)) + "</tr>"
                           for x in lines[1:] if not is_rule(x))
            out.append(f'<div class="cmp-table-wrap" tabindex="0" role="region" aria-label="Scoreboard table">'
                       f'<table class="cmp-table"><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>')
        elif re.match(r"(#|>|```|\d+\. )", block):
            raise Stop(f"Unsupported formatting in a script: {block[:60]}")
        else:
            out.append(f"<p>{inline(' '.join(lines))}</p>")
    return "\n".join(out)


def split_title(text):
    first, rest = text.lstrip().split("\n", 1)
    if not first.startswith("# "):
        raise Stop("A script must start with a '# ' title.")
    return first[2:].strip(), rest.strip()


def published_part(text):
    """Leave out the internal sections at the end of a script."""
    return re.split(r"^(?:---|## Before publishing)\s*$", text, maxsplit=1, flags=re.M)[0].strip()


def opening_part(text):
    """The spoken series opening: without the lines above it and without the closing
    Professor Ullu note, because every episode already carries that note."""
    blocks = re.split(r"\n\s*\n", split_title(published_part(text))[1])
    first = next((i for i, b in enumerate(blocks) if b.startswith("**PROFESSOR ULLU:**")), None)
    if first is None or PROFESSOR_NOTE not in blocks[-1]:
        raise Stop("The series opening must start with PROFESSOR ULLU and end with the Professor Ullu note.")
    return "\n\n".join(blocks[first:-1])


def read(path):
    return path.read_text(encoding="utf-8-sig").replace("\r\n", "\n")


# ── SOURCES ──────────────────────────────────────────────────────────
def table_rows(text):
    for line in text.splitlines():
        if line.startswith("|") and not is_rule(line):
            yield cells(line)


def read_notes(path):
    """Note text by code, and note codes by screenshot file name."""
    notes, screens = {}, {}
    for c in table_rows(read(path)):
        if re.fullmatch(r"[A-Z]", c[0]) and len(c) >= 3:
            notes[c[0]] = c[2].strip('"')
        elif c[0].lower().endswith(".png"):
            screens[c[0].replace("\\", "/").split("/")[-1]] = re.findall(r"\b[A-Z]\b", c[1])
    return notes, screens


def read_summaries(script):
    """Order number -> (action, contract), from the episode's scoreboard table."""
    found, col = {}, None
    for c in table_rows(script):
        if "Order" in c and "Action" in c and "Contract" in c:
            col = {name: i for i, name in enumerate(c)}
        elif col and len(c) == len(col):
            found[c[col["Order"]]] = (c[col["Action"]], c[col["Contract"]])
    return found


def screen_name(filename):
    name = re.sub(r"(?<=[a-z])(?=[A-Z])", " ", filename.rsplit(".", 1)[0].split("_", 3)[3])
    return name.replace("-", ", ")


# ── PAGES ────────────────────────────────────────────────────────────
def screenshot(cfg, src, folder, notes, codes):
    dest = REPO / "assets" / "img" / "campaigns" / cfg["slug"] / folder / src.name
    if not dest.exists() or dest.read_bytes() != src.read_bytes():
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dest)
        print(f"  new image, check it for balances above $25,000: {src.name}")
    texts = []
    for code in codes:
        if code == cfg["campaignNoteCode"]:
            continue
        if code not in notes:
            raise Stop(f"{src.name}: note {code} is not in the notes file.")
        text = notes[code]
        for k, v in cfg["noteValues"].get(src.name, {}).items():
            text = text.replace("{" + k + "}", v)
        if "{" in text:
            raise Stop(f"{src.name}: note {code} has an empty blank. Add it to noteValues.")
        texts.append(f"<li>{inline(text)}</li>")
    url = f"/assets/img/campaigns/{cfg['slug']}/{folder}/{src.name}"
    label = f"{screen_name(src.name)}, {nice_date(src.name.split('_')[1])}"
    note = f'<ul class="cmp-notes">{"".join(texts)}</ul>' if texts else ""
    # Reference = folder / file name, the same as on disk. The link goes to this one image.
    ref = f"{folder} / {src.stem}"
    anchor = shot_id(folder, src.stem)
    return (f'<figure class="cmp-shot" id="{esc(anchor)}"><figcaption><a href="#{esc(anchor)}">{esc(ref)}</a></figcaption>'
            f'<a href="{esc(url)}" target="_blank" rel="noopener" '
            f'aria-label="Open full size: {esc(label)}"><img src="{esc(url)}" width="1920" height="1040" '
            f'loading="lazy" alt="Platform screen: {esc(label)}" />'
            f'<span class="cmp-zoom" aria-hidden="true">Tap to enlarge</span></a>{note}</figure>')


def shot_id(folder, stem):
    return f"{folder}_{stem.split('_')[2]}"


def card(cfg, c, rows, root, episode):
    """Returns the folder's part of the tree, and the card itself."""
    mine = [r for r in rows if r["OrderId"] == c["order"]]
    if not mine:
        raise Stop(f"Card {c['key']}: order {c['order']} is not in the CSV.")
    if c["order"] not in episode["summaries"]:
        raise Stop(f"Card {c['key']}: order {c['order']} is not in the episode scoreboard.")
    action, contract = episode["summaries"][c["order"]]
    summary = f"{action}: {contract}"
    files = sorted((root / c["folder"]).glob("*.PNG"), key=lambda p: p.name.split("_")[2])
    if not files:
        raise Stop(f"No screenshots in {c['folder']}.")
    shots = []
    for f in files:
        if f.name not in episode["screens"]:
            raise Stop(f"{f.name} has no entry in the notes file.")
        shots.append(screenshot(cfg, f, c["folder"], episode["notes"], episode["screens"][f.name]))
    net = sum(Decimal(r["Net"]) for r in mine)
    later = "".join(f'<div class="cmp-later"><strong>Added later, {nice_date(a["date"])}:</strong> '
                    f'{inline(a["text"])}</div>' for a in c["annotations"])
    day = nice_date(mine[0]["TradeDate"])
    items = "".join(f'<li><a href="#{esc(shot_id(c["folder"], f.stem))}"><span>{f.stem.split("_")[2]}</span>'
                    f'{esc(screen_name(f.name).removeprefix("Position Detail, "))}</a></li>' for f in files)
    branch = (f'<details><summary><span class="cmp-day">{mine[0]['TradeDate']}</span>'
              f'<span class="cmp-act">{inline(action)}</span></summary><ul>{items}</ul></details>')
    page = f"/trading-in-public/{cfg['slug']}/"
    title = f"{cfg['title']}: {nice_date(mine[0]['TradeDate'])}, {summary}"
    return branch, f"""
<section class="cmp-card" id="{esc(c['key'])}" aria-labelledby="{esc(c['key'])}-h">
  <h3 id="{esc(c['key'])}-h">{inline(summary)}</h3>
  <p class="cmp-meta"><time datetime="{mine[0]['TradeDate']}">{day}</time><span>Order {esc(c['order'])}</span><span>Net {money(net)}</span><a href="{page}{episode['id'].lower()}/">Episode {esc(episode['id'])}</a></p>
  {later}
  <div class="cmp-shots">{''.join(shots)}</div>
  <div class="fb-slot" data-fb-slot="panel" data-fb-id="article:trading-in-public/{cfg['slug']}/{esc(c['key'])}"
       data-fb-title="{esc(title)}" data-fb-url="{page}#{esc(c['key'])}" data-fb-label="views"></div>
</section>"""


def growth_chart(cfg, rows):
    """Net premium after each trade: one column per order, split by position."""
    chains = list(dict.fromkeys(r["ChainId"] for r in rows))
    steps, running = {}, dict.fromkeys(chains, Decimal(0))
    for r in rows:
        running[r["ChainId"]] += Decimal(r["Net"])
        steps[r["OrderId"]] = (r["TradeDate"], dict(running))
    top = max(sum(after.values()) for _, after in steps.values())
    key = {c["order"]: c["key"] for c in cfg["cards"]}
    columns, before = [], Decimal(0)
    for n, (order, (day, after)) in enumerate(steps.items()):
        total = sum(after.values())
        parts = "".join(f'<i class="{slot(k)}" style="height:{float(after[c] / total) * 100:.2f}%"></i>'
                        for k, c in enumerate(chains, 1) if after[c] > 0)
        words = f"{nice_date(day)}: {signed(total - before)}, total {money(total)}"
        label = f'<b>${total:,.0f}</b>' if len(steps) <= 8 or n == len(steps) - 1 else "<b></b>"
        tag, link = ("a", f' href="#{esc(key[order])}"') if order in key else ("span", "")
        columns.append(f'<li><{tag} class="cmp-col"{link} aria-label="{esc(words)}">'
                       f'<span class="cmp-plot"><span class="cmp-rise" style="height:{float(total / top) * 100:.2f}%">{label}<span class="cmp-stack">{parts}</span></span></span>'
                       f'<time datetime="{day}">{nice_date(day).split(",")[0]}</time><span class="cmp-tip" aria-hidden="true">{esc(words)}</span></{tag}></li>')
        before = total
    return f'<ol class="cmp-growth" aria-label="Net premium after each trade">{"".join(columns)}</ol>'


def scoreboard(cfg, rows, snap):
    def total(action):
        return sum(Decimal(r["Net"]) for r in rows if r["Action"] == action)
    last, net = {}, {}
    for r in rows:
        last[r["ChainId"]] = r
        net[r["ChainId"]] = net.get(r["ChainId"], Decimal(0)) + Decimal(r["Net"])
    shares = sum(100 * abs(int(r["Qty"])) for r in rows if r["Action"] == "ASG")
    waiting = {n: 100 * abs(int(r["Qty"])) for n, r in enumerate(last.values(), 1) if r["StatusAfterRow"] == "Open"}
    goal = cfg["goalShares"]
    legend = "".join(f'<li><i class="cmp-dot {slot(n)}"></i>Position {n}<b>{money(net[c])}</b></li>'
                     for n, (c, r) in enumerate(last.items(), 1))
    ahead = "".join(f'<i class="{slot(n)}" style="width:{q / goal * 100:.2f}%"></i>' for n, q in waiting.items())
    return f"""
  <p class="cmp-asof">{panel_as_of(snap, rows)}</p>
  <div class="cmp-hero">
    <div>
      <h3 class="cmp-label">Net premium kept</h3>
      <p class="cmp-big">{money(sum(net.values()))}</p>
      <p class="cmp-kpi-note">{money(total("STO"))} received, {money(-total("BTC"))} paid for buybacks, after fees</p>
      <ul class="cmp-legend">{legend}</ul>
    </div>
    {growth_chart(cfg, rows)}
  </div>
  <div class="cmp-goal">
    <h3><b>{shares}</b> of {goal} shares owned</h3>
    <span class="cmp-goal-bar"><i class="cmp-own" style="width:{shares / goal * 100:.2f}%"></i>{ahead}</span>
    <p class="cmp-kpi-note">{sum(waiting.values())} more if every open put is assigned</p>
  </div>"""


def fill(template, values):
    page = (REPO / "scripts" / "templates" / template).read_text(encoding="utf-8")
    shell = (REPO / "scripts" / "templates" / "shell.html").read_text(encoding="utf-8")
    page = shell.replace("{{main}}", page)
    for k, v in values.items():
        page = page.replace("{{" + k + "}}", v)
    left = re.findall(r"\{\{\w+\}\}", page)
    if left:
        raise Stop(f"{template}: nothing to put in {left}")
    main = html.unescape(re.sub(r"<[^>]+>", " ", re.search(r"<main.*?</main>", page, re.S).group()))
    if "$" in main and not re.search(r'class="cmp-asof">[^<]*as of [A-Z][a-z]+ \d{1,2}, \d{4}', page):
        raise Stop(f"{template}: the page shows market figures without an as-of date.")
    bad = CONTRACTION.findall(main) + re.findall("—", main)
    if bad:
        raise Stop(f"{template}: contractions or em-dashes found: {bad}")
    return page


def build(cfg, csv_path):
    root = source_root(cfg)
    text = csv_path.read_text(encoding="utf-8")
    rows = list(csv.DictReader(io.StringIO(text)))
    version = re.search(r"js/app\.js\?v=(\w+)", (REPO / "index.html").read_text(encoding="utf-8")).group(1)
    page = f"/trading-in-public/{cfg['slug']}/"
    common = {"version": version, "campaignTitle": esc(cfg["title"]), "campaignUrl": page,
              "shareImage": f"/assets/img/campaigns/{cfg['slug']}/share.jpg", "shareImageAlt": esc(cfg["shareImageAlt"])}
    if not (REPO / common["shareImage"].strip("/")).exists():
        raise Stop(f"The link preview image is missing: {common['shareImage']}")
    opening = markdown(opening_part(read(root / cfg["openingFile"])))
    opening_url = f"{page}{cfg['openingEpisode'].lower()}/#series-opening"

    episodes, outputs = {}, {}
    for e in cfg["episodes"]:
        script = published_part(read(root / e["script"]))
        if EDUCATION_NOTE not in script or PROFESSOR_NOTE not in script:
            raise Stop(f"{e['id']}: the education-only line or the Professor Ullu note is missing.")
        notes, screens = read_notes(root / e["notes"])
        title, body = split_title(script)
        episodes[e["id"]] = {"id": e["id"], "title": title, "notes": notes, "screens": screens,
                             "summaries": read_summaries(script)}
        url = f"{page}{e['id'].lower()}/"
        body, link = markdown(body), ""
        if not snapshot_path(cfg, e["id"]).exists():
            raise Stop(f"{e['id']}: no market figures recorded, so there is no as-of date. Run this once with --snapshot.")
        own = json.loads(snapshot_path(cfg, e["id"]).read_text(encoding="utf-8"))
        byline, rest = body.split("\n", 1)
        if "Sam Vishwas</a>" not in byline:
            raise Stop(f"{e['id']}: the script must start with the date and @Sam Vishwas.")
        body = f'{byline}\n<p class="cmp-asof">{episode_as_of(own, e["published"])}</p>\n{rest}'
        if e["id"] == cfg["openingEpisode"]:
            # The opening comes right before the first act, as it does in the podcast.
            act = '<h2 class="article-section-heading">Act 1'
            if body.count(act) != 1:
                raise Stop(f"{e['id']}: there must be one 'Act 1' heading, to place the series opening.")
            body = body.replace(act, f'<section id="series-opening"><h2 class="article-section-heading">'
                                     f'Series opening</h2>\n{opening}</section>\n{act}')
        else:
            link = f'      <p><a href="{opening_url}">New here? Start with the series opening.</a></p>\n'
        outputs[url] = fill("episode.html", {**common, "title": esc(title), "url": url,
            "description": esc(e["description"]), "published": e["published"], "body": body, "openingLink": link,
            "campaignNote": inline(notes[cfg["campaignNoteCode"]])})

    in_order = {r["OrderId"]: i for i, r in enumerate(rows)}
    missing = set(in_order) - {c["order"] for c in cfg["cards"]}
    if missing:
        print(f"  note: no card yet for order {', '.join(sorted(missing))}")
    cards = sorted(cfg["cards"], key=lambda c: in_order.get(c["order"], -1), reverse=True)
    download, replaced = public_csv(cfg, text)
    snap = json.loads(snapshot_path(cfg, cfg["episodes"][-1]["id"]).read_text(encoding="utf-8"))
    parts = [card(cfg, c, rows, root, episodes[c["episode"]]) for c in cards]
    latest = episodes[cfg["episodes"][-1]["id"]]
    outputs[page] = fill("campaign.html", {**common, "title": esc(cfg["title"]), "url": page,
        "description": esc(cfg["description"]), "published": cfg["episodes"][0]["published"],
        "intro": markdown(f"{nice_date(cfg['episodes'][0]['published'])} · @Sam Vishwas\n\n{cfg['intro']}"), "scoreboard": scoreboard(cfg, rows, snap), "profitNote": profit_note(snap),
        "csvAsOf": file_as_of(download), "measures": measures(snap), "measuresEpisode": esc(snap["episode"]),
        "campaignNote": inline(latest["notes"][cfg["campaignNoteCode"]]),
        "csvUrl": f"/data/campaigns/{cfg['slug']}/{download.name}",
        "episodes": "".join(f'<li><a href="{page}{i.lower()}/">{esc(i)}: {esc(e["title"])}</a></li>'
                            for i, e in episodes.items()),
        "tree": "".join(p[0] for p in parts), "cards": "".join(p[1] for p in parts)})

    ids = re.findall(r' id="([^"]+)"', outputs[page])
    twice = sorted({i for i in ids if ids.count(i) > 1})
    if twice:
        raise Stop(f"These image or section references are used twice: {', '.join(twice)}")

    # Every page passed its checks: write them all.
    write_safely(download, text)
    for f in replaced:
        if f != download:
            f.unlink()
    for url, content in outputs.items():
        write_safely(REPO / url.strip("/") / "index.html", content)
        print(f"  built {url}")


def main(argv):
    slug = next((a for a in argv if not a.startswith("-")), None)
    if not slug:
        print(__doc__)
        return 2
    cfg = json.loads((REPO / "data" / "campaigns" / f"{slug}.json").read_text(encoding="utf-8"))
    try:
        csv_path = source_root(cfg) / "Data" / f"{cfg['symbol']}_Transactions.csv"
        if "--build-only" not in argv:
            print(f"Exported {export(cfg, csv_path)} rows to {csv_path}")
        if "--snapshot" in argv:
            rows = list(csv.DictReader(io.StringIO(csv_path.read_text(encoding="utf-8"))))
            snap = take_snapshot(cfg, rows)
            write_safely(snapshot_path(cfg, snap["episode"]), json.dumps(snap, indent=2) + "\n")
            print(f"Recorded key measures for {snap['episode']} as of {snap['asOf']}")
        build(cfg, csv_path)
    except Stop as e:
        print(f"\nSTOPPED: {e}")
        return 1
    print("Done. Nothing was committed or pushed.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
