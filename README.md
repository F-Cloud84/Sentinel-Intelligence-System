# NHS-Tracking-System
"""
tracking_logic_demo.py

A simple, human-readable demo script to show the flagging logic used in the NHS instrument tracking system.
This is intentionally simple and written in a straightforward, human style.
"""

import pandas as pd
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "nhs-tracking-system" / "sample_data" / "sample_instrument_log.csv"

def load_data(path=DATA):
    return pd.read_csv(path)

def flag_discrepancies(df):
    # Basic rule: if actual_qty != expected_qty flag as discrepancy
    df['discrepancy'] = df.apply(lambda r: r['actual_qty'] - r['expected_qty'], axis=1)
    df['status'] = df['discrepancy'].apply(lambda d: 'OK' if d==0 else ('MISSING' if d<0 else 'EXTRA'))
    return df

def summary(df):
    s = df.groupby('status').size().to_dict()
    return s

def main():
    df = load_data()
    df2 = flag_discrepancies(df)
    print("\nInstrument discrepancies (sample):\n")
    print(df2[['date','theatre','instrument_id','expected_qty','actual_qty','status']])
    print("\nSummary:\n", summary(df2))

if __name__ == '__main__':
    main()


