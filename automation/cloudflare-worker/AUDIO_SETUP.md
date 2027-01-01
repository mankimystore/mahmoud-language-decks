# Manki demo audio setup

The Worker supports a cache-first audio route for the 162 approved text fields in the nine-language simulator.

## Server-side secrets

Add these two GitHub Actions repository secrets in Settings → Secrets and variables → Actions:

1. `ELEVENLABS_API_KEY` — the API key from ElevenLabs. It is stored only as a Cloudflare Worker secret and is never embedded in website JavaScript.
2. `TTS_VOICE_IDS_JSON` — JSON mapping each language code to the voice ID selected in your ElevenLabs account. Required keys: `en`, `ar`, `de`, `fr`, `it`, `zh`, `ja`, `he`, `es`, `tr`.

Required JSON shape (replace each placeholder with a real voice ID):

```json
{
  "en": "YOUR_ENGLISH_VOICE_ID",
  "ar": "YOUR_ARABIC_VOICE_ID",
  "de": "YOUR_GERMAN_VOICE_ID",
  "fr": "YOUR_FRENCH_VOICE_ID",
  "it": "YOUR_ITALIAN_VOICE_ID",
  "zh": "YOUR_CHINESE_VOICE_ID",
  "ja": "YOUR_JAPANESE_VOICE_ID",
  "he": "YOUR_HEBREW_VOICE_ID",
  "es": "YOUR_SPANISH_VOICE_ID",
  "tr": "YOUR_TURKISH_VOICE_ID"
}
```

Then rerun **Deploy Cloudflare Worker** from the repository Actions tab. The workflow ensures that the `manki-audio-cache` R2 bucket exists, binds it to the Worker, syncs any configured TTS secrets, and deploys the endpoint.

The existing Cloudflare API token must allow Worker deployment and R2 bucket list/create operations. Cloudflare's required bucket-creation permission is **Workers R2 Storage Write**.

## Behavior

- The browser sends only a fixed audio ID, such as `de-0-word`; it cannot submit arbitrary text for paid synthesis.
- The Worker resolves that ID against `src/audio-catalog.js`.
- It checks R2 first. A cache hit returns the stored MP3 without calling ElevenLabs.
- A cache miss calls Eleven v4 through the Text to Dialogue API, saves the MP3 to R2, and serves it.
- A D1 lock prevents concurrent requests for the same missing clip from generating duplicate provider calls.
- The front and back of a card share the same word-audio ID.
- Target-language text uses its target-language voice; translations use Arabic; meanings use English.

Endpoints: `GET /audio/status` and `GET /audio?id=<audio-id>`.
