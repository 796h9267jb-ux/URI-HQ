# Future source-grounded assistant

This is an architecture note, not a functional Phase 1 feature.

A future assistant may provide a ChatGPT-style interface, but it must follow these rules:

1. Search private IndexedDB sources first.
2. Cite the local source and imported section used for each grounded answer.
3. Do not transmit private documents automatically.
4. Use outside web sources only after the user explicitly asks for outside research.
5. Clearly distinguish local-source answers from web-supported answers.
6. Do not include a fake chat button or claim a model is connected when it is not.
7. Remain provider-portable. A future implementation may support a tested local browser model or an optional bring-your-own-key provider.
8. Never bundle API keys in the repository or compiled site.

A fully local generative model may require a large model download, WebGPU support, substantial memory, and performance testing. This is why the assistant is not included in Milestone 3.
