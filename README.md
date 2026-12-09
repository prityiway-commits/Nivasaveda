# VedaSutra prototype (v111.1, 5 Dec 2026)

- `index.html`: the whole site. HTML, CSS and JavaScript are all in this one file: the chart maths, Vastu rules, book checks, report and PDF export.
- `places/`: the place-name search data (India Post offices, GeoNames towns, world cities). `index.html` loads one file per first letter.

## Run it locally
The place search loads files, so open the page through a small web server, not by double-clicking:

    cd grahavaas-code
    python3 -m http.server 8000
    # then open http://localhost:8000

## Libraries loaded from CDNs
- astronomy-engine 2.1.19 (planet positions)
- jsPDF 2.5.1 and html2canvas 1.4.1 (Download PDF)

## Only works inside claude.ai
- Hindi spelling by AI (`claude.use("sample")`). Outside claude.ai the built-in rule-based transliteration is used.
- The save prompt for the PDF (`claude.use("downloads")`). Outside claude.ai the PDF downloads directly.

## Simulated
Login, Google sign-in and payment are simulated. A real site needs a backend: auth, database, Razorpay/Stripe and a server-side ephemeris.

## Gemini floor-plan reading
Step 3 has a Gemini AI Settings bar. Each visitor pastes their own Google AI Studio key; it is stored only in their browser (`localStorage` key `nivasaveda_gemini_key`) and sent only to `generativelanguage.googleapis.com` (model `gemini-2.5-flash`, JSON schema output). No key is stored in this repository. "Load Demo Floor Plan" works without a key.
