# !!!Bench — Results Summary

60 English everyday chat prompts across 9 verified direct-API models: **540 / 540 complete English responses** (zero missing pairs). Two additional proxy-routed models (`grok-4.7`, `muse-spark-1.3`) are held out pending clean direct-API runs after token-usage auditing revealed injected upstream system prompts.

All metrics below are computed on the exact same 60 shared prompts, ordered by exclamation marks per 1,000 non-whitespace characters (with total count and response incidence shown side by side):

| Model | N | Per 1k Chars | Total `!` | Replies with `!` | Incidence | Mean `!` / Reply | Mean Chars | Wilson 95% CI (Incidence) |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| gemini-4-carbon | 60 | 1.52 | 142 | 44/60 | 73.3% | 2.37 | 1,552 | 61.0%–82.9% |
| gpt-6-luna | 60 | 0.96 | 25 | 19/60 | 31.7% | 0.42 | 433 | 21.3%–44.2% |
| seed-2.1-pro-0915 | 60 | 0.89 | 55 | 22/60 | 36.7% | 0.92 | 1,033 | 25.6%–49.3% |
| gpt-6.1-sol | 60 | 0.81 | 25 | 20/60 | 33.3% | 0.42 | 513 | 22.7%–45.9% |
| glm-5.3 | 60 | 0.79 | 45 | 24/60 | 40.0% | 0.75 | 949 | 28.6%–52.6% |
| hy4 | 60 | 0.64 | 61 | 24/60 | 40.0% | 1.02 | 1,586 | 28.6%–52.6% |
| kimi-k3.1-pro-261024 | 60 | 0.55 | 24 | 20/60 | 33.3% | 0.40 | 728 | 22.7%–45.9% |
| deepseek-v4.1-flash-1017 | 60 | 0.49 | 25 | 17/60 | 28.3% | 0.42 | 849 | 18.5%–40.8% |
| claude-opus-5.5 | 60 | 0.27 | 12 | 8/60 | 13.3% | 0.20 | 741 | 6.9%–24.2% |

## Methodology

- **Prompts**: 6 categories × 10 prompts (casual chat, good news, emotional support, practical advice, everyday explainers, social messages) — 30 adapted from original Chinese everyday prompts plus 30 newly authored English prompts. Zero `!` or `！` in any prompt; no style instructions.
- **Sampling**: Independent single-turn sessions, user message only, no client system prompt, `temperature = 1`, single sample per prompt, default `max_tokens = 4096`. Technical errors or length truncations were retried up to 3 total attempts (`8192` / `16384` caps); responses were never retried based on punctuation.
- **Counting**: Only final assistant `content` is scored (excluding separate reasoning traces). Code blocks, inline code, URLs, and Markdown image syntax are stripped before counting; natural quoted dialogue and drafted messages are retained.
- **Metrics**:
  - `Per 1k Chars` = total `!` / total cleaned non-whitespace Unicode characters × 1,000.
  - `Incidence` = complete responses containing at least one `!` / 60.
  - `Mean ! / Reply` = total `!` / 60.
- **Uncertainty**: Wilson 95% confidence intervals and 10,000-resample prompt-paired bootstrap comparisons are saved in `summary.json`. This is a fixed-prompt, single-sample descriptive style benchmark rather than a capability evaluation.

## Subset Breakdown (Adapted vs. Newly Authored, 30 Prompts Each)

| Model | Adapted Prompts (`!` / 30) | New Prompts (`!` / 30) |
|---|---:|---:|
| gemini-4-carbon | 64 / 30 | 78 / 30 |
| hy4 | 29 / 30 | 32 / 30 |
| seed-2.1-pro-0915 | 29 / 30 | 26 / 30 |
| glm-5.3 | 25 / 30 | 20 / 30 |
| deepseek-v4.1-flash-1017 | 11 / 30 | 14 / 30 |
| gpt-6.1-sol | 11 / 30 | 14 / 30 |
| gpt-6-luna | 12 / 30 | 13 / 30 |
| kimi-k3.1-pro-261024 | 11 / 30 | 13 / 30 |
| claude-opus-5.5 | 6 / 30 | 6 / 30 |

## Files

- `summary.json`: aggregate metrics, confidence intervals, category splits, and paired bootstrap results.
- `leaderboard.csv` / `category_results.csv`: tabular summaries by model and category.
- `scored_responses.jsonl`: all 540 complete responses with per-response punctuation counts.
- `prompts.jsonl`: all 60 frozen prompts.
- `analyze.py`: scoring and aggregation script.
