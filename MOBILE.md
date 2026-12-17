# Getting PokePals onto your son's phone

## First: why the phone couldn't open the preview

The preview link only works inside the development sandbox. From a normal phone
browser it returns **403**, so a QR code or a typed link can never work — the problem
is not the phone, the browser or the QR code.

PokePals is a **web app with a database behind it**. That means it needs one
permanent public address before any phone can reach it. Once it has one:

- the phone browser opens it, and
- it installs to the home screen like an app, and
- the same address can also be wrapped into a **single APK file** if you want one.

So the order is: **1) publish it → 2) open on the phone → 3) optional APK.**

---

## Step 1 — Publish it permanently (~10 minutes, free)

You need a hosted database and a host. Both have free tiers and neither asks for a card.

### 1a. Database (Neon)

1. Sign up at <https://neon.tech> and create a project (any region near you).
2. Copy the **connection string**, which looks like
   `postgresql://user:password@host/dbname?sslmode=require`.

You do **not** need to create tables or run any migration command: PokePals builds
its own tables and demo content the first time it is opened.

### 1b. Host (Vercel)

3. Put this project in a GitHub repository (create a repo, then upload/push the folder).
4. Go to <https://vercel.com> → **Add New… → Project** → import that repository.
5. Before deploying, open **Environment Variables** and add:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | the connection string from step 1a |
   | `SESSION_SECRET` | any long random text (40+ characters) |

   Vercel detects Next.js automatically — leave all build settings untouched.
6. Click **Deploy**. After a minute you get a permanent address such as
   `https://pokepals.vercel.app`.

### 1c. Check it

7. Open that address on a computer. The demo trainer (`ash@pokepals.club` /
   `pikachu123`) and all its cards, drafts, teams and battle history appear automatically.

---

## Step 2 — Open it on the phone (~1 minute)

8. On the phone, open the Vercel address in **Safari** (iPhone) or **Chrome** (Android).
   Tapping **Open on my phone** inside the app shows a QR code for the current address
   if you'd rather scan than type.
9. Sign out and choose **I'm new here** to give your son his own trainer (six starter
   cards included), or use the demo trainer to look around first.

### Make it a home-screen app

- **iPhone / iPad (Safari):** Share → **Add to Home Screen** → **Add**.
- **Android (Chrome):** tap **Install app** in the app, or **⋮** menu → **Install app**.

It then launches full screen with its own icon, no browser bar. This is what most
kids' sites do and it needs no app store, no developer fee and no review wait.

---

## Step 3 — Optional: a single APK file

An APK cannot contain this app on its own: the cards, battles and accounts live on
the server. An APK is a **shell (WebView / Trusted Web Activity) that loads your
published address**. So do Step 1 first, then pick one of these.

### Option A — PWABuilder (free, gives you a signed APK in a few clicks)

1. Go to <https://www.pwabuilder.com> and enter your Vercel address.
2. It reads the manifest, icons and service worker that are already in this project.
3. Choose **Android → Generate Package**. It produces a signed `.apk` (and `.aab`),
   plus an **asset links** snippet containing a SHA-256 fingerprint.
4. Copy that fingerprint into two more Vercel environment variables and redeploy:

   | Name | Value |
   | --- | --- |
   | `ANDROID_PACKAGE_NAME` | the package name PWABuilder used, e.g. `app.pokepals.clubhouse` |
   | `ANDROID_SHA256_FINGERPRINT` | the fingerprint, e.g. `AB:CD:EF:…` (comma-separate several if needed) |

   This project already serves `/.well-known/assetlinks.json` from those two values,
   so the APK opens without any browser bars.
5. Download the APK to the phone and open it. Android asks permission to install apps
   from this source — allow it once (Settings → Apps → Special access).

### Option B — Capacitor (if you have Android Studio on a computer)

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init PokePals app.pokepals.clubhouse --web-dir=public
npx cap add android
# edit capacitor.config.ts so the server section points at your Vercel address:
#   server: { url: "https://your-app.vercel.app", cleartext: false }
npx cap open android           # then Build → Build APK(s) in Android Studio
```

Option A is far quicker for a family app, and it rebuilds nothing when you update the
website — the APK simply reloads the latest version from your address.

### What I could not do here

I can't compile or sign an APK in this workspace: there is no Java, Gradle or Android
SDK installed, and a signing key for a distributable APK has to be created and kept
by you anyway. Both options above produce the file on your side, using the address
from Step 1.

---

## Everyday facts

- **Sound needs one tap.** Phones allow audio only after a tap — the first tap on a
  card, *Battle* or a sound button switches it on. Mute lives in the sidebar and on
  the Trainer Card page.
- **Progress is saved to the trainer account**, so the same cards, coins, drafts and
  battle history appear on any device you sign in on.
- **Offline:** the app shell still opens without internet; battles and saving need it.
- **Updating:** push to GitHub and Vercel redeploys. An installed app or APK picks up
  the new version on next open. If one ever looks stuck, close it fully and reopen.
- **Privacy:** no ads, no chat, no real-money spending, no social features. Coins come
  only from battles and a daily claim. For extra privacy, turn on Vercel's Deployment
  Protection so only people with the password can open the site.
- **Card artwork** loads from PokéAPI's public sprite repository, so first view of a
  Pokémon needs internet.
