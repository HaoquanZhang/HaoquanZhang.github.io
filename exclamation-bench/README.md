# !!!Bench — Which Model Loves Saying “!” the Most?

A lightweight benchmark measuring exclamation mark and punctuation habits across 9 language models on 60 everyday chat prompts.

Live interactive report: https://haoquanzhang.github.io/exclamation-bench/

## Prompt Sets

- **`prompts.jsonl`** (main study): 60 English everyday chat prompts across six categories (10 each): casual chat, good news, emotional support, practical advice, everyday explainers, and social messages.
- **`prompts_zh.jsonl`**: 30 Chinese everyday chat prompts across the same six categories (5 each).
- Every prompt contains **zero** `!` or `！` and gives no instruction about tone or punctuation.

## Quick Start (Test Your Own Models)

No third-party dependencies required (Python 3.9+ stdlib only):

```bash
export OPENAI_API_KEY="your-api-key"
export OPENAI_BASE_URL="https://api.openai.com/v1"   # or any OpenAI-compatible endpoint

# Run on the 60 English everyday prompts (or pass --prompts prompts_zh.jsonl)
python3 run_bench.py --models gpt-4o claude-sonnet-4-5 --prompts prompts.jsonl --out responses.jsonl
```

Then score punctuation frequencies with `analyze.py` (strips fenced code blocks, inline code, URLs, and Markdown image syntax; counts only final assistant text).

## Protocol & Scoring

- Independent single-turn sessions, user message only, no system prompt, `temperature = 1`, `max_tokens = 4096`.
- Primary metric: exclamation marks per 1,000 cleaned non-whitespace Unicode characters.
- Total exclamation count, response-level incidence (`% of replies`), and six other punctuation marks (`—`, `:`, `?`, `;`, `,`, `.`) are also tracked.

## Files

- `prompts.jsonl` / `prompts_zh.jsonl`: frozen English (60) and Chinese (30) everyday chat prompts.
- `run_bench.py`: resumable, stdlib-only runner for any OpenAI-compatible API.
- `analyze.py`: transparent text-cleaning and punctuation-scoring script.
- `scored_responses.jsonl`: all 540 complete replies from the 9-model English study with per-response counts.
- `leaderboard.csv` / `category_results.csv` / `summary.json`: aggregate metrics, category splits, and bootstrap intervals.
- `RESULTS.md`: full summary table and notes.
- `index.html`, `styles.css`, `app.js`: interactive web page.
