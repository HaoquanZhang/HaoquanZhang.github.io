# !!!Bench — Punctuation Habits Across 9 Language Models

This dataset observes exclamation mark and punctuation habits across 9 direct-API language model services given 60 identical, unprompted English everyday chat prompts.

## Prompt Set

- 60 English chat prompts across six everyday categories (10 each): casual chat, good news, emotional support, practical advice, everyday explainers, and social messages.
- 30 prompts are English adaptations of original Chinese everyday prompts; 30 are newly authored English prompts.
- Every input prompt contains zero `!` or `！` and gives no instruction about punctuation style.
- This is a descriptive punctuation study, not an official MT-Bench capability score.

## Protocol & Scoring

- 9 direct-API model services evaluated in independent single-turn sessions, user message only, no client system prompt, `temperature = 1`, default `max_tokens = 4096`, single sample per prompt.
- Technical failures or truncated outputs are retried up to 3 total attempts with higher output caps (`8192` / `16384`); responses are never retried based on punctuation count.
- Two additional proxy-routed models (`grok-4.7`, `muse-spark-1.3`) were held out after token-usage auditing revealed injected upstream system prompts, pending clean direct-API runs.
- `analyze.py` counts only final assistant `content` (excluding separate reasoning traces). Fenced code blocks, inline code, URLs, and Markdown image syntax are stripped before scoring; natural quoted dialogue and drafted messages are kept.
- Primary density metric: exclamation marks per 1,000 cleaned non-whitespace Unicode characters. Total count and response-level incidence (`% of replies`) with Wilson 95% confidence intervals and 10,000-resample prompt-paired bootstrap are also reported.

## Files

- `index.html`, `styles.css`, `app.js`: interactive report.
- `summary.json`: aggregate metrics, confidence intervals, category splits, and paired bootstrap comparisons.
- `leaderboard.csv` / `category_results.csv`: tabular summaries by model and category.
- `prompts.jsonl`: all 60 frozen prompts with category metadata.
- `scored_responses.jsonl`: all 540 complete responses with per-response punctuation counts.
- `analyze.py`: transparent text-cleaning and punctuation-counting script.
- `RESULTS.md`: full summary table and methodology notes.
