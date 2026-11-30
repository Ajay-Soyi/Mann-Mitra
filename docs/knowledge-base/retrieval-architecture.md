# Retrieval Architecture

The knowledge retrieval backend uses a modular, lightweight approach designed to enrich Groq AI prompts without overloading context length or introducing heavy vector database infrastructure.

## How it Works
1. **Keyword / Category Matching**: Incoming user messages are scanned against tag dictionaries linked to knowledge entries across categories.
2. **Scoring & Selection**: Relevant entries are scored based on keyword frequency and intent matching, retrieving the top 1-2 most pertinent knowledge chunks.
3. **Prompt Injection**: Retrieved knowledge snippets are injected into the system prompt as reference guidance, alongside communication principles.
4. **Internal Citation**: The system logs which knowledge IDs influenced the response internally while keeping user-facing text conversational and natural.
