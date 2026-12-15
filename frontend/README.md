<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/0145fafe-b533-43e0-be02-6dbcf8064c33

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


## Android APK

The repository builds a debug Android APK with the GitHub Actions workflow named **Build GrowthPilot Android APK**. Pushes to `codex/complete-growthpilot` trigger the build automatically. Android SDK platform tools are installed by the workflow before Capacitor sync. The APK is uploaded as the `GrowthPilot-AI-Android-APK` workflow artifact.

Android SDK setup is automated by the workflow before the APK build.
