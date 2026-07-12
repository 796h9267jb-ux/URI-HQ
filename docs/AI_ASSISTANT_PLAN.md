# Optional source-grounded assistant plan

This is a future design note, not a functional Phase 1 integration.

## Required behavior

1. Search private IndexedDB sources first.
2. Cite the local source records used in every answer.
3. Clearly distinguish exact source wording from summaries.
4. Use outside web sources only after the user explicitly requests outside research.
5. Never transmit private documents without a separate, explicit opt-in.
6. Never present a deterministic search result as an AI-generated answer.

## Free implementation paths

- Local source explorer: deterministic retrieval and excerpts; no model and no API cost.
- Optional in-browser model: possible later, but requires a large model download, compatible hardware, and careful testing.
- Optional bring-your-own-key provider: portable, but may incur provider charges and is not part of the no-paid-service baseline.

## Milestone 3 decision

The complete COM 100 workspace remains the priority. No fake chat route or nonfunctional assistant button is included. The data and source model remain compatible with adding a grounded assistant after the locked Phase 1 milestones are complete.
