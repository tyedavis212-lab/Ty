<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1PBSYFwSdHd990Stvg6iu-yQQy2vWZoCm

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in `.env.local` to your Gemini API key (see [.env.example](.env.example))
3. Run the app:
   `npm run dev`

## API key handling

The Gemini key is used only on the server: the browser calls `POST /api/generate`,
which is served by the Vite dev server locally and by the serverless function in
[api/generate.ts](api/generate.ts) when deployed. The key is never injected into
the client bundle, so any deployment must run that function with
`GEMINI_API_KEY` set in its server-side environment; a plain static host of
`dist/` will not have a working sandbox.
