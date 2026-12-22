#!/usr/bin/env python3
"""
RMTLakeDB (DB3) Metadata & Per-Company Sample Harvester (Phase 2)
-----------------------------------------------------------------
Pulls schemas starting with `bi_pm` / `bi.pm` (configurable via --schema-prefix)
from Microsoft Fabric SQL Endpoint / SQL Server (or Maintic MGT API) and generates
`harvest.json` with:
  - Live table/view inventory & column definitions (type, nullability)
  - Row counts & latest date per table
  - Per-company live sample rows (`sample.byCompany`) across all 9 company groups
    so the Data Catalog dynamically switches real sample rows when filtering by company!
  - Optional automatic masking of sensitive columns (Vendor/Person/Amount on Confidential)

Usage (Direct Microsoft Fabric SQL Endpoint via Entra ID MFA):
    pip install pyodbc
    python scripts/harvest_rmtlakedb.py ^
        --server <endpoint>.datawarehouse.fabric.microsoft.com ^
        --database RMTLAKEDB ^
        --schema-prefix bi_pm,bi.pm ^
        --sample-rows 5 ^
        --mask

Usage (Via Maintic MGT Backend API):
    python scripts/harvest_rmtlakedb.py ^
        --api http://localhost:3000 ^
        --schema-prefix bi_pm,bi.pm
"""

import argparse
import datetime as dt
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

COMPANIES = [
    {"tab": "ROC", "codes": ["0470"], "buAliases": ["ROC", "Olefins"]},
    {"tab": "MOC", "codes": ["7850"], "buAliases": ["MOC", "Olefins"]},
    {"tab": "TPE", "codes": ["0100"], "buAliases": ["TPE", "Polymer", "Poly"]},
    {"tab": "MMA", "codes": ["1190"], "buAliases": ["MMA", "TMMA"]},
    {"tab": "MRR", "codes": ["1050", "0790"], "buAliases": ["MRR", "MTT", "RTC"]},
    {"tab": "CPD", "codes": ["6140", "2220"], "buAliases": ["CPD", "GSC", "ICO"]},
    {"tab": "RIL", "codes": ["1160"], "buAliases": ["RIL"]},
    {"tab": "TPC", "codes": ["5260"], "buAliases": ["TPC", "Vinyl"]},
    {"tab": "TPR", "codes": ["7790"], "buAliases": ["TPR"]},
]

DIRECT_CO_PAT = re.compile(r"^(company[_ ]?code|comcode|requestercompanycode|bukrs)$", re.I)
PREFIX_CO_PAT = re.compile(r"^(cost[_ ]?center|costcenterno|flno|settlementrecv1)$", re.I)
BU_CO_PAT = re.compile(r"^(plant_|bu|bu1|company[_ ]?name|company)$", re.I)
DATE_COL_PAT = re.compile(r"(posting[_ ]?date|created?date|submitteddate|prrequestdate|incidentdate)$", re.I)
SENSITIVE_NAME_PAT = re.compile(r"(vendor|requester.*name|person|employee|email|phone|user)", re.I)
SENSITIVE_AMT_PAT = re.compile(r"(amount|value|cost|price|amt)", re.I)
CONF_TABLE_PAT = re.compile(r"(cost|foh|pr_po|vendor|spend)", re.I)


def sq(name: str) -> str:
    return "[" + name.replace("]", "]]") + "]"


def fmt_val(val):
    if val is None:
        return ""
    if isinstance(val, (dt.datetime, dt.date)):
        return val.isoformat()[:10]
    return str(val).strip()


def mask_rows(table_name: str, cols: list[str], rows: list[list[str]], enable_mask: bool):
    if not enable_mask:
        return rows, []
    is_conf = bool(CONF_TABLE_PAT.search(table_name))
    masked_cols = []
    mask_idx = set()
    for i, c in enumerate(cols):
        if SENSITIVE_NAME_PAT.search(c):
            masked_cols.append(c)
            mask_idx.add((i, "text"))
        elif is_conf and SENSITIVE_AMT_PAT.search(c):
            masked_cols.append(c)
            mask_idx.add((i, "num"))
    if not mask_idx:
        return rows, []
    idx_map = dict(mask_idx)
    out = []
    for r in rows:
        nr = list(r)
        for i, kind in idx_map.items():
            if i < len(nr) and nr[i] != "":
                nr[i] = "***" if kind == "text" else "[masked]"
        out.append(nr)
    return out, masked_cols


def detect_co_column(cols: list[dict]):
    for c in cols:
        if DIRECT_CO_PAT.match(c["n"]):
            return c["n"], "direct"
    for c in cols:
        if PREFIX_CO_PAT.match(c["n"]):
            return c["n"], "prefix"
    for c in cols:
        if BU_CO_PAT.match(c["n"]):
            return c["n"], "bu"
    return None, "shared"


def detect_date_column(cols: list[dict]):
    for c in cols:
        if DATE_COL_PAT.search(c["n"]):
            return c["n"]
    return None


def harvest_sql(args) -> dict:
    try:
        import pyodbc  # type: ignore
    except ImportError:
        sys.exit("Error: pyodbc is required. Install it with: pip install pyodbc")

    prefixes = [p.strip() for p in args.schema_prefix.split(",") if p.strip()]
    dbo_prefixes = [p.strip() for p in args.dbo_table_prefix.split(",") if p.strip()]
    conn_str = (
        f"Driver={{{args.driver}}};"
        f"Server={args.server},1433;"
        f"Database={args.database};"
        f"Encrypt=yes;TrustServerCertificate=no;"
        f"Authentication={args.auth};"
    )
    print(f"Connecting to {args.server} / {args.database} ({args.auth})...")
    conn = pyodbc.connect(conn_str, timeout=30)
    cur = conn.cursor()

    clauses = ["LOWER(TABLE_SCHEMA) LIKE ?" for _ in prefixes]
    params = [p.lower() + "%" for p in prefixes]
    for dp in dbo_prefixes:
        clauses.append("(LOWER(TABLE_SCHEMA) = 'dbo' AND LOWER(TABLE_NAME) LIKE ?)")
        params.append(dp.lower() + "%")
    where_clauses = " OR ".join(clauses)

    # 1. Fetch all tables/views matching bi_pm* / bi.pm* OR dbo.KPI*
    cur.execute(
        f"""
        SELECT TABLE_SCHEMA, TABLE_NAME, TABLE_TYPE
        FROM INFORMATION_SCHEMA.TABLES
        WHERE {where_clauses}
        ORDER BY TABLE_SCHEMA, TABLE_NAME
        """,
        params,
    )
    objects = cur.fetchall()
    print(f"Found {len(objects)} objects matching schema prefix {prefixes} + dbo table prefix {dbo_prefixes}.")

    # 2. Fetch all columns for those schemas
    cur.execute(
        f"""
        SELECT TABLE_SCHEMA, TABLE_NAME, COLUMN_NAME, DATA_TYPE,
               CHARACTER_MAXIMUM_LENGTH, NUMERIC_PRECISION, NUMERIC_SCALE
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE {where_clauses}
        ORDER BY TABLE_SCHEMA, TABLE_NAME, ORDINAL_POSITION
        """,
        params,
    )
    cols_by_obj: dict[tuple[str, str], list[dict]] = {}
    total_cols = 0
    for row in cur.fetchall():
        s, n, col, dtype, clen, nprec, nscale = row
        tstr = dtype or ""
        if clen and clen > 0 and tstr.lower() in ("varchar", "nvarchar", "char", "nchar"):
            tstr = f"{tstr}({clen})"
        elif nprec and tstr.lower() in ("decimal", "numeric"):
            tstr = f"{tstr}({nprec},{nscale or 0})"
        cols_by_obj.setdefault((s, n), []).append({"n": col, "t": tstr})
        total_cols += 1

    tables_out = {}
    for s, n, ttype in objects:
        cols = cols_by_obj.get((s, n), [])
        col_names = [c["n"] for c in cols]
        full_name = f"{sq(s)}.{sq(n)}"
        entry = {
            "schema": s,
            "name": n,
            "type": ttype,
            "found": True,
            "columns": cols,
        }

        if not args.schema_only and col_names:
            co_col, co_mode = detect_co_column(cols)
            date_col = detect_date_column(cols)

            # Row count & latest date
            try:
                if date_col:
                    cur.execute(f"SELECT COUNT(*), MAX({sq(date_col)}) FROM {full_name}")
                    rc, latest = cur.fetchone()
                    entry["rowCount"] = int(rc or 0)
                    if latest is not None:
                        entry["latest"] = fmt_val(latest)
                else:
                    cur.execute(f"SELECT COUNT(*) FROM {full_name}")
                    entry["rowCount"] = int(cur.fetchone()[0] or 0)
            except Exception as exc:
                entry["error"] = f"Stats skipped: {exc}"

            # Flat sample + per-company samples
            select_cols = ", ".join(sq(c) for c in col_names[:30])
            used_cols = col_names[:30]
            flat_rows = []
            by_company = {}
            masked_fields = []

            try:
                cur.execute(f"SELECT TOP ({args.sample_rows}) {select_cols} FROM {full_name}")
                raw_flat = [[fmt_val(v) for v in r] for r in cur.fetchall()]
                flat_rows, masked_fields = mask_rows(n, used_cols, raw_flat, args.mask)

                if co_col and co_mode in ("direct", "prefix", "bu"):
                    for co in COMPANIES:
                        codes = co["codes"]
                        if co_mode == "direct":
                            ph = ", ".join("?" for _ in codes)
                            q = f"SELECT TOP ({args.sample_rows}) {select_cols} FROM {full_name} WHERE {sq(co_col)} IN ({ph})"
                            cur.execute(q, codes)
                        elif co_mode == "prefix":
                            cond = " OR ".join(f"{sq(co_col)} LIKE ?" for _ in codes)
                            q = f"SELECT TOP ({args.sample_rows}) {select_cols} FROM {full_name} WHERE {cond}"
                            cur.execute(q, [c + "%" for c in codes])
                        else:
                            aliases = co.get("buAliases") or [co["tab"]]
                            ph = ", ".join("?" for _ in aliases)
                            q = f"SELECT TOP ({args.sample_rows}) {select_cols} FROM {full_name} WHERE LOWER({sq(co_col)}) IN ({ph})"
                            cur.execute(q, [a.lower() for a in aliases])
                        raw_co = [[fmt_val(v) for v in r] for r in cur.fetchall()]
                        if raw_co:
                            m_co, m_cols = mask_rows(n, used_cols, raw_co, args.mask)
                            by_company[co["tab"]] = m_co
                            if m_cols and not masked_fields:
                                masked_fields = m_cols

                entry["sample"] = {
                    "cols": used_cols,
                    "rows": flat_rows,
                    "byCompany": by_company,
                    "masked": masked_fields,
                }
            except Exception as exc:
                entry["error"] = f"Sample skipped: {exc}"

        tables_out[f"{s}.{n}"] = entry
        print(f"  + {s}.{n} ({len(cols)} cols, {len(entry.get('sample', {}).get('byCompany', {}))} companies sampled)")

    conn.close()
    return {
        "harvestedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": f"sql:{args.database}",
        "schemaPrefixes": prefixes,
        "totals": {"objects": len(objects), "columns": total_cols},
        "tables": tables_out,
        "uncatalogued": [],
    }


def harvest_api(args) -> dict:
    prefixes = [p.strip().lower() for p in args.schema_prefix.split(",") if p.strip()]
    dbo_prefixes = [p.strip().lower() for p in args.dbo_table_prefix.split(",") if p.strip()]
    base = args.api.rstrip("/")
    with urllib.request.urlopen(f"{base}/db3/tables", timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    items = data if isinstance(data, list) else data.get("tables", [])

    tables_out = {}
    total_cols = 0
    for item in items:
        s = item.get("schema") or item.get("TABLE_SCHEMA") or "bi_pm"
        n = item.get("name") or item.get("TABLE_NAME")
        if not n:
            continue
        match_bipm = any(s.lower().startswith(p) for p in prefixes)
        match_dbo = s.lower() == "dbo" and any(n.lower().startswith(dp) for dp in dbo_prefixes)
        if not (match_bipm or match_dbo):
            continue
        cols = []
        sample_obj = None
        try:
            url = f"{base}/db3/schema/peek?schema={s}&table={n}&limit={args.sample_rows}"
            with urllib.request.urlopen(url, timeout=30) as r2:
                peek = json.loads(r2.read().decode("utf-8"))
            cols = [{"n": c.get("name") or c.get("COLUMN_NAME"), "t": c.get("type") or c.get("DATA_TYPE", "")} for c in peek.get("columns", [])]
            if peek.get("rows"):
                used_cols = [c["n"] for c in cols]
                raw_rows = [[fmt_val(row.get(c, "")) if isinstance(row, dict) else fmt_val(row[i]) for i, c in enumerate(used_cols)] for row in peek["rows"]]
                m_rows, masked = mask_rows(n, used_cols, raw_rows, args.mask)
                sample_obj = {"cols": used_cols, "rows": m_rows, "masked": masked}
        except Exception as exc:
            print(f"  ! peek failed for {s}.{n}: {exc}")

        total_cols += len(cols)
        tables_out[f"{s}.{n}"] = {
            "schema": s,
            "name": n,
            "type": item.get("type", "VIEW"),
            "found": True,
            "columns": cols,
            **({"sample": sample_obj} if sample_obj else {}),
        }

    return {
        "harvestedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": f"api:{base}",
        "schemaPrefixes": prefixes,
        "totals": {"objects": len(tables_out), "columns": total_cols},
        "tables": tables_out,
        "uncatalogued": [],
    }


def main():
    p = argparse.ArgumentParser(description="Harvest RMTLakeDB schemas starting with bi_pm / bi.pm into harvest.json")
    p.add_argument("--server", help="Microsoft Fabric SQL Endpoint / SQL Server host")
    p.add_argument("--database", default="RMTLAKEDB", help="Database name (default: RMTLAKEDB)")
    p.add_argument("--driver", default="ODBC Driver 18 for SQL Server", help="ODBC driver name")
    p.add_argument("--auth", default="ActiveDirectoryInteractive", help="SQL Auth mode (default: ActiveDirectoryInteractive)")
    p.add_argument("--api", help="Alternative: Maintic MGT backend base URL (uses /db3/tables & /db3/schema/peek)")
    p.add_argument("--schema-prefix", default="bi_pm,bi.pm", help="Comma-separated schema prefixes to pull (default: bi_pm,bi.pm)")
    p.add_argument("--dbo-table-prefix", default="KPI,MS_KPI", help="Comma-separated table name prefixes in dbo schema to include (default: KPI,MS_KPI)")
    p.add_argument("--sample-rows", type=int, default=5, help="Rows to sample per company (default: 5)")
    p.add_argument("--schema-only", action="store_true", help="Pull only tables & columns (skip row counts and sample rows)")
    p.add_argument("--mask", action="store_true", help="Mask sensitive vendor/person/amount fields on confidential tables")
    p.add_argument("--out", default=str(Path(__file__).resolve().parent.parent / "harvest.json"), help="Output path (default: ../harvest.json)")
    args = p.parse_args()

    if not args.server and not args.api:
        p.error("Please provide either --server <fabric-endpoint> or --api <backend-url>")

    payload = harvest_api(args) if args.api else harvest_sql(args)
    out_path = Path(args.out)
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSaved {out_path} ({payload['totals']['objects']} objects, {payload['totals']['columns']} columns).")


if __name__ == "__main__":
    main()
