import numpy as np
import pandas as pd


def clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    cleaned = df.copy()
    cleaned = cleaned.drop_duplicates().reset_index(drop=True)
    for col in cleaned.columns:
        if pd.api.types.is_numeric_dtype(cleaned[col]):
            median_val = cleaned[col].median()
            cleaned[col] = cleaned[col].fillna(0.0 if np.isnan(median_val) else median_val)
        else:
            mode_series = cleaned[col].mode()
            fill_val = mode_series.iloc[0] if not mode_series.empty else "unknown"
            cleaned[col] = cleaned[col].fillna(fill_val)
    return cleaned
