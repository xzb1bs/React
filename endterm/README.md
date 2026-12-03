# Anime & Manga Library

Anime & Manga Library is a React anime and manga library that turns a static watchlist into a personal, pace-aware journey. Discover a story, create a weekly viewing/reading plan, log sessions, and see an estimated finish date recalculate from your remaining episodes or chapters and your chosen schedule.

The interface is English-first, with Russian and Kazakh available and a persisted light/dark theme. Its warm typography, manga-page wallpaper, and anime-collage home image bring back the style of the earlier assignments; the custom app icon has been removed.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

### Guest mode and Firebase

The project is usable immediately without backend credentials. Choose **Continue as a local guest** to create and manage journeys stored only in that browser's local storage.

To enable account creation and private cross-device synchronization:

1. Create a Firebase project and register a Web app.
2. Enable Email/Password and Google in Firebase Authentication.
3. Create a Cloud Firestore database.
4. Copy `.env.example` to `.env.local` and fill in the Firebase Web app values.
5. Apply the included `firestore.rules` in Firebase Console.

Authenticated journeys live under `users/{uid}/plans/{planId}`. Session records are stored in that plan's `sessions` subcollection. The Firestore rules restrict reads and writes to the authenticated owner. Guest data is separate and never uploaded.

Signed-in users can save their profile details to `users/{uid}`. Guest profile details remain in that browser's local storage. Google sign-in uses Firebase Authentication's Google provider; enable the provider and add the deployed domain to Firebase Authentication's authorized domains.

## Features

- **100 curated starter records** across anime and manga, with title creation, editing, and deletion persisted in local storage.
- **Search, seven filter controls, sorting, pagination, and URL state**: format, status, genre, minimum score, year range, and text search.
- **Title pages** with live Kitsu poster/cover artwork, synopsis, metadata, a YouTube trailer search link for anime, and a MyAnimeList manga search link for manga.
- **Personal viewing/reading journeys**: create, adjust pace, log progress, and remove. Forecast dates change when pace or progress changes.
- **Four dashboard statistics** and breakdowns by status and leading genre.
- **Google and Email/Password authentication**, plus local guest mode and an editable user profile.
- **English, Russian, and Kazakh UI**, English by default; persisted dark and light themes.
- **Responsive layout** with the earlier assignments' manga wallpaper, anime-collage home art, and the supplied cloud artwork. Locally styled poster artwork is shown if the Kitsu service or image is unavailable.
- **Offline-ready PWA** with an offline fallback. Local catalog and guest journeys remain available on the device.

The starter catalog is an asynchronous local fake API, so search and filtering continue to work offline. Poster and cover image URLs are looked up on demand through the public Kitsu API; as with other external images, artwork availability depends on the network and Kitsu. Trailer and manga buttons open external search pages; the project does not host or redistribute media.

## Quality checks

```bash
npm run lint
npm run build
```

## Deploy yourself

To deploy to Firebase Hosting, build from this folder with `npm run build`, then run `firebase deploy --only hosting`. The included `firebase.json` publishes Vite's `dist` directory and routes client-side pages to `index.html`. For GitHub Actions builds, provide the Firebase `VITE_FIREBASE_*` values to the workflow because `.env.local` is not committed. The Firebase project must allow the deployed domain in Authentication settings and have the included Firestore rules published. Vercel is also supported using the included `vercel.json` and the same environment variables.

## Project idea and original brief

**Idea:** an anime/manga story atlas that helps people finish the stories they care about by estimating a kind weekly pace, tracking each watch/read session, and updating the expected completion date.

**Original project request:**

> давай ты создашь папку под названием "endterm" и там напишешь полный реакт код со всеми требованиями  
> так добавь мои идеи:  
> найди нормальный фон под аниме,  
> найди подходящую иконку для приложения  
> так же пришла такая идея в детали тайтла добавь трейлер если это аниме, а если это манга добавь красивую ссылку на мангу если это манга  
> так же добавь темный и светлый режим  
> добавь 3 языка(русский, казахский и английский, но английский должен быть в приоретете)  
> самое главное не пуш приложение, я сам запушу

The project also retains the previously reviewed assignment criteria: a catalog of at least 100 items; searchable/filterable/sortable/paginated results synchronized with URL query parameters; CRUD for a related user-owned entity; a meaningful progress-planning workflow; authentication/private data rules; responsive layouts; dashboard metrics and breakdowns; and PWA/offline support.
