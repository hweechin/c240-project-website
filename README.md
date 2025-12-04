# PeerSupportBot

PeerSupportBot is a small zero-backend static site that demonstrates a calming peer-support chatbot UI. It's intended as a supportive companion that encourages students to share feelings and points them to resources — not a replacement for professional help.

Getting started

1. Open this folder in VS Code.
2. (Recommended) Install the Live Server extension and start it, or open `index.html` in your browser.

Files created

- `index.html` — HTML scaffold and chat UI
- `css/styles.css` — calming palette and styles
- `js/app.js` — simple client-side chatbot logic (no backend)
- `.vscode/settings.json` — Live Server port and root
- `.gitignore` — ignores `node_modules` and `.DS_Store`

Design notes

- Color palette: warm calming teal (`#6AA7A1`), soft peach (`#F5C6AA`), gentle lavender (`#CDB4DB`), neutral/card background (`#FFFFFF`) and warm background (`#FFFAF6`).
- JavaScript features: simple chatbot UI, input validation, autosave of conversation to `localStorage`, safe HTML escaping to avoid injection, typing delays to feel human, and small debouncing for send.
- UX principles: Compassion-first language, clear CTA, keyboard accessibility (Enter to send, Shift+Enter newline), readable fonts, sufficient color contrast, reduced-motion respect.

Notes

This project intentionally avoids backend or AI integration to remain safe and private. To extend it, consider integrating a vetted chat API with clear safety and privacy settings, or add links to campus counseling pages.
