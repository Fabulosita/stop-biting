# Nail Streak (React + Vite + Firebase)

Day counter, per-finger bite log, daily hand photos with a before/after slider. Works offline via localStorage; sign in with Google to back up to Firestore.

## Run locally
```
npm install
npm run dev
```

## Firebase
1. Create a project at console.firebase.google.com.
2. Build > Firestore Database > Create database.
3. Build > Authentication > Sign-in method > enable Google.
4. Project settings > Your apps > add a Web app and copy its config into `src/firebase.js`.
5. Firestore > Rules: paste `firestore.rules` and publish.
6. Authentication > Settings > Authorized domains: add `YOUR_USERNAME.github.io` (and `localhost`).

## GitHub Pages
1. Create an empty repo on github.com, then:
```
git init && git add . && git commit -m "Nail Streak"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nail-streak.git
git push -u origin main
```
2. Repo Settings > Pages > Source: **GitHub Actions**. The included workflow builds and deploys on every push to `main`.
3. Your app will be at `https://YOUR_USERNAME.github.io/nail-streak/`.
