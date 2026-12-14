from typing import Dict, List, Optional


def select_best_run(runs: List[Dict], metric_key: str = "primary_metric_value", higher_is_better: bool = True) -> Optional[Dict]:
    if not runs:
        return None
    return max(runs, key=lambda r: r.get(metric_key, 0.0)) if higher_is_better else min(runs, key=lambda r: r.get(metric_key, 0.0))
