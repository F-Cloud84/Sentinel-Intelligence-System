"""
discrepancy_demo.py

A small, self-contained example of flagging stock-count discrepancies.
It uses invented sample data only and does not read any real records.

Run with:  python examples/discrepancy_demo.py   (requires pandas)
"""

import pandas as pd

# Invented sample data: item counts expected vs counted at each location.
SAMPLE = pd.DataFrame(
    [
        ("2026-01-05", "Site A", "ITEM-001", 12, 12),
        ("2026-01-05", "Site A", "ITEM-002", 8, 6),
        ("2026-01-05", "Site B", "ITEM-001", 10, 11),
        ("2026-01-06", "Site B", "ITEM-003", 5, 5),
        ("2026-01-06", "Site C", "ITEM-002", 9, 7),
    ],
    columns=["date", "location", "item_id", "expected_qty", "actual_qty"],
)


def flag_discrepancies(df: pd.DataFrame) -> pd.DataFrame:
    """Add a discrepancy value and a status: OK, MISSING or EXTRA."""
    out = df.copy()
    out["discrepancy"] = out["actual_qty"] - out["expected_qty"]
    out["status"] = out["discrepancy"].apply(
        lambda d: "OK" if d == 0 else ("MISSING" if d < 0 else "EXTRA")
    )
    return out


def summary(df: pd.DataFrame) -> dict:
    """Count rows for each status."""
    return df.groupby("status").size().to_dict()


def main() -> None:
    flagged = flag_discrepancies(SAMPLE)
    print("\nStock discrepancies (sample data):\n")
    print(flagged[["date", "location", "item_id", "expected_qty", "actual_qty", "status"]])
    print("\nSummary:\n", summary(flagged))


if __name__ == "__main__":
    main()
