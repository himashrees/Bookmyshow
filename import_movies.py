import pandas as pd
import ast
import mysql.connector

# ── CONFIG — edit these ─────────────────────────────────────────────
CSV_FILE = "TMDB_movie_dataset_v11.csv"   # your exact filename

DB_HOST = "localhost"
DB_USER = "root"
DB_PASS = "root"             # ← change if different
DB_NAME = "bookmyshow_db"    # ← change if different

POSTER_BASE = "https://image.tmdb.org/t/p/w500"
MAX_MOVIES  = 300            # change to None to import all
# ────────────────────────────────────────────────────────────────────

LANG_MAP = {
    "en": "English", "hi": "Hindi",   "ta": "Tamil",
    "te": "Telugu",  "kn": "Kannada", "ml": "Malayalam",
    "fr": "French",  "de": "German",  "es": "Spanish",
    "ja": "Japanese","ko": "Korean",  "zh": "Chinese",
    "it": "Italian", "ru": "Russian", "pt": "Portuguese",
}

def parse_genres(val):
    """'Action, Comedy' or JSON list → 'Action, Comedy' max 50 chars."""
    if not val or pd.isna(val):
        return None
    val = str(val).strip()
    # already plain string like "Action, Comedy"
    if not val.startswith("["):
        return val[:50]
    # JSON list like [{"id":28,"name":"Action"},...]
    try:
        items = ast.literal_eval(val)
        return ", ".join(i["name"] for i in items[:3])[:50]
    except Exception:
        return val[:50]

def parse_language(code):
    if not code or pd.isna(code):
        return "English"
    return LANG_MAP.get(str(code).strip(), str(code).upper())[:50]

def main():
    print(f"Reading {CSV_FILE}...")
    df = pd.read_csv(CSV_FILE, low_memory=False)
    print(f"Total rows: {len(df)}")

    # Keep only released movies with a title
    df = df[df["status"] == "Released"] if "status" in df.columns else df
    df = df[df["title"].notna()]

    # Sort by popularity, take top N
    if "popularity" in df.columns:
        df = df.sort_values("popularity", ascending=False)
    if MAX_MOVIES:
        df = df.head(MAX_MOVIES)
        print(f"Importing top {MAX_MOVIES} movies by popularity")

    # ── Connect ──
    print("Connecting to MySQL...")
    conn = mysql.connector.connect(
        host=DB_HOST, user=DB_USER,
        password=DB_PASS, database=DB_NAME
    )
    cursor = conn.cursor()

    sql = """
        INSERT INTO movies
            (title, genre, language, duration, description, poster, trailer_url, cast)
        VALUES
            (%s,    %s,    %s,       %s,       %s,          %s,     %s,          %s)
    """

    inserted = 0
    skipped  = 0

    for _, row in df.iterrows():
        try:
            title    = str(row["title"]).strip()[:100]
            genre    = parse_genres(row.get("genres"))
            language = parse_language(row.get("original_language"))
            runtime  = row.get("runtime")
            duration = int(float(runtime)) if pd.notna(runtime) and float(runtime) > 0 else None
            overview = str(row.get("overview", "")).strip() or None
            ppath    = row.get("poster_path")
            poster   = f"{POSTER_BASE}{ppath}"[:255] if pd.notna(ppath) and str(ppath).startswith("/") else None
            cast     = None          # no cast in this dataset
            trailer  = None          # no trailers in this dataset

            cursor.execute(sql, (title, genre, language, duration, overview, poster, trailer, cast))
            inserted += 1

            if inserted % 50 == 0:
                conn.commit()
                print(f"  {inserted} movies inserted...")

        except Exception as e:
            skipped += 1
            print(f"  Skipped '{row.get('title','?')}': {e}")

    conn.commit()
    cursor.close()
    conn.close()

    print(f"\n✅ Done!")
    print(f"   Inserted : {inserted}")
    print(f"   Skipped  : {skipped}")
    print(f"\n   cast & trailer_url = NULL (not in this dataset)")
    print(f"   You can add trailers manually via YouTube embed URLs")

if __name__ == "__main__":
    main()
