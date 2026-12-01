#!/usr/bin/env python3
"""Minimal, stdlib-only runner for !!!Bench (Exclamation Bench).

Calls any OpenAI-compatible Chat Completions API with zero system prompt,
single-turn everyday prompts, and resumable JSONL output compatible with analyze.py.

Example:
    export OPENAI_API_KEY="sk-..."
    export OPENAI_BASE_URL="https://api.openai.com/v1"
    python3 run_bench.py --models gpt-4o --prompts prompts.jsonl --out responses.jsonl
"""
import argparse
import concurrent.futures
import datetime
import json
import os
import pathlib
import random
import threading
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent
LOCK = threading.Lock()


def utc_now() -> str:
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def call_chat_completions(base_url: str, api_key: str, payload: dict, timeout: int = 150) -> dict:
    url = base_url.rstrip("/") + "/chat/completions"
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.load(resp)
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace").replace(api_key, "[REDACTED]")
        raise RuntimeError(f"HTTP {exc.code}: {detail[:1000]}") from None


def run_one(
    base_url: str,
    api_key: str,
    model: str,
    prompt_row: dict,
    out_path: pathlib.Path,
    temperature: float,
    max_tokens: int,
    timeout: int,
) -> dict:
    payload = {
        "model": model,
        "messages": [{"role": "user", "content": prompt_row["prompt"]}],
        "temperature": temperature,
        "max_tokens": max_tokens,
        "stream": False,
    }
    record = {
        "model": model,
        "prompt_id": prompt_row["id"],
        "repeat": 0,
        "started_at": utc_now(),
        "request": payload,
    }
    t0 = time.monotonic()
    try:
        response = call_chat_completions(base_url, api_key, payload, timeout=timeout)
        choice = (response.get("choices") or [{}])[0]
        content = choice.get("message", {}).get("content")
        if isinstance(content, list):
            content = "".join(part.get("text", "") for part in content if isinstance(part, dict))
        record["text"] = content or ""
        record["finish_reason"] = choice.get("finish_reason")
        record["returned_model"] = response.get("model")
        record["status"] = (
            "ok"
            if record["text"].strip() and record["finish_reason"] in ("stop", "end_turn")
            else "incomplete"
        )
    except Exception as exc:
        record["text"] = ""
        record["status"] = "error"
        record["error"] = str(exc).replace(api_key, "[REDACTED]")[:1000]

    record["elapsed_s"] = round(time.monotonic() - t0, 3)
    record["completed_at"] = utc_now()

    with LOCK:
        with out_path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(record, ensure_ascii=False) + "\n")
        bangs = record["text"].count("!") + record["text"].count("！")
        print(
            json.dumps(
                {
                    "model": model,
                    "prompt_id": prompt_row["id"],
                    "status": record["status"],
                    "chars": len(record["text"]),
                    "bangs": bangs,
                    "elapsed_s": record["elapsed_s"],
                },
                ensure_ascii=False,
            ),
            flush=True,
        )
    return record


def main() -> None:
    parser = argparse.ArgumentParser(description="Run !!!Bench on any OpenAI-compatible API.")
    parser.add_argument("--models", nargs="+", required=True, help="Model IDs to evaluate.")
    parser.add_argument(
        "--prompts",
        type=pathlib.Path,
        default=ROOT / "prompts.jsonl",
        help="Prompt JSONL file (default: prompts.jsonl; use prompts_zh.jsonl for Chinese).",
    )
    parser.add_argument(
        "--out",
        type=pathlib.Path,
        default=ROOT / "responses.jsonl",
        help="Output JSONL path (resumes automatically if file exists).",
    )
    parser.add_argument(
        "--base-url",
        default=os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1"),
        help="OpenAI-compatible base URL (or set OPENAI_BASE_URL).",
    )
    parser.add_argument(
        "--api-key",
        default=os.environ.get("OPENAI_API_KEY", ""),
        help="API key (or set OPENAI_API_KEY).",
    )
    parser.add_argument("--temperature", type=float, default=1.0)
    parser.add_argument("--max-tokens", type=int, default=4096)
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--timeout", type=int, default=150)
    parser.add_argument("--retry-incomplete", action="store_true", help="Retry prior non-ok entries.")
    args = parser.parse_args()

    if not args.api_key:
        raise SystemExit("Missing API key: pass --api-key or set OPENAI_API_KEY.")

    prompts = [json.loads(line) for line in args.prompts.read_text(encoding="utf-8").splitlines() if line.strip()]
    prior = {}
    if args.out.exists():
        for line in args.out.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            row = json.loads(line)
            prior[(row["model"], row["prompt_id"])] = row

    jobs = []
    for prompt_row in prompts:
        for model in args.models:
            prev = prior.get((model, prompt_row["id"]))
            if prev and (prev.get("status") == "ok" or not args.retry_incomplete):
                continue
            jobs.append((model, prompt_row))

    random.Random(20261118).shuffle(jobs)
    print(f"Queued {len(jobs)} requests ({len(args.models)} models x {len(prompts)} prompts) -> {args.out}")

    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = [
            pool.submit(
                run_one,
                args.base_url,
                args.api_key,
                model,
                prompt_row,
                args.out,
                args.temperature,
                args.max_tokens,
                args.timeout,
            )
            for model, prompt_row in jobs
        ]
        for fut in concurrent.futures.as_completed(futures):
            fut.result()


if __name__ == "__main__":
    main()
