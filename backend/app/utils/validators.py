import re
from fastapi import HTTPException, status


def validate_safe_filename(filename: str) -> str:
    clean = re.sub(r"[^A-Za-z0-9._-]", "_", filename or "dataset.csv")
    if not clean.lower().endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV dataset files (.csv) are supported.",
        )
    return clean
