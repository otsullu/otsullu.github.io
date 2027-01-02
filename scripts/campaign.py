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
def trades_path(csv_path, cfg):
    """Private copy of the download, beside the transactions CSV, so --build-only works without the database."""
    return csv_path.with_name(f"{cfg['symbol']}_Option-Trades.csv")


def fetch_option_trades(cfg, account):
    """Sam's query, as he wrote it. The download is a plain dump of it: never rename, add, drop or reformat
    columns. Returns (column names from the database, rows)."""
    import pyodbc
    conn = pyodbc.connect(
        r"DRIVER={ODBC Driver 18 for SQL Server};SERVER=localhost\SQLEXPRESS;"
        "DATABASE=UlluMVP1DB;Trusted_Connection=yes;TrustServerCertificate=yes;", timeout=15)
    try:
        cur = conn.cursor()
        cur.execute("""
            select [StsCD], [StrkPrc], [ExprDT]
                  ,[OpnOrdNum], [OpnDT], [OpnQty], [OpnPrm], [OpnFees], [OpnPrmAmt]
                  ,[ClsOrdNum]
                  ,case when [StsCD] <> '1-Open' then [ClsDT]     end as [ClsDT]
                  ,case when [StsCD] <> '1-Open' then [ClsQty]    end as [ClsQty]
                  ,case when [StsCD] <> '1-Open' then [ClsPrm]    end as [ClsPrm]
                  ,case when [StsCD] <> '1-Open' then [ClsFees]   end as [ClsFees]
                  ,case when [StsCD] <> '1-Open' then [ClsPrmAmt] end as [ClsPrmAmt]
                  ,[NetPrmAmt]
                  ,[OpnRecId], [ClsRecId], [ChainId]
            from [trade].[vwOptionTradePair]
            where [AcNum] = ? and [SYM] = ? and [OT] = 'P'
            order by [OpnDT] desc, [OpnRecId] desc, [ClsDT] desc, [ClsRecId] desc
        """, account, cfg["symbol"])
        return [d[0] for d in cur.description], cur.fetchall()
    finally:
        conn.close()


def option_trades_text(columns, trades):
    out = io.StringIO()
    w = csv.writer(out, lineterminator="\n")
    w.writerow(columns)
    w.writerows(trades)    # an empty cell is NULL
    return out.getvalue()


def check_option_trades(text, rows):
    """The download must show the same money as the transactions the page is calculated from."""
    trades = list(csv.DictReader(io.StringIO(text)))
    def total(items, column):
        return sum((Decimal(i[column]) for i in items if i[column]), Decimal(0))
    for name, column, mine in (("opened", "OpnPrmAmt", [r for r in rows if r["Action"] == "STO"]),
                               ("closed", "ClsPrmAmt", [r for r in rows if r["Action"] == "BTC"]),
                               ("net", "NetPrmAmt", rows)):
        got, want = total(trades, column), total(mine, "Net")
        if got != want:
            raise Stop(f"The download does not match the page ({name}): {got} in the download, {want} on the page.")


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
                   [ClsdChnNetPrmAmt] AS [Realized], [OnLnkClsNetPrmAmt] AS [OpenPnL], [CrnPrc],
                   [ClsPrm], [OpnTV], [StrkPrc], [DTE], [OpnDT], [ExprDT]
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
        # TPD = time value left / (DTE + 1), never above the rate locked in when the put was sold.
        now = (max(p.ClsPrm - max(p.StrkPrc - p.CrnPrc, 0), 0), p.DTE + 1)
        opened = (p.OpnTV, (p.ExprDT - p.OpnDT).days + 1)
        value, days = min(now, opened, key=lambda x: x[0] / x[1])
        if abs(value / days - p.TPD) > Decimal("0.0001"):
            raise Stop(f"Position {i}: the TPD math does not give the platform's TPD.")
        positions.append({"position": i, "expiry": leg["Expiry"], "strike": leg["Strike"],
                          "contracts": abs(int(leg["Qty"])), "net": str(net[chain]),
                          "tpd": str((p.TPD * size).quantize(CENT)),
                          "tpdValue": str((value * size).quantize(CENT)), "tpdDays": days,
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
        return (f"Inflow, realized P&amp;L and shares include trades through {long_date(newest)}. "
                f"Other figures as of {as_of(snap)}")
    return f"Figures as of {as_of(snap)}"


def episode_as_of(snap, published):
    if snap["asOf"] == published:
        return f"Figures as of {as_of(snap)}, when this episode was published"
    return f"Figures as of {as_of(snap)}. This episode was published on {long_date(published)}"


def file_as_of(path):
    """When the transactions were last exported, from the time stamp in the file name (Pacific time)."""
    t = datetime.strptime(path.stem[-15:], "%Y-%m-%d-%H%M")
    return f"Last updated {t:%B} {t.day}, {t.year}, {t.hour % 12 or 12}:{t:%M %p} PT"


def pace(snap):
    """TPD and CAGR of all open puts together, as recorded for the episode."""
    tpd = sum(Decimal(p["tpd"]) for p in snap["positions"])
    stake = sum(Decimal(p["stake"]) for p in snap["positions"])
    # Same rule as the platform, on the pooled daily rate: (1 + TPD / Stake) ^ 365 - 1
    return money(tpd), f"{((1 + float(tpd / stake)) ** 365 - 1) * 100:,.2f}%"


def math(rows, trades, snap):
    """The calculation behind each term on the page, with today's numbers."""
    def total(items, column):
        return sum((Decimal(i[column]) for i in items), Decimal(0))
    closed = [t for t in trades if t["StsCD"] != "1-Open"]
    got = total([r for r in rows if r["Action"] == "STO"], "Net")
    paid = -total([r for r in rows if r["Action"] == "BTC"], "Net")
    inflow, sold, pnl = got - paid, total(closed, "OpnPrmAmt"), total(closed, "NetPrmAmt")
    if sold - paid != pnl:
        raise Stop("The P&L math does not add up.")
    lines = [f"{money(sold)} received − {money(paid)} paid to buy back = {money(pnl)}"]
    if inflow > 0:
        lines.append(f"Share of Inflow: {money(pnl)} ÷ {money(inflow)} = {(pnl / inflow * 100).quantize(CENT)}%")
    pos = snap["positions"]
    tpd, cagr = pace(snap)
    days = []
    for p in pos:
        if (Decimal(p["tpdValue"]) / p["tpdDays"]).quantize(CENT) != Decimal(p["tpd"]):
            raise Stop(f"The TPD math of position {p['position']} does not add up.")
        days.append(f"{put_name(p['strike'])}: {money(Decimal(p['tpdValue']))} ÷ {p['tpdDays']} days = {money(Decimal(p['tpd']))}")
    stakes = [Decimal(p["stake"]) for p in pos]
    if len(pos) > 1:
        days.append(f"Total: {' + '.join(money(Decimal(p['tpd'])) for p in pos)} = {tpd}")
    stake = " + ".join(money(s) for s in stakes) + (f" = {money(sum(stakes))}" if len(pos) > 1 else "")

    def show(*items):
        return "".join(f'<span class="cmp-math">{i}</span>' for i in items)
    return {"mathInflow": show(f"{money(got)} received − {money(paid)} paid to buy back = {money(inflow)}"),
            "mathPnl": show(*lines), "mathTpd": show(*days),
            "mathCagr": show(f"Stake: {stake}", f"(1 + {tpd} ÷ {money(sum(stakes))})<sup>365</sup> − 1 = {cagr}"),
            "mathAcb": show("Total paid for the shares ÷ Quantity", "Total: ACB × Quantity"),
            "mathAacb": show("ACB − (net option premium ÷ Quantity)", "Total: AACB × Quantity")}


def put_name(strike):
    value = Decimal(strike)
    return f"${value:,.0f} put" if value == value.to_integral() else f"${value:,.2f} put"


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
    first = next((i for i, b in enumerate(blocks) if b.startswith("**Professor Ullu:**")), None)
    if first is None or PROFESSOR_NOTE not in blocks[-1]:
        raise Stop("The series opening must start with Professor Ullu and end with the Professor Ullu note.")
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


def contract_rows(trades, most):
    """One row per contract, never more than `most`. Each put sold goes to the row its chain just left,
    then to a row never used, then to any row that is free. So puts sold together still get one row each."""
    lots = []
    for t in sorted(trades, key=lambda t: (t["OpnDT"], int(t["OpnRecId"]))):
        count = abs(int(t["OpnQty"]))
        closed = t["StsCD"] != "1-Open"
        each = Decimal(t["NetPrmAmt"]) / count
        cents = [each.quantize(CENT)] * count
        cents[0] += Decimal(t["NetPrmAmt"]).quantize(CENT) - sum(cents)    # the rows add up to the cent
        for amount in cents:
            free = [l for l in lots if l["closed"] and l["closed"] <= t["OpnDT"]]
            lot = next((l for l in free if l["chain"] == t["ChainId"]), None)
            if lot is None and len(lots) < most:
                lot = {"from": t["OpnDT"], "inflow": Decimal(0), "pnl": Decimal(0), "puts": 0}
                lots.append(lot)
            elif lot is None:
                if not free:
                    raise Stop(f"More than {most} contracts are open at once on {t['OpnDT']}.")
                lot = free[0]
            lot["chain"], lot["closed"] = t["ChainId"], t["ClsDT"] if closed else ""
            lot["puts"] += 1
            lot["inflow"] += amount
            lot["pnl"] += amount if closed else 0
    return lots


def scoreboard(cfg, rows, trades, snap, through):
    if any(r["Action"] == "ASG" for r in rows):
        raise Stop("Shares were acquired: ACB and AACB need the stock cost first.")
    shares, acb, aacb = 0, Decimal(0), Decimal(0)
    lots = contract_rows(trades, cfg["goalShares"] // 100)
    inflow, pnl = sum(l["inflow"] for l in lots), sum(l["pnl"] for l in lots)
    if inflow != sum(Decimal(r["Net"]) for r in rows):
        raise Stop("The rows of the scoreboard do not add up to the transactions.")
    body = ""
    for n in range(1, cfg["goalShares"] // 100 + 1):
        l = lots[n - 1] if n <= len(lots) else None
        status = "TBD" if not l else "Closed" if l["closed"] else "Rolling" if l["puts"] > 1 else "Opened"
        first, last = (l["from"], l["closed"] or through) if l else ("", "")
        kind = "" if l else ' class="cmp-tbd"'
        body += (f'<tr{kind}><td>{n}</td><td><span>{status}</span></td><td>{iso(first)}</td><td>{iso(last)}</td>'
                 f'<td>{money(l["inflow"] if l else Decimal(0))}</td><td>{money(l["pnl"] if l else Decimal(0))}</td></tr>')
    tpd, cagr = pace(snap)

    def basis(name, unit):
        return (f'<div class="cmp-tile"><h4>{name}</h4><p class="cmp-num">{money(unit)}</p><p class="cmp-sub">per share</p>'
                f'<p class="cmp-sum"><span>Total</span>{money(unit * shares)}</p></div>')
    return f"""
  <div class="cmp-tiles cmp-held">
    <div class="cmp-tile"><h4>Quantity</h4><p class="cmp-num">{shares}</p><p class="cmp-sub">shares</p></div>
    {basis("ACB", acb)}
    {basis("AACB", aacb)}
  </div>
  <h3>Cash Secured Puts</h3>
  <div class="cmp-tiles cmp-csp">
    {rings(inflow, pnl)}
    <div class="cmp-tile cmp-pace"><h4>TPD</h4><p class="cmp-sub">Time value earned per day</p><p class="cmp-num">{tpd}</p></div>
    <div class="cmp-tile cmp-pace"><h4>CAGR</h4><p class="cmp-sub">A pace, not a forecast</p><p class="cmp-num">{cagr}</p></div>
    <div class="cmp-tile cmp-list">
      <table class="cmp-puts">
        <thead><tr><th scope="col">#</th><th scope="col">Status</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Inflow</th><th scope="col">P&amp;L</th></tr></thead>
        <tbody>{body}</tbody>
        <tfoot><tr><th scope="row" colspan="4">Total</th><td>{money(inflow)}</td><td>{money(pnl)}</td></tr></tfoot>
      </table>
    </div>
  </div>"""


def iso(day):
    """A date that can break only after the year, for phones."""
    return f'{day[:5]}<wbr><span class="cmp-md">{day[5:]}</span>' if day else ""


def rings(inflow, pnl):
    """Inflow is the whole ring, 100%. P&L is its share of inflow. Both start at 12 o'clock."""
    share = (pnl / inflow * 100).quantize(CENT) if inflow > 0 else None
    fill = min(max(float(share or 0), 0), 100)
    around, width = 2 * 3.14159265 * 66, 18
    cap = width / around * 100    # round ends add one ring width, so the drawn line is shorter by that much
    arc = "" if fill == 0 else (
        f'<circle class="cmp-ring-pnl" cx="100" cy="100" r="66" pathLength="100" data-share="{share}" '
        + ('/>' if fill == 100 else f'stroke-linecap="round" stroke-dasharray="{max(fill - cap, 0.01):.3f} 100" '
                                    f'stroke-dashoffset="{-min(cap, fill) / 2:.3f}"/>'))
    full = '<circle class="cmp-ring-in" cx="100" cy="100" r="88"/>' if inflow > 0 else ""
    of = f"{share}%" if share is not None else ""
    words = f"Inflow {money(inflow)}, 100.00%. P&L {money(pnl)}" + (f", {share}% of Inflow." if of else ".")

    def figure(key, name, value, percent):
        return (f'<div><dt><i class="{key}"></i>{name} <span class="cmp-sub">{percent}</span></dt>'
                f'<dd class="cmp-num">{value}</dd></div>')
    return f"""<div class="cmp-tile cmp-money">
      <svg class="cmp-rings" viewBox="0 0 200 200" role="img" aria-label="{esc(words)}"><title>{esc(words)}</title>
        <g transform="rotate(-90 100 100)"><circle class="cmp-ring-base" cx="100" cy="100" r="88"/><circle class="cmp-ring-base" cx="100" cy="100" r="66"/>{full}{arc}</g>
      </svg>
      <dl>{figure("cmp-key-in", "Inflow", money(inflow), "100.00%" if of else "")}{figure("cmp-key-pnl", "P&amp;L", money(pnl), f"{of} of Inflow" if of else "")}</dl>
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
    shouted = re.findall(r"\bPROFESSOR\b|\bULLU\b|\bSAM\b", main)
    if shouted:
        raise Stop(f"{template}: write Professor Ullu and Sam in proper case, never in capitals. Text readers mispronounce {shouted[0]}.")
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
    if not trades_path(csv_path, cfg).exists():
        raise Stop("The download file is missing. Run this once without --build-only.")
    trades_text = trades_path(csv_path, cfg).read_text(encoding="utf-8")
    check_option_trades(trades_text, rows)
    download, replaced = public_csv(cfg, trades_text)
    snap = json.loads(snapshot_path(cfg, cfg["episodes"][-1]["id"]).read_text(encoding="utf-8"))
    trades = list(csv.DictReader(io.StringIO(trades_text)))
    parts = [card(cfg, c, rows, root, episodes[c["episode"]]) for c in cards]
    latest = episodes[cfg["episodes"][-1]["id"]]
    outputs[page] = fill("campaign.html", {**common, **math(rows, trades, snap), "title": esc(cfg["title"]), "url": page,
        "description": esc(cfg["description"]), "published": cfg["episodes"][0]["published"],
        "intro": markdown(f"{nice_date(cfg['episodes'][0]['published'])} · @Sam Vishwas\n\n{cfg['intro']}"), "scoreboard": scoreboard(cfg, rows, trades, snap,
                                       max(download.stem[-15:-5], snap["asOf"])),
        "csvAsOf": file_as_of(download), "panelAsOf": panel_as_of(snap, rows), "measuresEpisode": esc(snap["episode"]),
        "campaignNote": inline(latest["notes"][cfg["campaignNoteCode"]]),
        "csvUrl": f"/data/campaigns/{cfg['slug']}/{download.name}",
        "episodes": "".join(f'<li><a href="{page}{e["id"].lower()}/"><strong>{esc(e["id"])}: {esc(episodes[e["id"]]["title"])}</strong>'
                            f'<span>{esc(e["description"])}</span><time datetime="{e["published"]}">{nice_date(e["published"])}</time></a></li>'
                            for e in reversed(cfg["episodes"])),
        "tradeCount": str(len(cards)), "episodeCount": str(len(cfg["episodes"])),
        "tree": "".join(p[0] for p in parts), "cards": "".join(p[1] for p in parts)})

    ids = re.findall(r' id="([^"]+)"', outputs[page])
    twice = sorted({i for i in ids if ids.count(i) > 1})
    if twice:
        raise Stop(f"These image or section references are used twice: {', '.join(twice)}")

    # Every page passed its checks: write them all.
    write_safely(download, trades_text)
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
            trades = fetch_trades(cfg)
            print(f"Exported {export(cfg, csv_path, trades)} rows to {csv_path}")
            text = option_trades_text(*fetch_option_trades(cfg, trades[0].AcNum))
            check_option_trades(text, make_rows(trades))
            write_safely(trades_path(csv_path, cfg), text)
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
