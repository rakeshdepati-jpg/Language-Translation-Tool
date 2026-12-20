# LinguaFlow — Language Translation Tool

A modern, responsive **Language Translation Tool** built with **React.js**, **Vite**, and **CSS**. It connects directly to live, free translation APIs with zero hardcoded or dummy translations and supports **32+ languages**, including **English, Telugu, Hindi, Tamil, Kannada**, and major global languages.

---

## Features

- **Real-Time Live Translation API**
  - **Smart Auto Mode (default):** Uses Google Translate's CORS-friendly public endpoint (`clients5.google.com/translate_a/t`, with `translate.googleapis.com` backup) for fast, accurate translations and true auto-language detection, with automatic fallback to **MyMemory Translation API** (`api.mymemory.translated.net`) if needed.
  - **Switchable API Engine:** Choose between `Smart Auto`, `Google Translate`, or `MyMemory API` right from the header.
  - **No API Key Required:** Completely free to run out of the box.
  - **Long Text Support:** Automatically splits long passages into safe chunks for MyMemory's per-request byte limit.
  - **Timeout & Abort Handling:** Cancels stale in-flight requests and shows clear, actionable error messages with a **Retry** button.

- **Clean, Modern Dashboard UI**
  - Source and target language dropdowns organized by Default, Indian Languages, and Global Languages (showing native scripts like తెలుగు, हिन्दी, தமிழ், ಕನ್ನಡ).
  - Quick Target chips (`Telugu`, `Hindi`, `Tamil`, `Kannada`, `Spanish`, `French`, `Japanese`).
  - Dual input/output cards with character & word counters (`5,000` char max), loading shimmer skeletons, and live API provider indicator.
  - Smooth animated **Swap Languages** button (also swaps text smartly and supports detected languages).
  - **Copy** button with visual checkmark feedback and clipboard fallback.
  - **Clear** button to reset both text areas.
  - **Text-to-Speech (Listen)** button powered by the browser's Web Speech API.
  - **Light & Dark Mode** toggle (saved in `localStorage`).
  - **Recent Translations History** panel (load back into editor, copy, delete, or clear all).
  - **Sample Phrases** for one-click testing.
  - Keyboard shortcut: `Ctrl + Enter` (or `Cmd + Enter` on macOS) to translate quickly.
  - Fully responsive layout for desktop, tablet, and mobile devices.

---

## Project Structure

```text
Language-Translation-Tool/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── constants/
    │   └── languages.js          # 32+ languages, RTL config, sample phrases
    ├── services/
    │   └── translationApi.js     # Real HTTP translation API service + fallback
    └── components/
        ├── Header.jsx            # Brand bar, API engine picker, history & theme toggles
        ├── LanguageSelector.jsx  # Grouped language dropdown with native scripts
        ├── SwapButton.jsx        # Animated swap languages & text button
        ├── TextPanel.jsx         # Reusable input/output card with Copy, Clear & Listen
        ├── StatusBanner.jsx      # Error/info alerts with Retry & Dismiss
        ├── SamplePhrases.jsx     # One-click sample phrase chips
        ├── HistoryPanel.jsx      # Saved recent translations dashboard list
        └── Toast.jsx             # Subtle action feedback toast
```

---

## How to Run in VS Code

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Visual Studio Code](https://code.visualstudio.com/)

### Step-by-Step Setup

1. **Open the project folder in VS Code**
   - Launch VS Code → click **File → Open Folder...** → select `Language-Translation-Tool`.

2. **Open the integrated terminal in VS Code**
   - Press ``Ctrl + ` `` (backtick) or go to **Terminal → New Terminal**.

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open in your browser**
   - Vite will start at `http://localhost:5173` (and open automatically if configured).

6. **Build for production (optional)**
   ```bash
   npm run build
   npm run preview
   ```

---

## Troubleshooting

- **Network / translation error:** Make sure your device is connected to the internet and no firewall/browser extension is blocking `clients5.google.com`, `translate.googleapis.com`, or `api.mymemory.translated.net`. Try switching the **API Engine** dropdown in the top header between `Smart Auto`, `Google Translate`, and `MyMemory API`.
- **Rate limit reached:** Public free endpoints have soft rate limits. Switching the API engine or waiting a few seconds resolves temporary limits.
- **Audio (Listen) not playing:** Text-to-Speech relies on voices installed in your operating system/browser; some Indic language voices may require OS language packs.
