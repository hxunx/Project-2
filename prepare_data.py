"""Build a reproducible, compact catalog from the same Kaggle dataset as Task 1.

Usage:
  python3 scripts/prepare_data.py
  python3 scripts/prepare_data.py --csv /path/to/cosmetics.csv

The generated JSON is intentionally ignored by Git until redistribution rights
have been checked. No synthetic product data are generated.
"""
from __future__ import annotations

import argparse
import ast
import hashlib
import json
import math
import re
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DATASET = "kingabzpro/cosmetics-datasets"
DATASET_URL = f"https://www.kaggle.com/datasets/{DATASET}"
SKIN_TYPES = ("Combination", "Dry", "Normal", "Oily", "Sensitive")


def pick_column(columns, *names):
    lookup = {str(c).strip().lower(): c for c in columns}
    for name in names:
        if name in lookup:
            return lookup[name]
    return None


def ingredients_from_text(value):
    if not isinstance(value, str) or not value.strip():
        return []
    data = value.strip()
    if data.startswith("["):
        try:
            parsed = ast.literal_eval(data)
            if isinstance(parsed, (list, tuple)):
                parts = [str(x) for x in parsed]
            else:
                parts = data.split(",")
        except (SyntaxError, ValueError):
            parts = data.split(",")
    else:
        parts = data.split(",")

    found = []
    seen = set()
    for part in parts:
        ingredient = re.sub(r"\s+", " ", part).strip().strip(".;").strip().lower()
        if ingredient and ingredient not in seen:
            seen.add(ingredient)
            found.append(ingredient)
    return found


def choose_csv(folder: Path) -> Path:
    csv_files = sorted(folder.rglob("*.csv"))
    if not csv_files:
        raise FileNotFoundError(f"CSV file not found in: {folder}")
    for path in csv_files:
        cols = pd.read_csv(path, nrows=0).columns
        if pick_column(cols, "ingredients") and pick_column(cols, "name") and pick_column(cols, "price"):
            return path
    return csv_files[0]


def produce_catalog(csv_file: Path) -> dict:
    try:
        df = pd.read_csv(csv_file, low_memory=False)
    except UnicodeDecodeError:
        df = pd.read_csv(csv_file, low_memory=False, encoding="latin-1")

    name_c = pick_column(df.columns, "name", "product_name")
    brand_c = pick_column(df.columns, "brand")
    category_c = pick_column(df.columns, "label", "category", "product_type")
    price_c = pick_column(df.columns, "price")
    rating_c = pick_column(df.columns, "rank", "rating")
    ingr_c = pick_column(df.columns, "ingredients", "clean_ingreds")
    if not all((name_c, category_c, price_c, ingr_c)):
        raise ValueError(f"Required columns missing. Found: {df.columns.tolist()}")
    skin_columns = {skin: pick_column(df.columns, skin.lower()) for skin in SKIN_TYPES}

    products = []
    seen_products = set()
    omitted = {"invalid_price": 0, "missing_name": 0, "short_ingredients": 0, "duplicate": 0,
               "incomplete_ingredient_note": 0}
    for index, row in df.iterrows():
        name = str(row[name_c]).strip() if pd.notna(row[name_c]) else ""
        brand = str(row[brand_c]).strip() if brand_c and pd.notna(row[brand_c]) else "Unknown"
        category = str(row[category_c]).strip() if pd.notna(row[category_c]) else "Other"
        if not name:
            omitted["missing_name"] += 1
            continue
        raw_price = pd.to_numeric(row[price_c], errors="coerce")
        price = float(raw_price) if pd.notna(raw_price) else float("nan")
        if not math.isfinite(price) or price <= 0:
            omitted["invalid_price"] += 1
            continue
        raw_ingredients = str(row[ingr_c]) if pd.notna(row[ingr_c]) else ""
        items = ingredients_from_text(raw_ingredients)
        if len(items) < 3:
            omitted["short_ingredients"] += 1
            continue
        # The source contains placeholder-like texts; excluding them avoids
        # treating an incomplete ingredient list as a reliable absence claim.
        if re.search(r"\b(?:visit|no info|unavailable|n/a)\b", raw_ingredients, re.I):
            omitted["incomplete_ingredient_note"] += 1
            continue
        key = (brand.casefold(), name.casefold(), category.casefold())
        if key in seen_products:
            omitted["duplicate"] += 1
            continue
        seen_products.add(key)
        raw_rating = pd.to_numeric(row[rating_c], errors="coerce") if rating_c else float("nan")
        rating = round(float(raw_rating), 2) if pd.notna(raw_rating) else None
        skin_types = []
        for skin, column in skin_columns.items():
            if column and pd.to_numeric(row[column], errors="coerce") == 1:
                skin_types.append(skin)
        product_id = hashlib.sha256(f"{brand}|{name}|{category}|{index}".encode("utf-8")).hexdigest()[:14]
        products.append({
            "id": product_id,
            "name": name,
            "brand": brand,
            "category": category,
            "price": round(price, 2),
            "rating": rating,
            "ingredients": items,
            "skinTypes": skin_types,
        })

    if not products:
        raise ValueError("No usable products found; check CSV selection and ingredient format")
    return {
        "source": {
            "dataset": "Kaggle Cosmetics Datasets (kingabzpro)",
            "url": DATASET_URL,
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "inputFile": csv_file.name,
            "initialRows": len(df),
            "retainedRows": len(products),
            "cleaningNotes": [
                "Original price units and rating scale are not independently confirmed.",
                "Removed rows with nonpositive prices, fewer than 3 parsed ingredients, placeholder-like ingredient notes, or duplicate brand/name/category.",
                "Ingredient comparison uses parsed strings, not medical safety classification.",
            ],
        },
        "products": products,
        "omitted": omitted,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--csv", type=Path, help="Use a local CSV instead of downloading with Kagglehub")
    parser.add_argument("--output", type=Path, default=ROOT / "public" / "products.json")
    args = parser.parse_args()
    if args.csv:
        csv_path = args.csv.expanduser().resolve()
        if not csv_path.is_file():
            raise FileNotFoundError(csv_path)
    else:
        try:
            import kagglehub
        except ImportError as e:
            raise SystemExit("Install Python libraries: python3 -m pip install -r requirements.txt") from e
        folder = Path(kagglehub.dataset_download(DATASET))
        csv_path = choose_csv(folder)
    result = produce_catalog(csv_path)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps({k: v for k, v in result.items() if k != "omitted"}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Loaded {result['source']['initialRows']:,} rows from {csv_path.name}")
    print(f"Generated {result['source']['retainedRows']:,} usable products -> {args.output}")
    print("Excluded by rule:", result["omitted"])
    print("IMPORTANT: Verify dataset usage and redistribution rights before publishing JSON.")


if __name__ == "__main__":
    main()
