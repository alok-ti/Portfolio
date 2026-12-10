"""Run every service core self-test — no third-party dependencies.

Usage:  python3 backend/tests/run_all.py
"""

from __future__ import annotations

import importlib.util
import pathlib
import sys
import traceback

ROOT = pathlib.Path(__file__).resolve().parent.parent
SERVICES = ["docmind", "modelforge", "visionqc", "fincast"]


def load_core(service: str):
    path = ROOT / service / "core.py"
    spec = importlib.util.spec_from_file_location(f"{service}_core", path)
    if spec is None or spec.loader is None:
        raise ImportError(f"cannot load {path}")
    module = importlib.util.module_from_spec(spec)
    # dataclasses resolve annotations via sys.modules — register first.
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def main() -> int:
    failures = 0
    for service in SERVICES:
        try:
            core = load_core(service)
            core.self_test()
        except Exception:  # noqa: BLE001 — report every failure
            failures += 1
            print(f"{service}.core FAILED")
            traceback.print_exc()
    if failures:
        print(f"\n{failures} service core(s) failed")
        return 1
    print("\nALL 4 SERVICE CORES PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
