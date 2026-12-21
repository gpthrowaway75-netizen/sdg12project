# Multibridge

Give what you no longer need. Clothes, books and food reach the people who need them.

This is a static website. It runs on GitHub Pages, and sign-in is handled by Firebase
Authentication, so no server is needed.

## How sign-in works

1. The visitor chooses **I need items** (receiver) or **I give or sell items** (provider).
2. They create an account with their name, email and password.
3. Firebase emails a verification link. They must click it before they can sign in.
4. Their role is saved in Firestore. Signing in with the other option is refused.
5. They land on the pages for their role.

## Project structure

```
index.html                 the website (sign-in, provider and receiver pages)
firestore.rules            database security rules (paste into Firebase)
manifest.webmanifest       "install as app" settings
sw.js                      offline support
assets/
  css/style.css            all styling
  js/app.js                pages, donations and app logic
  js/auth.js               Firebase sign-in
  js/firebase-config.js    your Firebase project settings
  icons/                   app icons
.nojekyll                  tells GitHub Pages to serve files as they are
```

## Step 1: Create the Firebase project

1. Go to https://console.firebase.google.com and click **Create a project**. Name it `multibridge`.
2. Skip Google Analytics unless you want it.

## Step 2: Turn on email sign-in

1. Go to **Build > Authentication > Get started**.
2. Under **Sign-in method**, enable **Email/Password**.
3. Under **Authentication > Settings > Authorized domains**, click **Add domain** and enter
   `YOUR-USERNAME.github.io`. Without this, sign-in is blocked on your website.

## Step 3: Create the database

1. Go to **Build > Firestore Database > Create database**. Choose **production mode** and a region near your users.
2. Open the **Rules** tab, delete what's there, paste the contents of `firestore.rules`, and click **Publish**.

## Step 4: Add your Firebase settings to the website

1. In the Firebase console, go to **Project settings > General**. Under **Your apps**, click the
   web icon (`</>`), register an app named `Multibridge`, and copy the `firebaseConfig` values.
2. Open `assets/js/firebase-config.js` and replace the `YOUR_...` placeholders with those values.

## Step 5: Upload to GitHub and turn on the website

1. Create a repository named `multibridge`.
2. Upload every file and folder in this project (including `.nojekyll` and the `assets` folder).
3. Go to **Settings > Pages**. Choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. Your site opens at `https://YOUR-USERNAME.github.io/multibridge/` after about a minute.

## Step 6: Test it

1. Open the site and choose a role.
2. Click **Create an account**, enter your details, and submit.
3. Open the verification email and click the link.
4. Sign in. You should land on your pages.

If you can't see the verification email, check your spam folder, or use **Send verification email again**.

## Before real users

- **Email templates:** in Firebase, go to **Authentication > Templates** to customise the emails with your name and logo.
- **Privacy policy and terms:** required before launch. Add them as pages and link them from the sign-in screen.
- **Donations and claims** are not yet saved to the database. Add rules for each collection before storing them.
- **Aadhaar, driving licence and FSSAI checks** need legal review and a licensed verification provider before real use.
- **Email sign-in is not enough verification for providers.** Consider checking FSSAI licences or other documents by hand before listing food.
- **Firebase costs:** the free Spark plan covers early testing. Check Firebase's pricing before launch.

## Security notes

- The Firebase keys in `firebase-config.js` are public by design. Security comes from the
  authorised-domain list and the Firestore rules, not from hiding the keys.
- Users can only read their own profile. Other data stays locked until its rules are written.
