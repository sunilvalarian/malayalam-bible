# Malayalam Bible reader

Open **`app/index.html`** in Chrome or Edge (double-click works, no server needed). Editing, uploads and the data tools need a login (or, without Firebase, the local owner passcode — see [Login and permissions](#login-and-permissions)).

## Features
- **Look**: warm paper colours with a wine-red accent and gold verse numbers (Light / Sepia / Dark). The chapter opens with the book name in gold, a large chapter number and an ornament. Section headings have a gold bar, and a thin gold line under the top bar shows how far into the chapter you are. Edited chapters are no longer marked in the chapter grid. The other screens match: a wine-red header in the ☰ menu with icons on small tiles, books and chapters as cards / round buttons, tabs as a sliding switch, search results, library entries and notes as cards, on/off switches in reading settings, and the login screen in the same colours (no more blue).
- **Daily Mass readings** (📅 in the top bar, or ☰ → *ഇന്നത്തെ വായനകൾ*): the day's readings of the Latin-rite Mass, with **ഇന്നത്തെ വചനം** (a verse from them) on top, drawn like the picture the share sheet makes; *പങ്കിടുക* shares it (WhatsApp, as a picture, …). A strip of days at the top picks another day; the liturgical colour of each day is its dot, and a ✓ marks the days marked *വായിച്ചു* (kept in this browser). Chips jump to ഒന്നാം വായന / സങ്കീർത്തനം / രണ്ടാം വായന / സുവിശേഷം. Each reading can be copied or opened in the Bible (*ബൈബിളിൽ തുറക്കുക*), and Back returns to the readings. See [Daily Mass readings](#daily-mass-readings).
- **Reading plans and streak** (☰ → *വായനാ പദ്ധതികൾ*): the Bible in a year (Old and New Testament side by side), the New Testament in 90 days, the four Gospels in 40 days, Acts in 28, the Psalms in 30, Proverbs in a month. Each plan shows today's day, its chapters (a tap opens one; Back returns to the plan), *വായിച്ചു*, all days with ✓, and how many days behind. A chapter read to its end (scrolled to the bottom after 20 seconds) counts for the next unfinished day. The 🔥 streak counts the days in a row something was read (a plan day, the day's readings marked read, a chapter read to the end, a verse learnt). Plans and streak sync with the account like highlights. See [Reading plans, groups, prayers, …](#reading-plans-groups-prayers-).
- **Reading groups**: in a plan, *ഗ്രൂപ്പ് ഉണ്ടാക്കുക* makes a 6-letter code to send (WhatsApp …); others type it under *ഗ്രൂപ്പായി വായിക്കുക* (or open the invitation link). Everyone sees who has read how many days and who read today. Needs a login.
- **Daily reminder** (in the plans window): a notification each morning with the verse of the day and the plans' reading. Only where the browser supports it: Chrome on Android, in the installed app.
- **Listen** (*കേൾക്കുക* under the chapter title, ☰, or a verse → കൂടുതൽ → *കേൾക്കുക*): the phone's text-to-speech reads the chapter verse by verse, marking the verse, and goes on to the next chapter. A bar at the bottom: previous / pause / next verse, speed 0.75–1.5×, ✕. The screen stays on while it plays (wake lock, taken again when the page comes back). The rest of the chapter goes into the speech queue at once, in pieces of at most ~180 letters (long utterances get cut off on some phones and in desktop Chrome). Browsers stop web speech when the phone is locked, so it cannot play with the screen off. When the page is shown again, the queue is always built again from the verse it was at; Android still reports "speaking" after the lock, so that is not asked. If no word starts within 2.5 s, the browser wants a tap: the player waits paused with ▶ pulsing. **History** (this device, `localStorage` `ttsHist`, newest 40): the verse each chapter was left at, or ✓ when heard to the end. The chapter's button then reads *തുടരുക 3:8* and continues from there. ☰ → *കേൾക്കുക* has *… മുതൽ തുടരുക*, *ആദ്യം മുതൽ* and the list of chapters heard (tap one to open it and listen; Back returns to the list). It needs a Malayalam voice on the device (Android: Settings → Text-to-speech → Google → Malayalam).
- **Verse bar → കൂടുതൽ**: *കേൾക്കുക*, *മനഃപാഠം* (learn by heart), *സമാന്തരം* (when the verse is in a gospel passage with parallels), *പേരുകൾ* (when the verse names a person or place in the dictionary), *തെറ്റ് അറിയിക്കുക* (report a mistake; needs a login).
- **Learn by heart** (☰ → *മനഃപാഠം*): verses added from the verse bar, practised in steps: read it, some words hidden, half hidden, first letters only, all hidden (tap a hidden word to see it). Synced with the account.
- **Rosary and Way of the Cross** (☰ → *ജപമാല* / *കുരിശിന്റെ വഴി*): the day's mysteries (chips for the others), each with its Bible passage from the app and ten beads to tap; the prayers (Our Father, Hail Mary, Glory Be, Fatima prayer) fold out. The Way of the Cross is the scriptural one (St John Paul II, 1991), 14 stations, all from the Gospels.
- **Lectio Divina**: under the day's gospel in the readings, *ധ്യാനിക്കുക* opens the gospel with five steps (read, meditate, pray, contemplate with a 2 / 5 / 10 minute timer, act) and a box for each. Saved as a note on the passage.
- **Gospel parallels** (☰ → *സുവിശേഷ സമാന്തരങ്ങൾ*, or a verse → കൂടുതൽ → *സമാന്തരം*): 128 events and teachings told in two or more gospels, side by side on a wide screen, one under the other on a phone.
- **People and places** (☰ → *വ്യക്തികളും സ്ഥലങ്ങളും*, or a verse → കൂടുതൽ → *പേരുകൾ*): a short description, key passages and *ഈ പേര് ബൈബിളിൽ തിരയുക*.
- **Editing the prayer and study pages**: whoever may edit chapters sees *തിരുത്തുക* / ✎ on each rosary mystery, prayer and Way of the Cross station (title and passage), on each gospel parallel and person / place, and *പുതിയത് ചേർക്കുക* on the parallels and names lists. *യഥാർത്ഥം* goes back to the bundled text; *നീക്കുക* removes a parallel or a name. The edits are kept in Firestore (`content/prayers`, `content/parallels`, `content/names`; `firestore.rules` → content), laid over `js/prayers.js`, `js/parallels.js` and `js/names.js`, so everyone sees them. Passages can be typed with the Malayalam book name (ലൂക്കാ 1:26-38). The passage text itself is the chapter's text: correct it in the chapter editor.
- **Back in the prayer and study pages** (☰ → പ്രാർത്ഥനയും പഠനവും: കേൾക്കുക, ജപമാല, കുരിശിന്റെ വഴി, മനഃപാഠം, സമാന്തരങ്ങൾ, വ്യക്തികളും സ്ഥലങ്ങളും): each has ← in its header, the same as the phone's Back. Back goes one level up at a time: a page inside them (a person, one parallel, a verse being learnt) → the list → the Bible text (☰ doesn't open again). After *ബൈബിളിൽ തുറക്കുക* or *ഈ പേര് ബൈബിളിൽ തിരയുക*, Back opens that page again as it was. ✕ goes straight to the Bible text. Opened from a verse (കൂടുതൽ → സമാന്തരം / പേരുകൾ), Back returns to the verse. (js/app.js: `keepList`, the `list` history state.) **One tap adds at most one history entry**, and none is added right after a Back: Chrome on Android skips on Back an entry that was followed by a new one without a tap in between, so one Back jumped two levels or closed the installed app. So a dialog opened from the verse bar or from ☰ takes over the entry of the selection / of ☰ (`freeEntry`) instead of Back + a new entry.
- **Reported mistakes**: what readers report goes to ☰ → *തെറ്റ് റിപ്പോർട്ടുകൾ* (editors and admins): open the verse, mark it *തിരുത്തി*, or delete it.
- **Reading**: chapter title, section headings, superscript verse numbers. Swipe or use ← → (or the round buttons) to change chapter. The app remembers where you stopped.
- **Chapter / verse navigation**: tap the `ഉത്പത്തി 1 ▾` button. At the top, pick **പുസ്തകം / അധ്യായം / വാക്യം** together from three dropdowns and press പോകുക. Below that are Book → Chapter → Verse grids, or type a reference: `3`, `3:15`, `3 15`, `12:1-5`, `ഉത്പ 22:2`, `gen 3:15`.
- **Word search** (🔍 or `/`): finds partial words (`അനുഗ്രഹ`). Several words must all appear in the verse. Use `"quotes"` for an exact phrase. "Whole word" option. Search all books, this book, or this chapter.
- **Tap a verse**: highlight (5 colours), copy, share, bookmark, note, edit. Lists are under ☰ → My library.
- **Share** opens a sheet. WhatsApp, Telegram, X, e-mail and SMS (phones only) get the verse text plus a link to the verse in the app. The link can be switched off, and is not offered when the app is opened as a file. **Instagram** takes pictures only, so it gets the verses drawn on a card (1080 px wide: square, up to 9:16 for long passages), sent through the phone's share menu, or saved to post from the gallery. *ചിത്രം* saves the card. Facebook's sharer carries only the link, so the text is copied first, to paste there. *മറ്റുള്ളവ* is the phone's own share menu. The usage log records where each share went.
- **Back button** (phone Back, browser Back): it first undoes what is on screen, before leaving the place being read. It closes an open sheet or dialog, and goes one step back in the picker (verses → chapters → books). With verses selected, it clears the selection. After a jump (search result, picker, library or AI list item), Back returns to the chapter and scroll position you left. When the jump came from search, the library or the AI list, Back first shows that list again as it was: same query, results and scroll position, even after a reload. Next / previous chapter replaces the entry, so Back doesn't step through every chapter read. Forward works too, and every entry keeps its scroll position. In the installed app, Back from the Bible text closes the app, like any Android app. (It used to ask for a second Back first, through an extra entry pushed on the first tap. That made two entries from one tap, so Chrome skipped the extra one: Back jumped levels and closed the app too early. It was removed in v40.) In the portal, Back closes the phone menu and confirm dialogs and steps through sections and a person's usage view. On the sign-in screen it returns to the reader, and *വായനയിലേക്ക് മടങ്ങുക* goes back to the reader instead of stacking it on top of the portal. All of this is in `app/js/app.js` (*history: the phone's Back button*) and `app/js/admin.js` (*history: the Back button*).
- **Aa**: font size, line spacing, 4 Malayalam fonts, Light / Sepia / Dark / Auto themes, paragraph or verse-per-line layout.
- **AI translation (Original | AI | താരതമ്യം)**: Claude's Malayalam translation from the Hebrew / Greek original, for Genesis 1–50, Matthew, Mark, Luke, John, Acts, Romans, 1–2 Corinthians and Galatians. It is not part of the normal view: for the people allowed to see it, ☰ → *AI പരിഭാഷകൾ* lists the translated chapters, and a tap opens one in the AI view. From then on a switch under the title of translated chapters chooses **Original** (the app's text), **AI** (the AI translation in place of the text; copy / share then copy the AI text) or **താരതമ്യം** (the original with the AI translation under each verse; words the original doesn't have are marked green); its **✕**, ☰ → *സാധാരണ വായന* (in the menu while the AI view is open) or a reload goes back to the normal view. It is **switched on per user** by an admin (portal → ഉപയോക്താക്കൾ → **AI** column; admins always have it) and applies live. Without Firebase (local mode) the unlocked owner has it. The translation is `app/js/ai-data.js` (about 2.8 MB, loaded the first time it is shown, offline after that), built by `node tools/build-ai-data.js tools/ai-translation` from one JSON file per chapter (see `tools/ai-translation/README.md`).
- **Editing**: ☰ → *ഈ അധ്യായം തിരുത്തുക* opens a side-by-side editor with live preview. Format: `[5]` starts verse 5, `## text` is a heading, each line is a paragraph. The editor warns about missing or out-of-order verse numbers. *യഥാർത്ഥം* restores the original PDF text.
- **Access codes and open editing**: an admin can hand out one-time codes that make someone an editor or admin, and can open PDF upload / chapter editing to everyone who is signed in (see [Login and permissions](#login-and-permissions)).
- **Works without internet**: after one visit online, the reader and the administrator portal open offline too (see [Offline](#offline)). An **ഓഫ്‌ലൈൻ** badge shows in the top bar while there's no connection.
- **Usage log**: everything people do in the app is recorded, also offline, and shown in the portal → **ഉപയോഗം** (see [Usage log](#usage-log)).
- **Word upload**: the same dialog (☰ → *PDF / Word അപ്‌ലോഡ് ചെയ്യുക*) also takes Microsoft Word **.docx** files. `app/js/docx-extract.js` reads them in the browser (no upload, no library): each Word paragraph is one paragraph, a Shift+Enter line break starts a new line (so verses typed one per line come out one per line), page breaks and deleted text of tracked changes are ignored, tables are read too. The text then goes through the same chapter / verse / heading detection, preview and save as a PDF. Type the chapter title like the PDFs (`ഉത്പത്തി 3` or `അധ്യായം 3`), or put the chapter number in the file name. Old Word 97–2003 **.doc** files can't be read: the dialog says to open them in Word and *Save As → Word Document (.docx)*. Text typed in old ASCII Malayalam fonts (ML-TT etc.) is refused like in PDFs; it has to be Unicode Malayalam.
- **PDF upload**: ☰ → *PDF / Word അപ്‌ലോഡ്*. Drop one or more PDFs. The book and chapter number are detected (from the file name or an `അധ്യായം N` header) and can be changed. Preview, then save. The chapter becomes part of the reader, and ☰ → *HTML ആയി ഡൗൺലോഡ്* exports a whole book as a single HTML file. Each detected chapter has a *ടെക്സ്റ്റ് തിരുത്തുക* button to fix the text (editor format) before saving.
- **Source documents**: ☰ → *ഉറവിട ഫയലുകൾ സൂക്ഷിക്കുക* keeps PDFs, Word files, text files and photos of printed pages **as they are** in this repository, by book (and chapter, if known), with an optional note. Nothing changes in the reader; the files are turned into text later (see [Source documents](#source-documents)). *ഫോട്ടോ എടുക്കുക* opens the phone camera, one page per photo. Same permission as PDF upload.
- **Camera scan**: ☰ → *ക്യാമറയിൽ സ്കാൻ ചെയ്യുക* (or the button in the upload dialog) opens the phone's camera. Take a photo of each page of a printed Bible. The photos are gathered into one scan (*അടുത്ത പേജ്* adds a page, ✕ on a thumbnail removes one). *ടെക്സ്റ്റ് ആക്കുക* reads them with OCR in the browser (`app/js/ocr.js`, [Tesseract.js](https://github.com/naptha/tesseract.js) with its Malayalam model). The text then goes through the same chapter / verse detection, preview and save as a PDF. OCR makes mistakes, so check the preview against the photo and fix the text before saving. Photos chosen through the upload dropzone are scanned the same way. Nothing leaves the device: the photos aren't uploaded, only the saved chapter text is. Same permission as PDF upload.
  - The first scan downloads the OCR library (about 4 MB) and the Malayalam model (about 3 MB) from cdn.jsdelivr.net. After that the service worker and the browser keep them, so scanning also works offline.
  - OCR needs a lot of memory, so it is freed again when the upload dialog closes.

## Hosting
The GitHub repository is **private**: nobody can download the source, the PDFs or the history. The website is **https://penuel.pages.dev**, published by **Cloudflare Pages** (project `penuel`), which serves only the `app/` folder plus the `functions/`. The address doesn't show the GitHub account name, unlike the older GitHub Pages copy at `sunilvalarian.github.io/malayalam-bible/app/`. GitHub Pages still serves the repository root on every push to `main`, but both its pages (`index.html` and `app/index.html`) send visitors straight on to penuel.pages.dev, keeping a verse link's `#/GEN/1/1`. An app installed from the old address is not sent on: on another site Android shows the browser's address bar at the top of the app. It keeps working at the old address and shows a bar asking to install the app again from penuel.pages.dev (*Chrome-ൽ തുറക്കുക* on Android, the Safari steps on an iPhone) and to remove the old one; highlights and settings saved without logging in stay behind in the old app. That bar comes from GitHub Pages, so it changes with a push, not with a Cloudflare deploy.

The `penuel` project was created with Wrangler (Cloudflare's command-line tool), so it is **not** connected to Git: a push doesn't update it. To publish, from the repository root:
```
npx wrangler@3 login          # once per computer, opens the browser
npx wrangler@3 pages deploy app --project-name penuel --branch main
```
(Wrangler 4 needs Node 22; version 3 works with Node 20. Run it from the repository root so the `functions/` folder is deployed too.) Each deploy also gets its own preview address (`https://<id>.penuel.pages.dev`).

Firebase console → **Authentication → Settings → Authorized domains** must list `penuel.pages.dev`, or sign-in fails there.

`app/_headers` sets the response headers (the service worker is never cached, so updates reach installed phones).

A shared link shows a card titled **Penuel** with the app icon: the `og:` meta tags in `app/index.html` (and the root `index.html`). WhatsApp and Facebook need full URLs there, so update `og:url` and `og:image` if the site's address changes.

Shared links are always the app's own address (`https://penuel.pages.dev/`, a verse adds `#/GEN/1/1`; also from the app installed at the old address, and on the picture card): on Android a link inside the app's scope opens the installed app directly, without the browser (on some phones only once *Open supported links* is on in the app's settings); without the app it opens in the browser, which offers to install it (below). iPhones always open links in Safari. The short link **https://is.gd/penuel** also leads to the app (a verse link survives the redirect), but it is not what the app shares: a redirect stays in the browser. An is.gd link can't be edited or deleted.

On a phone browser (not in the installed app) a bar at the bottom offers to install the app, 4 seconds after it opens: one tap on Android Chrome (the browser's own install box), the *Add to Home Screen* steps on an iPhone, and *Chrome-ൽ തുറക്കുക* inside WhatsApp / Facebook / Instagram's own browser, which can't install. *പിന്നീട്* hides it for two weeks. Browsers never install without that tap. It doesn't show in automated browsers, so the e2e tests don't see it.

The `functions/` folder (at the repository root, next to `app/`) holds the Cloudflare Pages Functions for passkey sign-in (`/api/passkey/challenge`, `/api/passkey/verify`) and the link preview of a shared verse (`functions/index.js`, see [Reading plans, groups, prayers, …](#reading-plans-groups-prayers-)). Pages deploys them automatically; they need the secrets described under *Passkey* below and return "not configured" until then.

## Login and permissions
The published site can use Firebase for login. Permissions are enforced on Firebase's servers by [`firestore.rules`](firestore.rules), so they can't be bypassed from the page source. In the ☰ menu, the whole **ഉള്ളടക്കം** and **ഡാറ്റ** sections are shown only to people who have the permission; the same check guards the buttons, keyboard shortcuts (`e` = edit chapter) and links such as `?open=upload`.

| | Not logged in | Blocked | Reader | Editor | Admin |
|---|:-:|:-:|:-:|:-:|:-:|
| Read, search, highlights / notes in this browser | ✓ | ✓ | ✓ | ✓ | ✓ |
| Own highlights / bookmarks / notes synced across devices | | | ✓ | ✓ | ✓ |
| Edit verses and chapters | | | ✓* | ✓ | ✓ |
| Upload PDFs | | | ✓* | ✓ | ✓ |
| Restore original text (remove an edit) | | | | ✓ | ✓ |
| Download data.js, backup (.json), book as HTML; restore a backup | | | | ✓ | ✓ |
| Delete chapters, reset all edits | | | | | ✓ |
| AI translation in the reader (Original / AI / താരതമ്യം) | | | ✓† | ✓† | ✓ |
| Enter an access code (become Editor / Admin) | | | ✓ | ✓ | |
| Administrator portal: usage log, users, roles, invites, access codes, settings, activity, content, passkeys | | | | | ✓ |

\* only while an admin has ticked it in the portal → **ക്രമീകരണങ്ങൾ** (see [Open to everyone](#open-to-everyone-settings)).
† only for users an admin switched it on for (portal → **ഉപയോക്താക്കൾ** → **AI**: `users/{uid}.ai`, which only admins can change); each of them can hide it in Aa.

- New accounts start as **Reader**. **Blocked** (role `none`, set by an admin) = signed in, but nothing more than a visitor.
- `sunilvalarian@gmail.com` is always **Admin** once its e-mail is verified (with any sign-in method). Change this in both `firestore.rules` and `app/js/firebase-config.js`.
- `haiabel43@gmail.com` is a **preset editor**: it starts as **Editor** (edit chapters, upload PDFs) on its first sign-in, once its e-mail is verified. After that an admin can change the role in the portal and the change sticks. The list is `APP_EDITORS` in `app/js/firebase-config.js` and `presetEditors()` in `firestore.rules`; keep the two the same.
- `haiabel43@gmail.com` also **always sees the AI translation** (like an admin), once its e-mail is verified, whatever the **AI** switch in the portal says: `APP_AI_USERS` in `app/js/firebase-config.js`. Only the app checks it (the translation is a public file), so the rules don't change.
- Edits by editors are saved to Firestore and show up live for everyone.

### Single sign-on login screen
☰ → **ലോഗിൻ** opens one login screen, shared by the reader and the administrator portal (`admin.html`). Both pages use the same Firebase session: signing in or out on one signs you in or out on the other. Sign-in methods:
- **Google**, **GitHub**, **Microsoft** (popup; a full-page redirect in the installed app or when popups are blocked).
- **E-mail + password** (the default e-mail form): *രജിസ്റ്റർ ചെയ്യുക* creates the account and sends a verification e-mail; the invited / preset role applies once the link in it is opened (the app re-checks when you come back to the tab). പാസ്‌വേഡ് മറന്നോ? sends a reset link.
- **E-mail link** (*പാസ്‌വേഡ് ഇല്ലാതെ (ഇമെയിൽ ലിങ്ക്)*): passwordless, Firebase e-mails a one-time link back to the page. Such accounts count as verified. On the free plan Firebase sends only **5 sign-in links per day for the whole project**; after that the screen says so and switches to the password form.
- **Passkey** (fingerprint / face / phone screen lock). Add one from ☰ → account card → *പാസ്‌കീ ചേർക്കുക* (or in the portal), then use *പാസ്‌കീ ഉപയോഗിച്ച് ലോഗിൻ*.

If an e-mail already has an account with another method (e.g. Google, then GitHub with the same address), the screen says which method to use; after signing in with it, the new method is linked to the same account automatically.

Hide a method by setting it to `false` in `window.AUTH_PROVIDERS` in `app/js/firebase-config.js`.

### Administrator portal
☰ → **അഡ്മിനിസ്ട്രേറ്റർ പോർട്ടൽ** (or open `/admin`). Admins only; others see an access-denied page (where they can also enter an access code). Sections: dashboard (counts, today's app use, last activity), usage (everything done in the app, see [Usage log](#usage-log)), users (each with an **ഉപയോഗം** button for that person's full log) (search, change role, block), invites, access codes, the role × permission table, settings (open upload / editing to everyone), activity log (filter by user / action), content (chapters edited online — revert one to the original text), passkeys (revoke), and login methods (what is switched on, and whether the passkey server answers).

An admin can invite an e-mail as Editor/Admin before the person signs up; the role applies once they sign in with that e-mail (verified). An admin can't change their own role or the owner's. The **AI** column of the users page switches the AI translation in the reader on / off for that person (see *AI translation* under [Features](#features)).

The dashboard also shows how many access codes are still usable and what is open to everyone.

### Access codes
Invites need a verified e-mail, and on the free plan Firebase sends only 5 e-mail sign-in links a day, so people often sign up with a password and never get (or never open) the verification mail. An **access code** needs no verification:
1. Portal → **ആക്സസ് കോഡുകൾ**: pick the role (എഡിറ്റർ / അഡ്മിനിസ്ട്രേറ്റർ), how long it is valid (1 hour, 24 hours, 7 days, 30 days) and optionally who it is for, then **കോഡ് ഉണ്ടാക്കുക**. The code looks like `K7QM-4XPA` (8 random characters from `crypto.getRandomValues`, without the look-alikes 0 O 1 I L, ≈ 40 bits). Copy it, or press **WhatsApp-ൽ അയയ്ക്കുക** (a `wa.me` message with the code, a link `…/app/?code=K7QM-4XPA` and short Malayalam steps).
2. The person signs in with any method (a new password account is fine), then ☰ → account card → **കോഡ് നൽകുക** (also on the portal's access-denied page) and types the code — upper / lower case and the dash don't matter. Or they just open the link: the code is taken out of the address bar, the login screen opens if needed, and afterwards the dialog opens with the code filled in.
3. They get the role at once ("നിങ്ങൾ ഇപ്പോൾ എഡിറ്റർ / അഡ്മിൻ").

Each code works **once**, until it expires or an admin revokes it (റദ്ദാക്കുക). The list shows every code with its role, note, who made it and when, expiry and status (ഉപയോഗിക്കാത്തത് / ഉപയോഗിച്ചു — by whom and when / കാലഹരണപ്പെട്ടു / റദ്ദാക്കി). A code never lowers a role and isn't used up by someone who already has that role or a higher one ("ഇതിനകം ഈ റോൾ / ഉയർന്ന റോൾ ഉണ്ട്"); blocked users can't use codes. Anyone who has the code can use it, so send it only to the intended person. Creating, revoking and redeeming are in the activity log (only the last 4 characters of the code).

How the rules enforce it (no server code): codes are `accessCodes/{CODE}` (id = the code, upper case, no dash) with `role, note, createdBy, createdAt, expiresAt, used, usedBy, usedAt, revoked`. Only admins can create (fields checked, `createdBy` = their e-mail, server time, expiry in the future and at most 31 days), list and revoke (only `revoked` → true); nobody can delete a code or reset `used`. A signed-in user may read one code whose id they already know (to tell "used / expired / revoked" apart), but not list them. Redeeming is **one batched write**: `users/{uid}` gets `role` = the code's role and `redeemedCode` = the code (nothing else may change), and the code gets `used: true, usedBy: uid, usedAt: now`. The profile half is allowed only if, before the write, the code is unused, not revoked, not expired, grants exactly that role and it is a promotion from reader / editor — and, after the write (`getAfter`), the code is used by this user. The code half is allowed only if those three fields change as described, the user was a reader / editor below the code's role before, and after the write their profile has this `redeemedCode` and the code's role. So neither half works alone, a code can't be used twice (two people racing: the second write finds it used), and after an admin demotes someone their old `redeemedCode` is worthless (the code is already used). `redeemedCode` can't be set any other way (not on profile creation, not by an admin).

### Open to everyone (settings)
Portal → **ക്രമീകരണങ്ങൾ** has two tick boxes, saved immediately:
- **എല്ലാവർക്കും PDF അപ്‌ലോഡ്** (`settings/permissions.openUpload`): everyone who is signed in and not blocked can upload PDFs (add chapters, also new books, or overwrite existing ones).
- **എല്ലാവർക്കും അധ്യായം തിരുത്തൽ** (`settings/permissions.openEdit`): everyone who is signed in and not blocked can edit verses and chapters.

Visitors who aren't signed in stay read-only, and blocked users stay blocked. Restore original text, backups / data.js / HTML download stay Editor+; deleting / hiding chapters, reset all, users and the portal stay Admin. The change applies live in every open tab: the drawer items, the verse action bar's edit button, the `e` shortcut and `?open=upload|edit` follow it, and an editor / upload dialog that a reader has open closes when the tick is removed. Readers' edits are logged in the activity log like editors' and can be reverted from the portal's content page. `settings/permissions` (`openUpload, openEdit, updatedBy, updatedAt`) is readable by everyone and writable only by admins; each change is logged as "ക്രമീകരണം മാറ്റി".

In `firestore.rules` a chapter write by a non-editor is allowed only for an active (signed-in, not blocked) user with the usual chapter checks (`updatedBy` = their e-mail, server time, `hasBase` matches the bundled books, content not empty), never with `deleted: true`, and never on a chapter an admin has hidden. Firestore can't tell an upload from an edit, so: `openUpload` allows creating or overwriting any chapter; `openEdit` allows changing any existing visible chapter and creating the edited copy of a bundled chapter (but not a new, non-bundled one). Deleting a chapter document (remove an upload, or "restore original") stays Editor / Admin. When a reader edits a bundled chapter back to exactly its original text, the app stores that text instead of deleting the edit. Each such write costs one extra document read in the rules (the settings document).

### Offline
- The service worker (`app/sw.js`) caches the app, the Bible text, the fonts and the Firebase library on the first visit, and the OCR library the first time someone scans a page.
- Updates: the app opens from that cache at once and checks the server in the background (past the browser's HTTP cache, a cheap "not modified" answer when nothing changed). When a new `git push` changed the app or the Bible text (e.g. a new book in `data.js`), the reader asks *പുതിയ ഉള്ളടക്കം ലഭ്യമാണ്. ഇപ്പോൾ പുതുക്കണോ?*; പുതുക്കുക reloads with the new version (otherwise it shows on the next launch). It doesn't ask over an open dialog.
- Firestore's offline cache is switched on (`enablePersistence` in `cloud.js`). Chapters edited online, the admin switches, the user's profile, their synced highlights / notes and whatever the portal has loaded stay available offline.
- The saved sign-in is used offline, with the role this device last saw for that account.
- Offline, reading, search, highlights, bookmarks and notes work as usual. Chapter edits and uploads are queued by Firestore and sent when the connection is back (the rules check them then), and so are the activity-log entries.
- *Reset all* and anything that needs the server (sign-in, sending e-mails, access codes) still need a connection.
- The portal shows a banner while offline and reloads the page it's on when the connection is back.

### Usage log
`app/js/usage.js` records what is done in the app on each device. Every event is first saved in the browser (localStorage, at most 1500 waiting), so nothing is lost offline. When there is a connection, events go up to Firestore `usage/{batchId}`: one document per batch of at most 200 events. To stay inside the free plan, a batch goes up only when its oldest event is 15 minutes old, or 100 events have gathered (25 when the app is hidden), and always before signing out. A short visit therefore goes up at the start of the next one, so the portal shows new use a little late.

- **Recorded**:
  - app opened (reader / portal, installed app or browser, where the visitor came from)
  - each chapter read, with the seconds it was on screen
  - searches (words, number of results, scope)
  - copy, share, highlight, bookmark and note (which verses)
  - reading settings, menu items, chapter edits / uploads
  - login (method), logout, role changes
  - going online / offline, app installed, JavaScript errors, portal pages viewed
  - every event is marked online or offline
- **With each batch**:
  - the account (checked by the rules), or none for a visitor who isn't signed in
  - a random device id
  - the device: OS and version, browser, model, screen, language, time zone, installed app or not
  - the approximate place (city, region, country, IP, ISP). It comes from the Cloudflare Pages Function `/api/where` (`functions/api/where.js`, no secrets needed) and is refreshed once a day. It's empty on hosts without the function.
- **Portal → ഉപയോഗം**:
  - period: today, 7, 30 or 90 days
  - filters: everyone, signed-in, visitors, one person or device; event type; free-text search
  - totals: people, sessions, chapters read and reading time, searches, what was done offline, errors
  - a table per person / device (device, place, sessions, reading, searches, offline use, last seen)
  - day by day, the most-read chapters, the words searched for (0 results are marked)
  - the full timeline
  - click a person for their details (all devices, IP, browser string, first / last seen)
  - **CSV** downloads what is shown
  - old batches can be deleted (older than 30 / 90 / 180 / 365 days); this is recorded in the activity log
- **Rules**: anyone, also someone not signed in, may *create* a batch in the checked format; nobody can change one; only admins can read or delete them.
- **Free plan**: each batch is 1 write, and the portal reads 1 document per batch (500 per page, then *കൂടുതൽ ലോഡ് ചെയ്യുക*). The free plan allows 20 000 writes and 50 000 reads a day.
- **Telling users**: the reading settings (**Aa**) have a line saying that usage is recorded.
- **Updating the app**: bump `APP_VERSION` in `usage.js` together with `VERSION` in `sw.js`.

### Free plan, battery and memory
The project runs on Firebase's free Spark plan (per day: 50 000 reads, 20 000 writes, 20 000 deletes; 1 GiB stored). What keeps it inside those limits:
- **Usage log**: events are gathered into batches (above), 1 write per batch.
- **Profile**: a restored session reads the invite list once per browser session, not on every page load. It writes the profile only when something changed, or every 12 hours to refresh the last-login time.
- **Personal sync**: several highlights / bookmarks / notes in a row go up as one write (3 seconds after the last one, or at once when the app is hidden).
- **Portal**: the user list is reused for 2 minutes across pages, and the usage batches for 5 minutes. A shorter period, or the dashboard's "today", is worked out from what is already loaded, without new reads. **പുതുക്കുക** reads afresh.
- **Offline cache**: Firestore's offline cache also saves reads, because listeners resume from it.
- **Old usage logs**: delete them from the portal to keep the storage small.

Battery and memory:
- No timers run in the background. The usage log sets one timer, only while the app is visible, for when the next batch is due.
- A page hidden for 2 minutes closes its live Firestore connection, and reconnects when shown again. This saves the phone's radio.
- The waiting usage events are kept parsed in memory: storage is only written, never re-read, for each event.
- Scrolling only touches the top bar when it crosses the line, and saves the reading position once scrolling stops.
- The search index and the word list are built only when first needed.

### Local mode (no Firebase)
Without a Firebase config the app runs in **local mode**, and edits stay in that browser:
- **Opened from disk or from `localhost`**: the owner can unlock editing and the data tools. ☰ → ലോഗിൻ → *ഈ കമ്പ്യൂട്ടറിൽ ഉടമയായി തുടരുക*: the first time, choose a passcode (at least 4 characters); later, enter it to unlock. It stays unlocked until the browser tab is closed, or until ☰ → *ലോക്ക് ചെയ്യുക*. The passcode is stored only as a PBKDF2-SHA256 hash in this browser. This keeps other people who use the computer out of the editing tools; it is **not** server security (anyone who can edit the browser's storage can get around it). Forgot it? Remove the `mlb.localOwner` entry from the site's localStorage (DevTools → Application) and set a new one. The admin portal in local mode shows only the chapters edited in this browser.
- **On a public web address**: read-only for everyone, and the login screen says that login hasn't been set up yet.

### One-time Firebase setup
Already done for this site: Firebase project **`malayalam-bible-app`** (owner sunilvalarian@gmail.com), Firestore in `asia-south1` with `firestore.rules` deployed, web app config in `app/js/firebase-config.js`. To redeploy the rules after changing them: `firebase deploy --only firestore:rules` (the project is set in `.firebaserc`), or without a global Firebase CLI `npm --prefix tests run deploy:rules` from the repository root (uses the firebase-tools in `tests/`, with `tests/e2e/uuid-shim.cjs` for Node < 20.19). Sign-in providers are also set up from this repo: the `auth` block in `firebase.json` (Email/Password + Google), applied with `firebase deploy --only auth`; no billing needed. E-mail link and the authorized domains (`penuel.pages.dev`, `sunilvalarian.github.io`, `localhost`) are already on. The project runs on the free Spark plan, so Firebase's daily free limits apply ([limits](https://firebase.google.com/docs/auth/limits)): e-mail sign-in links **5/day** (project-wide), verification e-mails 1000/day, password-reset e-mails 150/day. That's why the login screen puts e-mail + password first. Firebase's e-mails come from `noreply@malayalam-bible-app.firebaseapp.com` (sender name "Malayalam Bible") and often land in Spam / Promotions; the screen tells users to look there. Request logging (Cloud Logging of sign-in calls) needs billing, so it's off. Optional, still free: in Authentication → Templates → SMTP settings, send through your own mailbox (e.g. a Gmail app password or a free SMTP service) for better delivery (the 5/day e-mail-link limit may still apply).

1. Go to https://console.firebase.google.com and create a project (Google Analytics can be off).
2. **Build → Authentication → Get started**.
3. **Authentication → Settings → Authorized domains**: add the site domain, e.g. `malayalam-bible.pages.dev` (also needed for e-mail links).
4. **Build → Firestore Database → Create database**: *production mode*, location `asia-south1 (Mumbai)`.
5. **Firestore → Rules**: replace the contents with [`firestore.rules`](firestore.rules) and click **Publish**. Do this again whenever that file changes.
6. **Project settings (⚙) → General → Your apps → Web (`</>`)**: register an app, then copy the `firebaseConfig` object into `app/js/firebase-config.js` as `window.FIREBASE_CONFIG = { … }`. These values are not secret.
7. Turn on the sign-in methods (below), commit and push. Then open the site and sign in with the owner e-mail. You're Admin.

### Turning on each sign-in method
All in **Firebase → Authentication → Sign-in method → Add new provider**. The OAuth callback for GitHub and Microsoft is `https://<project-id>.firebaseapp.com/__/auth/handler` (Firebase shows it on the provider's page).
- **Google**: enable, choose a support e-mail, save.
- **E-mail link**: enable **Email/Password**, and inside it also enable **Email link (passwordless sign-in)**. (Email/Password alone gives the password option.)
- **GitHub**: at https://github.com/settings/developers → **OAuth Apps → New OAuth App**. Homepage URL = the site address; Authorization callback URL = the handler URL above. Register, then **Generate a new client secret**. In Firebase enable **GitHub** and paste the Client ID and Client secret.
- **Microsoft**: in the Azure portal (https://portal.azure.com) → **Microsoft Entra ID → App registrations → New registration**. Supported account types: *Accounts in any organizational directory and personal Microsoft accounts* (for `MICROSOFT_TENANT = 'common'`). Redirect URI: platform *Web*, the handler URL above. Then **Certificates & secrets → New client secret**. In Firebase enable **Microsoft** and paste the *Application (client) ID* and the secret **Value**. To allow only one organisation, set `window.MICROSOFT_TENANT` to its tenant ID (or `'organizations'` / `'consumers'`).
- **Passkey**: Firebase has no built-in passkeys, so a small Cloudflare Pages Function in [`functions/api/passkey/`](functions/api/passkey) checks them and signs the user in with a Firebase custom token.
  1. Firebase → **Project settings → Service accounts → Generate new private key** (downloads a JSON file; keep it secret, never commit it).
  2. Cloudflare → your Pages project → **Settings → Variables and Secrets → Add** (Production, type *Secret*):
     - `FIREBASE_SERVICE_ACCOUNT` = the whole contents of that JSON file;
     - `PASSKEY_SECRET` = a long random string (e.g. from a password generator).
  3. Redeploy (push, or *Deployments → Retry*). The portal's **ലോഗിൻ രീതികൾ** page shows whether `/api/passkey/challenge` works.
  4. Optional: in Firestore → **TTL policies**, add collection group `passkeyChallenges`, field `expireAt`, so used challenges are cleaned up automatically.

  Passkeys belong to the site's domain: a passkey made on `malayalam-bible.pages.dev` works only there.

### Testing locally with the Firebase emulator
```
firebase emulators:start --only auth,firestore --project demo-bible   # uses firebase.json + firestore.rules
# in a second terminal: serve app/ like Cloudflare Pages, including the passkey functions
FIREBASE_EMULATOR_HOST_FIRESTORE=127.0.0.1:8080 FIREBASE_PROJECT_ID=demo-bible node tools/dev-server.mjs
#   reader: http://localhost:8788/?emulator      portal: http://localhost:8788/admin.html?emulator
```
(On Windows PowerShell set the variables first: `$env:FIREBASE_EMULATOR_HOST_FIRESTORE='127.0.0.1:8080'; $env:FIREBASE_PROJECT_ID='demo-bible'`.) Use `localhost`, not `127.0.0.1`, for passkeys. Sign-in e-mails (links, verification) appear in the emulator log and at `http://127.0.0.1:9099/emulator/v1/projects/demo-bible/oobCodes`.

### Automated tests
The tests live in [`tests/`](tests) with their own `package.json`, so the site and the Cloudflare deploy don't depend on npm. They need Node 20+, and Java for the Firebase emulator (`JAVA_HOME` or `java` on the PATH). The end-to-end tests also need Google Chrome.
```
cd tests
npm install
npm test              # everything
npm run test:unit     # usage log, /api/where, parser, isBundled() = data.js (no emulator)
npm run test:rules    # firestore.rules against the Firestore emulator (own ports: 8180 …)
npm run test:e2e      # Chrome + emulators + dev server: offline start, usage upload, portal
```

## Daily Mass readings
`app/js/lectionary.js` lists the readings day by day (Roman calendar, Latin rite), **22 November 2026 – 16 May 2027** for now: the end of Ordinary Time (year II), then the liturgical year 2026–27 (Sundays year B, weekdays year I) from Advent through Christmas, Ordinary Time weeks 1–5, Lent, Holy Week and Easter to Pentecost. The calendar is the one used in India: Epiphany on Sunday 3 January, the Baptism of the Lord on 10 January, the Ascension moved from Thursday 6 May to Sunday 9 May (the 7th Sunday of Easter); the Annunciation falls on Holy Thursday in 2027 and is kept on Monday 5 April. Holy Saturday shows the Easter Vigil with only the Exodus 14 reading of the Old Testament ones, Palm Sunday the Mass (the procession gospel, Mark 11:1–10, is named in its season line), Easter and Pentecost the Mass during the day. Obligatory memorials without proper readings keep the weekday readings and only name the saint. Outside those dates the window says today's readings aren't in the app yet and shows the nearest day. The Syro-Malabar and Syro-Malankara calendars are not included.

The file has only references; the text comes from the app's own books, with the online edits, so a correction to a chapter shows up in the readings too. Each day: `d` date, `t` title, `s` season line, `c` colour (`green white red violet rose`), `w` the verse for ഇന്നത്തെ വചനം, `r` the readings as `[kind, book id, 'chapter:verses']` (several chapters: `'18:1-2,21-23; 19:1-3,9'`). The references use this Bible's numbering: the Psalms don't count the title as a verse (the lectionary's Ps 85:9-14 is 85:8-13 here), Malachi has 4 chapters (Mal 3:23-24 is 4:5-6), and a part of a verse (4b) is the whole verse. To add more days, append entries in date order; `npm run test:unit` (`tests/unit/lectionary.test.mjs`) checks that the days follow each other and that every verse is in `data.js`. Where this translation joins a verse into the one before, the joined verse is left out of the reference when it is the only gap (Genesis 1:30–31 are printed in 1:29, Acts 1:2 in 1:1 and Acts 1:25 in 1:24, so Acts 1:1-11 is `1:1,3-11`), and so are verses that modern texts leave out (John 5:4, Acts 8:37). Verses the app doesn't have yet are listed under the reading and in `KNOWN_MISSING` in the test (now: Psalm 103:8, 10 on 9 December, 103:13–14, 17–18 on 3 February and 103:9–12 on 27 February (only 103:1–4 are typed); Psalm 104:1–2, 5–6 on 8 February and 104:1 on Pentecost (104 starts at verse 7); Psalm 69:7–9, 20–21 on Wednesday of Holy Week (page 800 not typed); Luke 2:31, which this translation joins into verse 30).

## Reading plans, groups, prayers, …
All in `app/js/features.js`, which uses `window.AppAPI` (exposed at the end of `app/js/app.js`: the reader's state, dialogs with their Back-button handling, navigation, personal data) and hooks into it (`hooks.render`, `hooks.selection`, `hooks.userdata`, `hooks.menu`, `hooks.open` for `?open=plans` and the like). The data is in separate files: `app/js/parallels.js` (gospel parallels), `app/js/names.js` (people and places), `app/js/prayers.js` (rosary mysteries, prayers, stations). Each has a unit test that checks every reference against `data.js`.
- **Personal data**: `user.plans` (per plan: start date, days read, chapters read of the next day, group code), `user.mem` (verses to learn and their step) and `user.days` (days read, for the streak) sync with the account like highlights (same three-way merge, `DATA_KEYS` in `app.js`; `userdata/{uid}` in the rules takes any field).
- **Plans** are made from the chapter counts in `app/js/books.js`, not from the text, so a plan's days never shift when chapters are added.
- **Reading groups**: `groups/{CODE}` (`name, plan, start, owner, ownerName, createdAt`) and `groups/{CODE}/members/{uid}` (`name, done, at`). The rules: any active user creates a group under a new 6-letter code (same letters as access codes) and reads a group whose code they know, but can't list groups; members write only their own progress; the owner deletes the group and can remove members.
- **Reported mistakes**: `reports/{id}` (`book, chapter, verses, text, note, uid, by, name, at, status`). Any active user creates one as `open`; editors and admins read them, set `status` (with `resolvedBy`, `resolvedAt`) and delete them.
- **Daily reminder**: Periodic Background Sync (`app/sw.js`, tag `daily-verse`). The page writes the next 14 days' verse of the day and plan readings into the cache `ml-bible-votd` (the worker has no Bible text), and the worker shows at most one notification a day, after 6 in the morning. Tapping it opens `?open=readings`.
- **Link preview of a shared verse**: the share sheet's link is `https://penuel.pages.dev/?v=GEN.3.15#/GEN/3/15`. `functions/index.js` (a Pages Function on `/`) answers `?v=` by putting the reference and the verse into the page's `og:` title and description, so WhatsApp / Telegram show them under the link. It fetches only that chapter's bytes of `data.js`, using `app/og-index.json` (byte offsets, made by `node tools/build-og-index.js`; `tools/build-data.js` runs it). **Run it again whenever `data.js` changes** (also after replacing it with an exported one): `tests/unit/og-index.test.mjs` fails while it is stale, and a stale index makes the card show only the reference. The app removes `?v=` from the address when it opens.

## Where changes are stored
In local mode, edits, uploads, highlights and notes are saved in the browser's localStorage, on this computer and in this browser only. In login mode, chapter edits live in Firestore and personal data syncs to the user's account. To keep a copy in the repository:
- ☰ → **data.js എക്സ്പോർട്ട്** (editors / local owner) downloads a new `data.js`. Replace `app/js/data.js` with it, and the edits become part of the app for everyone who opens it.
- ☰ → **ബാക്കപ്പ്** (editors / local owner) downloads a `.json` backup of everything (restore it from the same menu).

## Rebuilding the bundled text from the PDFs
```
node tools/build-data.js            # reads the PDFs in this folder → app/js/data.js (and app/og-index.json)
```
**When `data.js` gains books or chapters**, add them to `isBundled()` in [`firestore.rules`](firestore.rules) and publish the rules (`firebase deploy --only firestore:rules`, or Firestore → Rules in the console). The app marks a bundled chapter's edit with `hasBase: true`, and the rules refuse it unless `isBundled()` agrees, so until then nobody can save edits to the new chapters ("അനുമതിയില്ല — ഈ മാറ്റം സേവ് ചെയ്തില്ല"). `npm run test:unit` fails while the two disagree.
This prints a report per chapter (verses found, headings, missing verse numbers). Several source PDFs have missing verse numbers, e.g. ch 2 (10–22), ch 13 (2–5, 8–9), ch 16, ch 17. These come out in the text without a number; fix them with the editor.

Chapters typed from a photo of the printed Bible (no PDF) are kept in `tools/sources/<BOOK ID>/<chapter>.txt`, in the editor format (`## heading`, `[5]` starts verse 5, one line per paragraph). The same command adds them to `data.js` as their own books. Exodus (`tools/sources/EXO/1.txt` … `40.txt`) is typed in full: 1–3:5 first, then 3:5 to the end of the book from photos of pages 68–116 (one photo per page). Every verse is there: 1:22, 2:25, 3:22, 4:31, 5:23, 6:30, 7:29, 8:28, 9:35, 10:29, 11:10, 12:51, 13:22, 14:31, 15:27, 16:36, 17:16, 18:27, 19:25, 20:26, 21:37, 22:30, 23:33, 24:18, 25:40, 26:37, 27:21, 28:43, 29:46, 30:38, 31:18, 32:35, 33:23, 34:35, 35:35, 36:38, 37:29, 38:31, 39:43, 40:38 (1213 verses). The verse numbering follows the print, which uses the Hebrew division: the frog plague is 7:26–29 (8:1–4 in many Bibles) and 21:37 is 22:1 elsewhere. The songs in 15, 17:16 and 32:18 are one line per verse, with the poetry on unnumbered lines after the verse's opening words.

Leviticus (`tools/sources/LEV/1.txt` … `27.txt`) is typed in full from photos of pages 119–155 (one photo per page). Every verse is there: 1:17, 2:16, 3:17, 4:35, 5:26, 6:23, 7:38, 8:36, 9:24, 10:20, 11:47, 12:8, 13:59, 14:57, 15:33, 16:34, 17:16, 18:30, 19:37, 20:27, 21:24, 22:33, 23:44, 24:23, 25:55, 26:46, 27:34 (859 verses). The numbering again follows the Hebrew division: 5:20–26 is 6:1–7 in many Bibles, so chapter 6 starts at what is elsewhere 6:8. Chapter 26 has no heading of its own; the print puts ഇസ്രായേല്യർ കർത്തൃദാസർ above 25:55. Readings from the print: 22:12 is printed with the verse number "2"; 14:25 prints the broken form കാലിൻെറ (typed as കാലിന്റെ); 1:16 കണ്ഠസഞ്ചി is printed with a chillu (കൺഠ). Spacing was kept as printed, for example 9:23 മോശയുംഅഹറോനും, 14:18 ഉള്ളംകൈയിലുള്ളഎണ്ണയിൽ and 24:6 തങ്കമേശമേൽസ്ഥാപിക്കണം. 17:1 ends with a comma (ഇപ്രകാരം വചിച്ചു,) as printed.

Numbers (`tools/sources/NUM/1.txt` … `36.txt`) is typed in full from photos of pages 158–207 (one photo per page; the photo of page 204 has the page number cut off). Every verse is there: 1:54, 2:34, 3:51, 4:49, 5:31, 6:27, 7:89, 8:26, 9:23, 10:36, 11:35, 12:16, 13:33, 14:45, 15:41, 16:35, 17:28, 18:32, 19:22, 20:29, 21:35, 22:41, 23:30, 24:25, 25:19, 26:65, 27:23, 28:31, 29:39, 30:17, 31:54, 32:42, 33:56, 34:29, 35:34, 36:13 (1289 verses). The numbering follows the Hebrew division: 16:36–50 of many Bibles is 17:1–15 here, 25:19 is the first half of 26:1 elsewhere, and 29:40 is 30:1. The heading before 19:11 is printed in the middle of verse 10. Spellings kept as printed, for example 3:24 എലിഫാസ, 7:24 ബേലോന്റെ (7:29 ഹേലോന്റെ), 26:21 ഹെസ്രോൺ, 27:4 കുടുബത്തിനിടയിൽനിന്ന്, 29:34 മുട്ടനാടും, 35:18 കൊലപാതമാണ്; in 7:83 the verse number stands before അഞ്ചു മുട്ടാടുകൾ, not before സമാധാനബലിക്കുള്ള as in the other offerings.

Deuteronomy (`tools/sources/DEU/1.txt` … `34.txt`) is typed in full from photos of pages 209–257 (one photo per page; the photo of page 209 shows only its lower half, 1:1–7, without the page number). Every verse is there: 1:46, 2:37, 3:29, 4:49, 5:33, 6:25, 7:26, 8:20, 9:29, 10:22, 11:32, 12:31, 13:19, 14:29, 15:23, 16:22, 17:20, 18:22, 19:21, 20:20, 21:23, 22:29, 23:26, 24:22, 25:19, 26:19, 27:26, 28:69, 29:28, 30:20, 31:30, 32:52, 33:29, 34:12 (959 verses). Again the Hebrew division: 12:32 elsewhere is 13:1 here, 22:30 is 23:1 and 29:1 is 28:69. The songs in 32 and 33 are one printed line per line of text. Kept as printed: 5:26 സജീവദൈവത്തിന്റ, 6:22 ബ്രഹത്തും, 23:8 ഈജിപതുകാരനെ, 30:18 ദീർഘിക്കാൻ നിങ്ങളിടയാക്കും, and the opening quote marks with no closing quote in 7:17, 9:23, 18:21, 22:14 and 22:17.

Worth checking against the book (Numbers and Deuteronomy): this print breaks words at line ends without a hyphen, so where a line ends between two words it is not always clear whether there is a space. These were typed as one word: NUM 2:8 അമ്പത്തേഴായിരത്തിനാനൂറ്, 2:24 ഒരുന്നൂറ്, 11:24 പുറത്തുചെന്ന്, 11:32 ദിവസംമുഴുവനും, 27:11 ന്യായപ്രമാണചട്ടമായിരിക്കും, 31:52 കാണിക്കസ്വർണം; DEU 2:8 ലക്ഷ്യംവച്ചു, 5:10 പാലിക്കുന്നവർക്കുംവേണ്ടി, 33:3 പരിലാളിക്കുന്നവൻതന്നെ, 33:12 ചൂഴ്ന്നുനില്ക്കുന്നു. Blurred or faint spots: NUM 4:40 and 4:44 (…നൂറ്…), 32:41 ഹവ്വോത്തേഹെം, 31:8 റെഖെം; DEU 1:8 നോക്കൂ, 3:14 ഗഷുറുകാരുടെയും, 16:11 and 16:14 ലേവ്യനും, and DEU 18:4–16, where the right edge of the column is cut off in the photo.

Exodus corrections: missing spaces in 21:6 (കൊണ്ട് തുളയ്ക്കണം), 33:20 (തുടർന്ന് അവിടന്നു) and 38:9 (പിരിച്ച ചണംകൊണ്ടുള്ളത്), missing closing quotes in 19:12, 32:24 and 33:5, and missing full stops in 36:32 and 38:1. Odd spellings were kept as printed, for example 16:32 സൂക്ഷത്തിനായി, 6:19 ലേവായകുടുംബങ്ങൾ, 28:3 ജ്ഞാനാരൂപി, ചട്ടടുപ്പ് (27:4, 38:4–5), 35:27 ഉരസ്ത്രാണിനും, and 18:2 "അവർ പറഞ്ഞയച്ചതിനെത്തുടർന്ന്" (അവൻ would fit better).

Worth checking against the book:
- Blurred spots: 6:14–15 (the names), 7:9 (തരൂ), 14:6–10, 19:5 (എന്റേതാണെങ്കിലും), 27:4, 36:16–19, 38:26 (…മൂവായിരത്തി…) and 39:43.
- Words split at a line end, where the print does not show whether there is a space: these were joined or spaced to match how the print writes them elsewhere.

The photos are not in the repository.

Other books' chapter PDFs go in the same folder, with the chapter number in the file name (`tools/sources/MAT/അധ്യായം 5.pdf`); their fixes are under the book id in `tools/text-fixes.js`. Matthew 1–16 come from the PDFs (not in them, so missing in the text: 11:23–24 and 14:7). In chapter 4 the PDF's numbers of verses 18–25 came out as `*`, `"` and `?`, and 9:38 was run into 9:37; `tools/text-fixes.js` puts them back. Matthew 17–28 were typed from photos of the printed Bible (pages 24–42), as `17.txt` … `28.txt`: the PDF of chapter 17 was a blank page and the one of chapter 18 stopped at verse 23. Cross-references and footnotes of the print are left out.

Mark (`tools/sources/MRK/1.txt` … `16.txt`) was typed in full from photos of the printed Bible (pages 44–69, one photo per page), with all 678 verses (1:45, 2:28, 3:35, 4:41, 5:43, 6:56, 7:37, 8:38, 9:50, 10:52, 11:33, 12:44, 13:37, 14:72, 15:47, 16:20). The verse numbering follows the print, e.g. 7:16, 9:44, 9:46 and 11:26 are there. The photo of page 60 (11:4–29) is blurred and was read zoomed in, so check those verses against the book. The photos are not in the repository.

Luke (`tools/sources/LUK/1.txt` … `24.txt`) was typed in full from photos of the printed Bible (pages 71–112, one photo per page; some photos have no page number visible): 1:80, 2:52, 3:38, 4:44, 5:39, 6:49, 7:50, 8:56, 9:62, 10:42, 11:54, 12:59, 13:35, 14:35, 15:32, 16:31, 17:37, 18:43, 19:48, 20:47, 21:38, 22:71, 23:56, 24:53. The verse numbering follows the print: 2:30–31 is printed as one verse and stored as verse 30, and 17:36 and 23:17 are not in the print (only a footnote), so the build report lists these three as missing. Blurred spots that were read but are worth checking against the book: 1:1–3, 4:18–25, 12:3 (പുരമുകളിൽ), 14:16–20, 23:13–32. The photos are not in the repository.

Acts (`tools/sources/ACT/1.txt` … `28.txt`) was typed in full from photos of the printed Bible (pages 147–185, one photo per page): 1:26, 2:47, 3:26, 4:37, 5:42, 6:15, 7:60, 8:40, 9:43, 10:48, 11:30, 12:25, 13:52, 14:28, 15:41, 16:40, 17:34, 18:28, 19:41, 20:38, 21:40, 22:30, 23:35, 24:27, 25:27, 26:32, 27:44, 28:31. The verse numbering follows the print, so the build report lists these as missing: 1:2, 1:25 and 2:35 (printed together with the verse before, stored under its number) and 8:37, 15:34, 24:7 and 28:29 (not in the print, only a footnote). Blurred spots that were read but are worth checking against the book: 13:4–11, 20:4, 20:14 (മിത്ത്യുലേനെ), 26:32–27:3. The photos are not in the repository.

Romans, 1 Corinthians and 2 Corinthians (`tools/sources/ROM`, `1CO`, `2CO`) were typed in full from photos of the printed Bible (pages 190–205, 207–222 and 224–234, one photo per page; page 222, 1 Corinthians 16:9–24, came later as a separate photo). Romans has 16 chapters (16:24 is not in the print, only a footnote, so it shows as missing), 1 Corinthians 16 chapters, and 2 Corinthians 13 (chapter 13 ends at verse 13 as printed). Blurred spots that were read but are worth checking against the book: Romans 8:20–22 and 8:34–36, 1 Corinthians 7:2 (top of page 212), 2 Corinthians 11:26–31 and 13:9–10. The photos are not in the repository.

Galatians (`tools/sources/GAL/1.txt` … `6.txt`) was typed in full from photos of the printed Bible (pages 236–241, one photo per page), with all 149 verses (1:24, 2:21, 3:29, 4:31, 5:26, 6:18). Worth checking against the book: 2:21 (വൃഥാ). The photos are not in the repository.

Ephesians, Philippians and Colossians (`tools/sources/EPH/1.txt` … `6.txt`, `PHP/1.txt` … `4.txt`, `COL/1.txt` … `4.txt`) were typed in full from photos of the printed Bible (pages 243–248, 250–253 and 255–259, one photo per page), with every verse (Ephesians 1:23, 2:22, 3:21, 4:32, 5:33, 6:24; Philippians 1:30, 2:30, 3:21, 4:23; Colossians 1:29, 2:23, 3:25, 4:18). Blurred spots that were read but are worth checking against the book: Ephesians 3:17 (the punctuation after വസിക്കട്ടെ), 4:3 (ബദ്ധതയിൽ) and 5:25–31; Colossians 3:1–14. The photos are not in the repository.

The remaining letters and Hebrews were typed in full the same way, one photo per page, with every verse:

| Book | Source files | Pages |
|---|---|---|
| 1 and 2 Thessalonians | `tools/sources/1TH`, `2TH` | 261–264, 266–267 |
| 1 and 2 Timothy | `1TI`, `2TI` | 270–274, 275–278 |
| Titus and Philemon | `TIT`, `PHM` | 279–281, 283 |
| Hebrews | `HEB` | 285–296 |
| James | `JAS` | 299–302 |
| 1 and 2 Peter | `1PE`, `2PE` | 304–308, 310–312 |

Three obvious misprints were corrected: 1 Timothy 3:11 പരദുഷണം → പരദൂഷണം, Hebrews 7:10 അബാഹത്തെ → അബ്രാഹത്തെ and 2 Peter 1:3 ഭക്തക്കും → ഭക്തിക്കും. Other odd spellings were kept as printed, for example 2 Timothy 2:21 വിശുദ്ധീകരിക്കപ്പെടേണ്ടതും and 1 Timothy 2:5 ഉള്ളു (for ഉള്ളൂ).

Worth checking against the book:
- Philemon 13 ബന്ധിതാവസ്ഥയിൽ: only the top half of that line is in the photo.
- Blurred spots: Hebrews 7:20–25 and 11:16 (അവിടന്ന്), James 3:4–6 and 4:1–2, Titus 1:12 (ക്രേത്ത്യർ) and 2 Timothy 4:19 (അക്വീലായ്ക്കും).

The photos are not in the repository.

John, the letters of John, Jude and Revelation were typed in full the same way, which completes the New Testament:

| Book | Source files | Pages |
|---|---|---|
| John | `tools/sources/JHN` | 114–145 |
| 1, 2 and 3 John | `1JN`, `2JN`, `3JN` | 314–318, and one photo each for 2 and 3 John |
| Jude | `JUD` | 322–323 |
| Revelation | `REV` | 325–342 |

Every verse is there, except John 5:4, which is not in the print (the numbers go from 3 to 5), so the build report lists it as missing. John 7:53 is printed and included. Where the print places a verse number differently from the usual division, the print was followed: John 2:2, 4:5 (the number stands before യാക്കോബ്), 19:2 and 20:4. Headings keep no parallel references (Jude's "2 പത്രോ 2,1-17" is left out).

Obvious misprints corrected: 1 John 2 heading നമ്മുടെമധ്യസ്ഥൻ → നമ്മുടെ മധ്യസ്ഥൻ, John 12:36 പറഞ്ഞശഷം → പറഞ്ഞശേഷം, and missing spaces in John 9:17 (നീഎന്തു) and 12:8 (ദരിദ്രർഎപ്പോഴും).

Worth checking against the book:
- Revelation 20:10 "അവിടെ അവർ രാപകൽ…": അവർ or അവൻ is not clear in the photo.
- Revelation 2:12 ends with a comma (പറയുന്നു,) where the other letters have a colon; typed as printed.
- John 8:57 (കണ്ടെന്നോ?, blurred), 9:13–21 (blurred photo), 12:4 (സ്കറിയോത്താ), 12:33 and 21:19 (സൂചിപ്പിക്കാനാണ്).

The photos are not in the repository.

Daniel (`tools/sources/DAN/1.txt` … `14.txt`), Hosea (`tools/sources/HOS/1.txt` … `14.txt`) and Joel (`tools/sources/JOL/1.txt` … `4.txt`) were typed in full from photos of the printed Bible (pages 1252–1277, 1279–1290 and 1291–1296, one photo per page; the photos are not in the repository). No verse is unreadable or missing:

| Book | Verses per chapter | Total |
|---|---|---|
| Daniel | 21, 49, 100, 34, 30, 29, 28, 27, 27, 21, 45, 13, 64 (Susanna), 42 (Bel and the Dragon) | 530 |
| Hosea | 9, 25, 5, 19, 15, 11, 16, 14, 17, 15, 11, 15, 15, 10 | 197 |
| Joel | 20, 27, 5, 21 | 73 |

- **Daniel 3** is numbered 1–100 as in the Vulgate, not as printed. The print has the story 1–23, then *അസരിയായുടെ കീർത്തനം* numbered again from 1 to 67, then the story 24–33. Verse numbers that occur twice in one chapter would share links, highlights and notes, so the song is stored as 24–90 (printed number + 23) and the end of the story as 91–100 (printed + 67). The print's own order inside the song is kept: 55 before 54, 59 before 58, 71 72 69 70, and 78 before 77.
- **Numbering** follows the print: Hosea 2 starts at what the Hebrew calls 1:10, and Joel 3:1–5 is 2:28–32 in many Bibles.
- **Worth checking against the book**: Hosea 6:11 (the photo of page 1283 is cut off at the bottom; page 1284 starts at 7:1), Daniel 7:7 ഘോരനും, 5:1–3 ഉന്നതോദ്യോഗസ്ഥർ, 5:7 ജോത്സ്യന്മാരെ, 5:11 ജ്യോത്സ്യരുടെ, 6:26 ദാരിയുസ്, 10:6 വാഗ്ധ്വനി, and Susanna 13:20–34. The page number of page 1264 is cut off in its photo.

The other minor prophets, Amos to Malachi (`tools/sources/AMO`, `OBA`, `JON`, `MIC`, `NAM`, `HAB`, `ZEP`, `HAG`, `ZEC`, `MAL`), were typed in full from photos of pages 1298–1356. The photos are not in page order, and several are only a strip of a page. They are not in the repository. No verse is unreadable or missing:

| Book | Pages | Verses per chapter | Total |
|---|---|---|---|
| Amos | 1298–1306 | 15, 16, 15, 13, 27, 14, 17, 14, 15 | 146 |
| Obadiah | 1307–1309 | 21 | 21 |
| Jonah | 1310–1313 | 16, 11, 10, 11 | 48 |
| Micah | 1315–1321 | 16, 13, 12, 14, 14, 16, 20 | 105 |
| Nahum | 1322–1325 | 14, 14, 19 | 47 |
| Habakkuk | 1326–1329 | 17, 20, 19 | 56 |
| Zephaniah | 1330–1334 | 18, 15, 20 | 53 |
| Haggai | 1335–1337 | 15, 23 | 38 |
| Zechariah | 1338–1350 | 17, 17, 10, 14, 11, 15, 14, 23, 17, 12, 17, 14, 9, 21 | 211 |
| Malachi | 1351–1356 | 14, 17, 18, 6 | 55 |

- **Numbering** follows the print: Jonah 2 is 1–11 (2:1 is 1:17 in many Bibles, and the other pairs below are the same way round), Micah 4:14 is 5:1, Nahum 2:1 is 1:15, Zechariah 2:1–4 is 1:18–21, and Malachi has 4 chapters (4:1–6 is 3:19–24 in the Hebrew).
- **Unnumbered lines**: the paragraph after Zechariah 1:6 and the sentence after the poetry in 2:8 are joined to the verse before them. The closing line of Habakkuk 3 (ഗായകനേതാവിന്, എന്റെ തന്ത്രീവാദ്യങ്ങളോടെ.) is joined to 3:19. സെലാ stays inside Habakkuk 3:3, 3:9 and 3:13.
- **Edited from the reading**: in this font ഷ്വ looks like ഷ്യ or ഷ, so the high priest's name in Haggai and Zechariah is typed ജോഷ്വ, as in the rest of the Bible. ദു:ഖ in Zechariah 12:10 is typed with the visarga (ദുഃഖ).
- **Kept as printed**: the unclosed quotes in Haggai 1:2 and 2:12 and in Zechariah 1:4, 2:6, 5:6 and 5:10. Haggai 2:4 സെരുബാബേൽ (elsewhere സെറുബാബേൽ), 1:1 and 2:1 ദാരിയൂസ് but 2:10 ദാരിയുസിന്റെ. Zephaniah 2:11 ദീപുകളെല്ലാം. Nahum 3:3 ആരുഢനാകുന്ന. Habakkuk 2:13 വ്യർഥതിനുവേണ്ടി. Zechariah 12:10–12 ദുഃഖാചരണം. Zechariah 14:10 പിന്നീംകവാടം.
- **Worth checking against the book**: Amos 1:5 ബഥേദനിൽനിന്ന്, 2:7 പുഴിയിൽ, 6:2 കല്നേ. Obadiah 5 കവരുന്നൂള്ളൂ, 19 ഫിലിസ്തൃയും. Micah 7:1 ആത്മാവ് (the photo looks like ആരമാവ്), 5:4–5 and 7:12 അസ്സ്റീരിയാ. Habakkuk 3:5 വസന്ത. Malachi 2:11 മ്ലേച്ഛമായവ, 2:17 അസഹൃപ്പെടുത്തി (usually അസഹ്യ). Zechariah 11:6 കഷണിക്കും, 7:7 നിവാസയിടവും, 14:13 കർത്തൃസംഭ്രാന്തി.

1 Samuel (`tools/sources/1SA/1.txt` … `31.txt`) is typed in full from photos of pages 327–368 (one photo per page; the photo of page 327 shows only the lower part, without the page number). Every verse is there: 1:28, 2:36, 3:21, 4:22, 5:12, 6:21, 7:17, 8:22, 9:27, 10:27, 11:15, 12:25, 13:23, 14:52, 15:35, 16:23, 17:58, 18:30, 19:24, 20:42, 21:16, 22:23, 23:28, 24:23, 25:44, 26:25, 27:12, 28:25, 29:11, 30:31, 31:13 (810 verses). The numbering follows the Hebrew division: the second half of 20:42 in many Bibles is 21:1 here, and 23:29 is 24:1 here. Hannah's song (2:1–10) is one line per verse; 15:22–23 and 16:12 have an unnumbered line where the print starts a new paragraph inside the verse. Kept as printed: 2:8 ധൂളിയിൽനിന്ന്എഴുന്നേല്പിക്കുന്നവൻ, 3:16 ending "ഇതാ, ഞാൻ" with no punctuation, 4:3 ഉടമ്പടിപ്പേടകം but 4:4–5 ഉടമ്പടിപേടകം, 15:5 വാഗ്വാദത്തിലേർപ്പെട്ടു, 16:1 ബേത്ലെഹംകാരനായ, 23:27 യാത്രയാകു, 24:1 എൻഗേദി but 24:2 ഏൻഗേദി.

Worth checking against the book (1 Samuel):
- 17:28–30, at the top of page 350, is out of focus: 17:29 "ഇത് ഒരു പ്രധാനകാര്യമല്ലേ?" was read from the letter shapes.
- Page 348 is soft at the top: 16:9 ഷമ്മായെയാണ്, 16:20 ഒരു ഓമർ അപ്പം.
- 21:8: the verse number is only a faint mark in a low-resolution photo (page 356).
- Words split across a page break were joined without a space where the print splits a word (3:1 അക്കാലത്ത്, 9:24, 13:3 സൈനികാസ്ഥാനം, 15:6, 20:41, 26:1, 26:20, 28:2, 30:23).

Joshua came with many pages missing, so only whole chapters are in the app. Joshua 1, 2, 7, 16, 17, 20 and 21 are complete (pages 259–261, 264–266, 276–278, 281–284), and Joshua 3 lacks only verse 17 (page 262 is missing). The typed parts of other chapters are kept in `tools/sources/JOS/partial/` (build-data ignores it; `…` marks where a page is missing), ready to be completed when the missing pages come: pages 262–263, 267–268, 270–272, 274–275, 279–280 and 285–286 are missing. So chapters 4, 5, 11, 14 and 23 are missing entirely. The partial ones are 6 (from 6:5), 8 (to 8:10), 9–10 (9:18–10:11), 12–13 (12:4–13:14), 15 (from 15:9), 18 (to 18:10), 19 (from 19:48), 22 (to 22:27) and 24 (from 24:8). Ruth: no photos yet.

Judges (`tools/sources/JDG/1.txt` … `21.txt`) is typed in full from photos of pages 290–320 (the photo of page 290 has the page number cut off; pages 299, 308 and 316–317 were typed twice, from both batches, and the two readings agree). Every verse is there: 1:36, 2:23, 3:31, 4:24, 5:31, 6:40, 7:25, 8:35, 9:57, 10:18, 11:40, 12:15, 13:25, 14:20, 15:20, 16:31, 17:13, 18:31, 19:30, 20:48, 21:25 (618 verses). The poems (Deborah's song 5:2–31, Jotham's fable 9:7–20, the riddles 14:14 and 14:18, Samson's songs 15:16 and 16:23–24) are one line per verse; 6:22 and 7:5 have an unnumbered line where the print starts a new paragraph inside the verse. Kept as printed: ദബോറാ / ദെബോറാ, ഹറോഷെത്ത് (4:2) / ഹറോഷേത്ത് (4:13), 6:11 ഒഫ്രായിൽ but 6:24 ഓഫ്രായിൽ, 10:6 മൊവാബ്, 11:32 ഏല്പ്പിക്കുകയും, 14:4 മാതാപിതാന്മാർ, 15:5 മുളമുതൽ, 16:22 മുളക്കാൻ, 16:24 നിഹിതരെ and 20:31 നിഹിതരായി, 20:10 ഗിബയാ, 20:15 എഴുനൂറുപേർ next to 20:16 എഴുന്നൂറ്.

Worth checking against the book (Judges):
- 8:32: the verse number covers the first letter; read as യോവാഷിന്റെ (as in 8:29), the print may show യാവാഷിന്റെ.
- 15:19 ഏൻ-ഹക്കോറേ (old-style ോ around ക്ക), 16:20 ഏഴുന്നേറ്റുപോകും (with ഏ), 9:29 the mark after പറഞ്ഞു (typed as a comma).
- Where a line break falls between two words the print does not show the space; joined: 3:1 പരീക്ഷിക്കാൻവേണ്ടി, 3:3 ബാൽഹെർമോൻമല, 7:22 അബൽമെഹോലവരെയും, 9:16 പ്രവൃത്തിഫലംപോലെ; kept apart: 7:5 മാറ്റി നിർത്തണം, 8:26 ആയിരത്തി എഴുന്നൂറു, 12:11 പത്തു വർഷം, 12:14 എട്ടു വർഷം.

Worth checking against the book (Joshua): 16:5 അഥ്റോത്ത് (could be അത്റോത്ത്); kept as printed: 2:22 കണ്ടത്താനായില്ല, 7:4 മൂവായിരിത്തോളംപേർ, 7:15 ഇസ്രയേലിൽ, 17:2 അബിയേര്യർ, and 21:9 ending with no full stop. Names printed with a visible chandrakkala keep a zero-width non-joiner (ആയ്‌, യാർമുത്‌രാജാവ്, ലാകീഷ്‌രാജാവ്).

The photos are not in the repository.

2 Samuel, 1 and 2 Kings, 1 and 2 Chronicles, Ezra and Nehemiah were typed in full the same way, one photo per page, with every page there:

| Book | Source files | Pages | Last verses | Verses |
|---|---|---|---|---|
| 2 Samuel | `tools/sources/2SA` | 369–403 | 1:27, 2:32, 3:39, 4:12, 5:25, 6:23, 7:29, 8:18, 9:13, 10:19, 11:27, 12:31, 13:39, 14:33, 15:37, 16:23, 17:29, 18:32, 19:44, 20:26, 21:22, 22:51, 23:39, 24:25 | 695 |
| 1 Kings | `1KI` | 405–444 | 1:53, 2:46, 3:28, 4:20, 5:32, 6:38, 7:51, 8:66, 9:28, 10:29, 11:43, 12:33, 13:34, 14:31, 15:34, 16:34, 17:24, 18:46, 19:21, 20:43, 21:29, 22:54 | 817 |
| 2 Kings | `2KI` | 445–481 | 1:18, 2:25, 3:27, 4:44, 5:27, 6:33, 7:20, 8:29, 9:37, 10:36, 11:20, 12:22, 13:25, 14:29, 15:38, 16:20, 17:41, 18:37, 19:37, 20:21, 21:26, 22:20, 23:37, 24:20, 25:30 | 719 |
| 1 Chronicles | `1CH` | 483–518 | 1:54, 2:55, 3:24, 4:43, 5:41, 6:66, 7:40, 8:40, 9:44, 10:14, 11:47, 12:41, 13:14, 14:17, 15:29, 16:43, 17:27, 18:17, 19:19, 20:8, 21:30, 22:19, 23:32, 24:31, 25:31, 26:32, 27:34, 28:21, 29:30 | 943 |
| 2 Chronicles | `2CH` | 519–561 | 1:18, 2:17, 3:17, 4:22, 5:14, 6:42, 7:22, 8:18, 9:31, 10:19, 11:23, 12:16, 13:23, 14:14, 15:19, 16:14, 17:19, 18:34, 19:11, 20:37, 21:20, 22:12, 23:21, 24:27, 25:28, 26:23, 27:9, 28:27, 29:36, 30:27, 31:21, 32:33, 33:25, 34:33, 35:27, 36:23 | 822 |
| Ezra | `EZR` | 563–574 | 1:11, 2:70, 3:13, 4:24, 5:17, 6:22, 7:28, 8:36, 9:15, 10:44 | 280 |
| Nehemiah | `NEH` | 576–593 | 1:11, 2:20, 3:38, 4:17, 5:19, 6:19, 7:72, 8:18, 9:37, 10:40, 11:36, 12:47, 13:31 | 405 |

The numbering follows the print's Hebrew division: 2 Samuel 18:33 elsewhere is 19:1 here; 1 Kings 4:21–34 is 5:1–14 and 5:1–18 is 5:15–32, and 22:43 is split (22:44 begins എങ്കിലും പൂജാഗിരികൾ); 2 Kings 11:21 is 12:1; 1 Chronicles 6:1–15 is 5:27–41 and 6:16–81 is 6:1–66, and 12:4 is split into 12:4–5; 2 Chronicles 2:1 is 1:18 and 14:1 is 13:23; Nehemiah 4:1–6 is 3:33–38 and 9:38 is 10:1, and 7:73 is 7:72 plus an unnumbered paragraph. The poems (2 Samuel 1:19–27, 3:33–34, 12:1–4, 22, 23:1–7; 2 Kings 19:21–28; 1 Chronicles 16:8–36; Nehemiah 9:5 onwards) and the printed name lists are one line per verse. Headings keep no parallel references.

Obvious misprints corrected: 2 Samuel 14:19 യജമാനായ → യജമാനനായ; 1 Kings 1:20 ഇസ്രായലിന്റെ → ഇസ്രായേലിന്റെ, 2:20 തിരസ്കരിക്കുകുകയില്ല → തിരസ്കരിക്കുകയില്ല; 2 Kings 15:6 ചെയ്തതൊക്കയും → ചെയ്തതൊക്കെയും, 20:3 വിശ്വസ്തയിലും → വിശ്വസ്തതയിലും, 23:4 കാവൽല്ക്കാരോടും → കാവല്ക്കാരോടും, 23:16 a gap inside പ്രഖ്യാപിച്ചിരുന്ന; 1 Chronicles 10:6 മൃന്നു → മൂന്നു, 12:12 എഴാമൻ → ഏഴാമൻ, 19:8 ദാവിദ് → ദാവീദ്, 27:8 ഇരൂപത്തിനാലായിരം → ഇരുപത്തിനാലായിരം; Ezra 2:26 അറന്നൂറ്റി… → അറുന്നൂറ്റിയിരുപത്തൊന്ന്, 6:7 ദേവലായനിർമാണത്തിൽ → ദേവാലയനിർമാണത്തിൽ, and a stray second "42" before the names in 10:43. Kept as printed, though they look like misprints: 1 Kings 21:22 നാബോത്തിന്റെ പുത്രൻ ജറോബോവാം (elsewhere നെബാത്തിന്റെ), 16:20 ദിനവൃത്താന്തപുസ്തത്തിൽ, 11:42 ഇസ്രായേൽമുഴുന്റെയുംമേൽ, 2 Kings 2:10 ദുഷ്കരയതാണ്, 3:7 മൊബാവിലേക്ക്, 2 Chronicles 1:12 ഉണ്ടാവുകയില്ലയില്ലാത്തതുമായ, 36:16 ശമിപ്പിക്കാനാവത്തവിധം, 1 Chronicles 25:3 (five names, "ആറുപേർ"). 2 Chronicles 36:11 gives Zedekiah's age as പതിനൊന്നു (most Bibles: 21), as printed. Names spelt differently in different places were kept (for example ബെൻഹദാദ് / ബൻഹദാദ്, അഹിഥോഫെൽ / അഹിതോഫെൽ, ലേവ്യർ / ലേവായർ). Names joined with a visible chandrakkala keep a zero-width non-joiner (ദാവീദ്‌രാജാവ്, സൈറസ്‌രാജാവ്).

Worth checking against the book:
- Blurred or faint: 2 Samuel 3:17–25 (page 373), 5:16 (verse number), 15:12, 17:9, 21:16, 23:8, 23:31 (names); 1 Kings 1:48, 18:3 ദൈവത്ത എറെ, 21:5 and 22:24 അരൂപി; 1 Chronicles 7:8, 9:4 and 9:8 (verse numbers), 27:13–21 (page 515, column edge cut), 29:3 (verse number); 2 Chronicles 29:12–14, 34:8–17 and 34:22–24 (names); Ezra 2:4 ഷെഫാത്യർ, 2:26, 8:2 ഇത്താമാര്യരിൽനിന്ന്.
- The long name lists in 1 Chronicles 1–3 (1:5–23, 2:42–55, 3:17–24).
- Words split at a line end, where the print does not show the space, were joined or spaced to match how the print writes them elsewhere (for example 2 Samuel 3:26 ബോർഹസ്സീറായിൽനിന്ന്, 2 Kings 19:24 ഉണക്കി കളഞ്ഞു, 1 Chronicles 29:2 അഞ്ജനവർണക്കല്ലുകൾ, Nehemiah 7:59 പൊക്കെരെത്ഹസ്ബായിമ്യർ).
- Paragraph breaks where a verse starts at the top of a column, which a photo cannot show (1 Kings 20:4, 22:4, 22:14, 22:48; Ezra 4:6; Nehemiah 13:15).

The photos are not in the repository.

Tobit, Judith and Esther were typed in full the same way, one photo per page, with every page there (the first page of Tobit and of Judith only partly in the photo; pages 608 and 628, the book introductions, were not photographed):

| Book | Source files | Pages | Last verses | Verses |
|---|---|---|---|---|
| Tobit | `tools/sources/TOB` | 594–607 | 1:22, 2:14, 3:17, 4:21, 5:23, 6:19, 7:17, 8:21, 9:6, 10:14, 11:19, 12:22, 13:18, 14:15 | 248 |
| Judith | `JDT` | 609–627 | 1:16, 2:28, 3:10, 4:15, 5:24, 6:21, 7:32, 8:36, 9:14, 10:23, 11:23, 12:20, 13:20, 14:19, 15:14, 16:25 | 340 |
| Esther | `EST` | 629–642 | 1:22, 2:23, 3:15, 4:17, 5:14, 6:14, 7:10, 8:17, 9:32, 10:13, 11:12, 12:6, 13:18, 14:19, 15:16, 16:24 | 272 |

Esther: the print has the Greek additions as chapters 11–16, placed inside the story: 11:2–12 and 12:1–6 before chapter 1, 13:1–7 after 3:13, 13:8–18 and 14 after 4:17, 15 after 5:2, 16 after 8:12, and 10:4–13 with 11:1 at the end. Each chapter file holds all of its chapter in verse order, so `13.txt` has both parts, and 11:1 stands before the heading and 11:2 in `11.txt`. The book list now gives Esther 16 chapters. The prayers in Tobit 3, 8 and 13 and Judith's song (16:1–17) are one line per verse; the prayers in Judith 9 and Esther 13–14 are printed as prose.

Obvious misprints corrected: Judith 14:11 പ്രഭാതമായപ്പാൾ → പ്രഭാതമായപ്പോൾ, 12:3 "അവളോടു പറഞ്ഞു." → "പറഞ്ഞു:", and a missing full stop at 16:15. Kept as printed: Tobit 14:4 "നീ മിദിയാനിലേക്കു പോവുക" (the story means Media, മേദിയാ, as in the same verse), 1:14 ഗബ്രിയാസിന്റെ സഹോദരൻ but 4:20 ഗബ്രിയാസിന്റെ പുത്രൻ, നിനെവ / നിനവേ next to നിനെവേ, 10:9 "പറഞ്ഞു." before the speech, 11:8 അവൻകണ്ണു; Judith 4:6 ബത്തൊമെസ്ത്തായിമിലും but 15:4 ബത്തോമസ്തായിം, 16:23 ബത്തുലിയായിൽ (elsewhere ബത്തൂലിയാ), 2:1 അസ്സീറിയരാജാവായ; Esther 15:9 ധൈര്യമായിരിക്കു, ഹമ്മെദാതാ / ഹമ്മെദാഥാ / ഹമ്മേദാഥാ, 2:5 യായീർ but 11:2 ജായീർ, 2:21 ബിഗ്താൻ, തെറെഷ് but 6:2 ബിഗ്താനാ, തെരെഷ്, പുരീം with a short u throughout.

Worth checking against the book:
- Tobit 10:13–14 (faded, read as ഭരമേല്പിക്കപ്പെട്ടവളെ) and Judith 14:15–19 (page 625 is soft; 14:18 വിഡ്ഢികളാക്കിയിരിക്കുന്നു).
- Readings that look odd but seem to be printed: Judith 2:19 പശ്ചിമഘട്ടത്തിലുള്ള, 2:28 വസിച്ചിരുന്നവരുടെയുംമേലും, 5:14 കാദെഷ്ബർണയ, 10:18 ഇളകിവശായി.
- Words split at a line end, where the print does not show the space: joined in Tobit 1:4 and 14:5 (തലമുറകൾക്കുംവേണ്ടി), Judith 16:5 തകിടംമറിച്ചു, 16:23 ബത്തുലിയായിൽവച്ചു, Esther 3:12 രാജമോതിരംകൊണ്ട്, 12:1 കാവൽനിന്നിരുന്ന; kept apart in Esther 16:24 അടുക്കാനാകാത്തതായി തീരുന്നത്.

The photos are not in the repository.

1 and 2 Maccabees were typed in full the same way, one photo per page, with every page there (the first page of each book only partly in the photo, from the heading down):

| Book | Source files | Pages | Last verses | Verses |
|---|---|---|---|---|
| 1 Maccabees | `tools/sources/1MA` | 643–680 | 1:64, 2:70, 3:60, 4:61, 5:68, 6:63, 7:50, 8:32, 9:73, 10:89, 11:74, 12:53, 13:53, 14:49, 15:41, 16:24 | 924 |
| 2 Maccabees | `2MA` | 681–707 | 1:36, 2:32, 3:40, 4:50, 5:27, 6:31, 7:42, 8:36, 9:29, 10:38, 11:38, 12:45, 13:26, 14:46, 15:39 | 555 |

Headings keep no parallel references. Obvious misprints corrected: 2 Maccabees 2:19 മഹാദേവാലത്തിന്റെ → മഹാദേവാലയത്തിന്റെ, 3:6 വിവധതലങ്ങളിൽ… → വിവിധതലങ്ങളിൽ…, 4:4 a missing space in മൂർച്ചകൂട്ടുന്നെന്നുംഓനിയാസ്, 12:2 a missing space after the dash, 1 Maccabees 9:47 a missing space after a full stop; the old-style സൈ്വ in 2 Maccabees 12:11–12 is typed സ്വൈര, as in the other books. Kept as printed: 1 Maccabees 5:28 ബൊസ്രാവഴിയിലേക്ക് (split over the page break as ബൊസ്രാവഴി / യിലേക്ക്), 5:36 കാസ്ഫോ മാക്കെദും, 9:20 ദുഖമാചരിച്ച്, 9:9 നമുക്കതിനു ഒട്ടും, 12:48 ടോളമിയാസിലുള്ളവർ (elsewhere ടോളമായിസ്), 14:18 പിച്ചള but 14:26 പിത്തള, ബത്സൂർ / ബേത്സൂർ / ബേത്ത്സൂർ, 7:37 അവിടത്തെ നാമത്തിൽ in a prayer to God; 2 Maccabees 1:21 നെഹമിയാ (elsewhere നെഹെമിയാ), 5:5 മെനെലാവുസ് next to മെനെലാവൂസ്, 5:8 കുറ്റരോപിതനാക്കപ്പെട്ട, 6:30 (the sentence seems to lack its opening words), 13:22 ഗ്രസിക്കുകയും, 14:17 പെട്ടന്നുള്ള, 14:29 നിർവത്തിയാക്കാനാവുമോ, 14:43 തള്ളിക്കയറിക്കൊണ്ടിരുപ്പോൾ, 15:17 പൗരുഷപൂർണതമായ. Names written with and without a space before രാജാവ് (ദമെത്രിയൂസ് രാജാവ് / ദമെത്രിയൂസ്‌രാജാവ്) are kept as printed; the joined ones with a visible chandrakkala keep a zero-width non-joiner.

Worth checking against the book:
- 1 Maccabees 5:26 കാസ്ഫോ മാക്കെദ് (no comma between the two towns at the line break), 2:37–40 (verse numbers faint in the inner margin), 9:44 കൂടെയുണ്ടായിരുന്നവരോടു (faint ū), 3:52 തൂത്തെറിയാൻ; 2 Maccabees 2:5 ധൂപപീഠവും (the ū looks short), 5:7 കഴിഞ്ഞുള്ളൂ, 10:7 തരുരോഹിണീചക്രങ്ങളാൽ, 12:22 വന്നുഭവിച്ചു (faint).
- Words split at a line end, where the print does not show the space: joined in 1 Maccabees 10:11 സീയോൻമലയും, 7:33 സീയോൻമലയിലേക്കു, 10:13 സ്വദേശത്തേക്കുമടങ്ങി, 8:8 ഇന്ത്യൻപ്രവിശ്യയും, 2 Maccabees 7:38 സഹോദരന്മാരുംവഴി, 7:39 കോപാവേശംപൂണ്ട; kept apart in 1 Maccabees 11:26 ചെയ്തതുപോലെ തന്നെ, 2 Maccabees 5:18 സെല്യൂക്കസ് രാജാവിനാൽ.
- Paragraph breaks where a verse starts at the left margin or the top of a column, which a photo cannot show (1 Maccabees 2:43, 8:3–10; 2 Maccabees 3:4, 4:4, 5:3, 7:12–19, 9:18, 9:23, 10:15, 10:23, 14:36, 15:31).

The photos are not in the repository.

Job (`tools/sources/JOB/1.txt` … `42.txt`) is typed from photos of pages 709–749, one photo per page (the photo of page 709 has the page number and the left edge cut off, the one of page 723 its page number); page 714 (6:4 from ദൈവത്തിന്റെ ഭീകരതകൾ to 6:30) came later with a second photo of page 713. Every verse is there: 1:22, 2:13, 3:26, 4:21, 5:27, 6:30, 7:21, 8:22, 9:35, 10:22, 11:20, 12:25, 13:28, 14:22, 15:35, 16:22, 17:16, 18:21, 19:29, 20:29, 21:34, 22:30, 23:17, 24:25, 25:6, 26:14, 27:23, 28:28, 29:25, 30:31, 31:40, 32:22, 33:33, 34:37, 35:16, 36:33, 37:24, 38:41, 39:30, 40:32, 41:26, 42:17 (1070 verses in 42 chapters). The numbering follows the Hebrew division: 40:25–32 here are 41:1–8 in many Bibles. The prose (1:1–2:12, 32:1–5, 42:7–17) is one line per paragraph and the speeches one line per verse; 1:14 has the messenger's words on an unnumbered line, and 31:40 ends with ജോബിന്റെ വാക്കുകൾ സമാപിച്ചു. Chapters 7, 10, 14, 17, 27, 30 and 37 have no heading in the print.

Obvious misprints corrected: 15:24 അവ് അവനെ → അവ അവനെ, 40:7 a space before the full stop; the old-style ൻെറ (32:6, 38:6) and കൺഠ with a chillu (31:30, 33:2) are typed ന്റെ and കണ്ഠ, as in the other books. Kept as printed: 2:11 ഷുവഹ്കാരൻ but 42:9 ഷൂവഹ്കാരനായ, 32:2 ബറകേലിന്റെ but 32:6 ബറാകേലിന്റെ, 16:2 സാന്ത്വകരാണ്, 21:4 അക്ഷമം ആകാതിരിക്കണം, 22:24 അയിര് next to 22:25 അയിർശേഖരവും, 24:23 സുരക്ഷിതത്വംനല്കുന്നു, 40:29 ഭൃത്യകൾക്കുവേണ്ടി, 42:12 ആയിരം ഏർ കന്നുകാലികളും, the questions ending in "!" in 11:7 and 13:25, 9:27, 12:9 and 40:25 ending with no punctuation, and 7:4 with an opening quote but no closing one.

Worth checking against the book (Job):
- 1:1–6: the left edge of page 709 is cut off; the first letters of those lines were read from the sense.
- Blurred or cut: 2:9–10, 3:12 (bottom line, എന്തിനായി തന്നു?), 5:5 കെണി, 7:11–13, 11:10–14, 13:7 തിന്മ, 13:18–21, 30:11 ഞാൺ / കടിഞ്ഞാൺ.
- Readings that look odd: 7:5 ചർമമാലിന്യവും (or ചർമ്മ…), 23:13 അദ്വിതീയനാണ് (or അദിതീയനാണ്) and തന്റെ സ്വത്വം, 32:8 അവൾ (twice).
- ു or ൂ is hard to tell in ‑ള്ളു / ‑ള്ളൂ and the imperatives: typed long in 1:15–19, 11:12, 15:15, 35:5, 42:5, short in 11:16, 27:17, 28:22, 29:18.
- Words split at a line end, where the print does not show the space: joined, for example, 3:26 വന്നുകൊണ്ടുമിരിക്കുന്നു, 4:7 നാശമടഞ്ഞിട്ടുള്ളത്, 12:18 അയവുചെയ്യുന്നു, 12:20 എടുത്തുകളയുന്നു, 16:13 വലയംചെയ്യുന്നു, 19:4 തെറ്റുചെയ്തെങ്കിൽത്തന്നെ, 31:18 വഴിനടത്തിയിട്ടുമുണ്ടല്ലോ, 37:3 അതിർത്തികൾവരെയും, 41:4 ശക്തിപ്രാഭവത്തെയും; kept apart 13:12 കളിമൺ പ്രതിരോധങ്ങൾപോലെ, 22:18 നല്ല വണ്ണം, 24:6 കാലാ പെറുക്കും, 31:15 ഉളവാക്കിയവൻ തന്നെയല്ലേ.

The photos are not in the repository.

Psalms (`tools/sources/PSA/1.txt` … `150.txt`) is typed from photos, one photo per page: Psalms 1–51 and 52:1 from 37 photos of pages 752–788, the rest from 64 photos of pages 789–861. The 64 photos were sent unordered (WhatsApp names IMG-20261029-WA0004 … WA0072); the page number on each was read to put them in order. Nine pages were not photographed: 792, 800, 815, 816, 824, 827, 843, 844 and 853. Four of them came later (4 photos, IMG-20261030-WA0003 … WA0006): page 815 (86:3 end – 87:7), 816 (Psalm 88 and 89:1 with its headings), 824 (Psalms 98, 99 and 100:1–2 with its headings) and 853 (136:15–26, Psalm 137 and 138:1–5 with its headings); Psalms 86–89, 98–100 and 136–138 are now complete. Page 792 came after that (IMG-20261030-WA0046, with a second photo of page 791, WA0047): Psalms 57 and 58 are now complete; 57:3 has സെലാ in the middle of the verse, as printed. So these are still missing:
- 69:2–23 (page 800): Psalm 69 has 1, the end of 23 (starting with "…") and 24–36.
- 103:5 – 104:6 (page 827): Psalm 103 is published with 1–4. Psalm 104 is published from verse 7, without its headings.
- 119:71–122 (pages 843–844).

The other psalms (52–68, 70–102, 105–118, 120–150) have every verse, with the standard verse counts. When a missing page comes, type the whole page and merge it with the published file (replace the "…" pieces with the whole verse). The numbering is the print's: the titles have no number, so verse 1 is the first line after the title (as in English Bibles), and Psalm 13 has 5 verses (13:5 holds what is 13:5–6 elsewhere). Each psalm starts with its bold heading as `##` and then its italic title (ഗായകനേതാവിന്. ദാവീദിന്റെ കീർത്തനം. …) as a second `##` line, so that verse 1 is only the verse; Psalms 1, 2, 10, 33 and 43 have no title. The book divisions ഒന്നാംപുസ്തകം (1-41), രണ്ടാംപുസ്തകം (42-72), മൂന്നാംപുസ്തകം (73-89), നാലാംപുസ്തകം (90-106) and അഞ്ചാംപുസ്തകം (107-150) are one more heading above Psalms 1, 42, 73, 90 and 107. The last three are printed with a space (മൂന്നാം പുസ്തകം); they are written joined, like the first two. One line per verse; സെലാ / ഹിഗ്ഗായോൻ സെലാ from the right margin end the verse (in 55:19 it stands in the middle of the verse, as printed). Psalm 119's Hebrew letters (ആലെഫ്, ബേത്, ഗിമ്മെൽ, …) are `##` headings before their verses; ആലെഫ് is in the title position, after the heading കർത്തൃനിയമകീർത്തനം. ഹല്ലെലൂ-യാഹ്! is part of the verse (e.g. 106:1, 111:1, 150:1). Titles end with a full stop only where the print has one (82, 78, 123 and 125 have none). Left out: the cross-references (സങ്കീ 53) after Psalm 14's heading and (സങ്കീ 14) after Psalm 53's.

Obvious misprints corrected: 44:1 a missing space after a comma, 19:11 a space before the semicolon; ദു:ഖ with a colon is typed ദുഃഖ (30:5, 35:12, 35:14). Kept as printed: 16:1 and 40:16 അങ്ങിൽ, 18:15 and 18:35 അങ്ങേ (for അങ്ങയുടെ), 19:9 കർതൃഭയം, 24:2 സമുദ്രങ്ങൾക്കുമീതെ next to പ്രവാഹങ്ങൾക്കുമീതേ, 24:7 രാജാവ് but 24:9 രാജാവു, 41:6 സ്വരുപിച്ച്, 49:18 നന്നായിചെയ്യുന്നു, 51:14 രക്തപാതകത്തിൽ നിന്ന്; 12:4 ending with no punctuation, 14:4 ending in "!", 2:6 and 41:8 with the full stop after the closing quote, and 17:3, 25:8 and 44:15 ending with a comma.

Worth checking against the book (Psalms):
- Blurred or cut: 3:3, 3:7, 7:6–9, 9:12 (end), 20:5 ആരവമുതിർക്കട്ടെ, 21:5 വലുതായിരുന്നു (or വലുതായിരിക്കുന്നു), 27:9–11, 34:22 പരിത്രാണംചെയ്യുന്നു (right edge cut), 35:2, 49:8–9, 50:10, 51:3 (comma or semicolon after ഞാനറിയുന്നു), the end of Psalm 41's title.
- 19:9 has no visible verse number; [9] is put at കർതൃഭയം by the sense.
- Readings that look odd: 7:9 പ്രതിഷ്ഠനല്കുകയും (perhaps പ്രതിഷ്ഠ നല്കുകയും), 33:5 typed കാരുണ്യംകൊണ്ട് where the print looks like കാരുണ്യകൊണ്ട്, 37:8 ഉതകുകയുള്ളൂ (ു or ൂ).
- Psalms 52–150, kept as printed but possibly misprints: 85:9 നിർശ്ചയമായും, 107:42 ദുഷ്ടയെല്ലാം, 115:1 കരുണ്യത്തെയും, 141:3 സൂക്ഷമുണ്ടായിരിക്കണമേ, 141:6 അക്കുട്ടർ (73:11 അക്കൂട്ടർ), 146:7 സ്വതന്ത്രനാക്കുന്നവനാണ്, 149:7 ജനപദങ്ങളല്ലാത്തവർക്ക്, 119:139 നിന്റെ വചനങ്ങൾ (elsewhere അങ്ങയുടെ), 119:41 അവ, 115:10 അവരുടെ സഹായവും, 115:15 കർത്താവിന്, 89:51 അങ്ങയുടെ ശത്രുക്കൾ അവരെ, 104:25 അതീവം, 123:1 അങ്ങിലേക്കു, 123:2 അവിടത്തെപക്കലേക്ക്; കർത്തൻ / കർത്തനേ / കർത്തനെ (89:8, 115:17–18, 118:18–19, 122:4, 130:3, 150:6) and 148:14 പ്രേഷ്ഠജനമായ are as printed.
- Psalms 52–150, uncertain readings: Psalm 119's letter headings ദ്സയിൻ (before 49, italic, hard to read), ഥേത് (before 65; or ടേത്), റ്റ്സാദേ (before 137); 53:1 the full stop after പറയുന്നു (blurred); 59:10 കാരുണ്യമായ; 63:11 the semicolon after സന്തോഷിക്കും (cut at the page edge); 109:9 has no visible verse number ([9] put at അവന്റെ മക്കൾ by the sense); a stray "!" right of 100:4 left out. The spelling ഹല്ലെലൂ-യാഹ് (ൂ) is how most pages were read; one page looked like ഹല്ലെലു.
- Pages 815, 816, 824 and 853: 88:6 typed അധോലോകങ്ങളുടെ (the print may read അധോലാകങ്ങളുടെ); 137:3 the semicolon after ആവശ്യപ്പെട്ടു (or a colon); 138:2 ends with no full stop, as printed.
- Words split at a line end: joined, for example, 21:12 വില്ലുകുലച്ച്, 33:22 കാത്തിരിക്കുന്നപോലെതന്നെ, 35:24 ന്യായംവിധിക്കണമേ (as 26:1), 38:6 കഴിഞ്ഞുകൂടുന്നു, 39:12 മൗനമവലംബിക്കരുതേ, 40:6 തുറന്നുതന്നു, 41:2 ദീർഘായുസ്സുള്ളവനാക്കുകയും; kept apart 39:1 കാത്തു സൂക്ഷിക്കും, 49:15 പരിത്രാണം ചെയ്യും.

Proverbs (`tools/sources/PRO/1.txt` … `31.txt`) is typed from 34 photos, one per page, of pages 863–896 (WhatsApp names IMG-20261030-WA0007 … WA0040, sent in a folder named പ്രഭാഷകൻ but showing സുഭാഷിതങ്ങൾ). They were sent unordered and put in order by the printed page number. No page is missing: all 31 chapters have every verse, with the standard verse counts (915 verses). The section headings are `##` lines; the heading before 10:1 is printed with its range, സോളമന്റെ സുഭാഷിതങ്ങൾ (10,1-22,16), and typed without it. One line per verse; footnote letters and the footnotes are left out. Obvious misprints corrected: 1:24 has no full stop at the end, 12:7 is printed "ഇല്ലാതാകുന്നു.;". A second, independent reading of the photos (2026-10-30) agreed with the typed text apart from 8:6 തുറവ, 12:19 (ends with ";") and 17:10 ഉള്ളിൽതട്ടുന്നതാണ്, which now follow the print.

Obvious misprints corrected: 12:7 ഇല്ലാതാകുന്നു.; → ഇല്ലാതാകുന്നു;. Kept as printed: 21:9 മിദിയാൻകാരുടെ സ്ത്രീയെയും (with a footnote), 27:10 വിപത്ദിനത്തിൽ, 27:27 ഭൃത്യകൾക്ക്, 30:15 കന്നട്ടയ്ക്കു, 31:19 തക്ലി, 11:9 ലൗകായതികൻ, 25:16 ആവശ്യത്തിനു കുടിക്കുക, the heading ലമുവേലിന്റെ സൂക്തങ്ങൾ before 31:1 (the verses have ലെമുവേൽ), 5:21 നേരേ next to 3:6 നേരെ; 6:23 with no punctuation after ദീപ്തിയും, 17:26 ending in ";", 24:4 ending in ",".

Worth checking against the book (Proverbs):
- Cut or blurred: 28:4 the mark after കീർത്തിക്കുന്നു is lost at the page edge (typed ";"); 2:8 the end of the line is on the page curl (no punctuation typed); 12:19 and 14:17 the final mark is faint (typed "."); 12:24 the full stop after ഭരണംനടത്തും (or a semicolon); 26:23 ഹൃദയം (the ം is smudged); 1:24 the full stop at the edge.
- The headings before 6:20 (അജ്ഞാനത്തിന്റെ വശീകരണം) and 5:1 (അജ്ഞാനം നിരാകരിക്കുക).
- Words split at a line end, joined: 6:26 അമൂല്യജീവനെ, 6:27 കൊണ്ടുനടക്കാനാകുമോ, 7:2 കൺമണിപോലെയായിരിക്കട്ടെ, 8:22 മുന്നേതന്നെ, 8:24 ജലനിബിഡമാകാതിരുന്നപ്പോൾത്തന്നെ, 17:27 പ്രശാന്തചൈതന്യമുള്ളവനാണ്, 21:9 ഒത്തുവാസഭവനത്തെയുംകാൾ, 21:20 അമൂല്യനിധിശേഖരവും, 25:3 അഗാധതകൊണ്ട്, 28:3 കുത്തൊഴുക്കുമഴപോലെയാണ്; kept apart 4:1 ശ്രദ്ധ നല്കുവിൻ, 4:13 വേണ്ടെന്നു വയ്ക്കരുത്, 6:21 സദാ ബന്ധിച്ചുകൊള്ളുക, 6:30 അവജ്ഞ തോന്നില്ല, 10:18 മറച്ചു വയ്ക്കുന്നു, 11:13 ഗോപ്യമായി വയ്ക്കുന്നു, 23:16 സത്യസന്ധമായവ മൊഴിയുമ്പോൾ.

The photos are not in the repository.

Ecclesiastes, Song of Songs and Wisdom (`tools/sources/ECC/`, `SNG/`, `WIS/`) are typed from WhatsApp photos of 2026-10-31, one per page, sent in folders named സഭാപ്രസംഗകൻ (IMG-20261031-WA0002 … WA0011, pages 898–907), ഉത്തമഗീതം (WA0012 … WA0019, pages 908–915) and ജ്ഞാനം (WA0020 … WA0044, pages 917–941). They were put in order by the printed page number; the photo of page 908 is cropped so its number doesn't show, and page 916 (the introduction to Wisdom) wasn't sent. No page is missing: every chapter has all its verses (Ecclesiastes 222, Song of Songs 117, Wisdom 435). The print numbers Ecclesiastes 4–5 the Hebrew way (4:17 is ദേവാലയത്തിലേക്കു പോകുമ്പോൾ…, so 17 and 19 verses) and the Song with 12 verses in chapter 6 and 14 in chapter 7. One line per verse; footnote letters, footnotes and cross-references are left out. In the Song the speaker labels (മണവാട്ടി:, മണവാളൻ:, തോഴിമാർ:, സഹോദരന്മാർ:) are `##` lines with their colon; where one falls inside a verse (2:10, 5:2, 8:5) the rest of the verse follows on a new line without a verse number.

Worth checking against the book (Ecclesiastes, Song of Songs, Wisdom):
- Uncertain readings: Ecclesiastes 7:14 മറ്റതും (on the page curl; perhaps മറ്റേതും), 5:15 സഖ്യവും; cut at the right edge and completed from the visible letters: 1:13 വ്യഗ്രതപ്പെടുകയെന്നത്, 6:10, 6:12, 8:3, 8:15, 9:1 (comma or full stop after മുമ്പിലുള്ളതൊന്നും), 9:3, 9:5. Wisdom 15:2–3 and 11:9 (semicolons at the page curl), 1:8 (full stop).
- Kept as printed, possibly misprints: Wisdom 5:10 ചരിക്കുന്നതിന്റ, 7:17 അസ്തിത്വമുള്ളവയക്കുറിച്ചുള്ള, 16:3 ദാരിദ്യം (16:4 ദാരിദ്ര്യം), 18:15 ഒരോരുത്തരും, 17:1 മഹത്തമവും, 16:18 അഗ്നിജ്ജ്വാല (19:21 അഗ്നിജ്വാല), അമർത്യത / അമർത്ത്യത and നേരേ / നേരെ mixed. Song 4:15 ലബനോനിൽ and 5:15 ലബനോൻപോലെ (elsewhere ലെബനോൻ), 4:14 മീറായും (5:1 മീറയും), 3:10 ചാര്, 5:15 കുറകുകൾ, 7:5 ബത്റബ്ബീം; 2:8 ends without punctuation. Ecclesiastes 3:11 അന്തഃരംഗത്തിൽ, 7:1 സത്പേര് മേല്ത്തരം, ആര് with virama (3:22, 7:24, 8:1, 8:7, 10:14).
- Words split at a line end, joined: Ecclesiastes 1:11 അങ്ങനെതന്നെ, 2:16 ശാശ്വതസ്മരണയില്ല, 4:15 രണ്ടാംസ്ഥാനക്കാരനായ, 5:11 നിദ്രാവിശ്രമം, 9:12 തങ്ങളുടെമേൽ, 10:20 കൊണ്ടുനടക്കും; Song 1:7 ആട്ടിൻകൂട്ടങ്ങൾക്കരികേ, 2:3 ആപ്പിൾമരംപോലെയാണ്, 2:4 കൊണ്ടുവന്നു, 2:12 വന്നുചേർന്നു, 5:2 തുറന്നുതരുക, 5:6 കടന്നുപോയി, 5:13 സുഗന്ധദ്രവ്യത്തടംപോലെയാണ്, 7:2 രത്നഭൂഷണംപോലെയാണ്, 7:9 മുന്തിരിക്കുലകൾപോലെയായിരിക്കട്ടെ, ആപ്പിളുകളുടേതുപോലെയും; Wisdom 2:6 വിശിഷ്ടവസ്തുക്കൾ, 4:18 പരിഹസിച്ചുചിരിക്കും, 12:7 കുടിയേറ്റസ്ഥലമാക്കിത്തീരാൻ, 12:24 വഴിതെറ്റിനടന്നു, 13:13 കൊത്തുപണിചെയ്ത്, 16:20 പ്രദാനംചെയ്തു, 18:15 സർവശക്തവചനം; kept apart Ecclesiastes 1:13 പര്യവേക്ഷണം ചെയ്യാനും, Wisdom 2:19 പരിശോധിക്കുന്നതിനും വേണ്ടി, 3:14 പ്രത്യേക കൃപയും, 7:17 യഥാർഥ അറിവ്, 16:3 നുകരാനിടയാകുന്നതിനും വേണ്ടിയായിരുന്നു.

These photos are not in the repository either.

Sirach 1–51 (`tools/sources/SIR/1.txt` … `51.txt`) is typed from WhatsApp photos of 2026-11-04, one per page, sent in a folder named പ്രഭാഷകൻ (IMG-20261104-WA0000 … WA0055, pages 943–997; the three IMG-20261103 photos in that folder are spreadsheet screenshots, not pages). They were sent unordered and put in order by the printed page number; the photos of pages 988 and 990 are cropped so their numbers don't show, and page 975 was sent twice (both typings agreed). The rest of 43:28, 43:29–33 and chapters 44–51 (pages 998–1010) are typed from a second set of photos of 2026-11-05 in a folder named പ്രഭാഷകൻ 1 (IMG-20261105-WA0001 … WA0013, unordered, one per page, none missing), so Sirach is complete. The prologue (മുഖവുര, page 943) is typed in `tools/sources/SIR/prologue.txt`, which build-data doesn't read: the app has no place for text before verse 1. One line per verse; footnote letters, footnotes and cross-references are left out.
- The print follows the Greek numbering and leaves out these verse numbers: 1:5, 7, 21; 3:19, 25; 10:21; 11:15–16; 13:14; 16:15–16; 17:5, 9, 16, 18, 21; 18:3; 19:18–19, 21; 22:7–8; 24:18, 24; 25:12; 26:19–27. The footnote on page 975 prints 26:19–27 in small type ("found only in some manuscripts"); they are not in the text.

Worth checking against the book (Sirach):
- Uncertain readings at the page curl or edge: 4:2 (end of the line; typed ക്ഷോഭിപ്പിക്കരുത്.), 20:28 കുന്നുകൂട്ടും, 23:19 നിരീക്ഷിച്ച്, 31:13 സൃഷ്ടിക്കപ്പെട്ട, 31:14 കൈനീട്ടരുത്, 34:16 അവിടന്നുതന്നെ, 40:30 നിർല്ലജ്ജന്റെ, 33:6 (end), 2:12–15 (blurred near the spine), 2:16 (";" or ":" after അന്വേഷിക്കും), 24:30 (final full stop). In the prologue the king's name എവുഎർഗെത്തെസ് and സമയംചെലവഴിച്ചപ്പോൾ.
- Kept as printed, possibly misprints: 8:15 വിഢിത്തത്താൽ, 20:6 and 38:21 end with a colon, 22:17 മിനുസ്സമുള്ള, 23:9 ദുസ്തഴക്കമരുത്, 23:15 നിന്ദവചനങ്ങൾ, 25:21 അഭിവാഞ്ഛയരുത്, 27:27 starts ചെയ്യുന്നവനിലേക്കുതന്നെ (a word seems to be missing before it), 28:6 a full stop after വിരാമമിടാനും, 34:17 ends without a full stop, 37:19 വിദഗ്ദനാണ്, 37:26 and 40:27 end with a comma, 39:2 ഊഴ്ന്നിറങ്ങുകയും, 39:30 ends without punctuation, 36:15 നൽകണമേ (elsewhere നല്കു…).
- Words split at a line end, joined: for example 6:32 ശിക്ഷണവിധേയനാകും, 27:2 ഉരച്ചുചേർക്കപ്പെടും, 27:6 മനുഷ്യഹൃദയങ്ങളെയും, 33:24 വിഭജിച്ചുകൊടുക്കുക; kept apart 21:12 ശിക്ഷണ വിധേയനാക്കാനാകില്ല, 26:12 ജലാശയത്തിൽ നിന്നും, 33:17 ചക്കു നിറച്ചു, 43:1 നിർമല വിതാനമാണ്.
- Chapters 44–51: uncertain at the blurred or curled page edge 44:3 അധീശത്വം, 45:20 ആദ്യത്തവകൊണ്ട് … അപ്പം (the last line of page 1000), 48:9 ആഗ്നേയാശ്വങ്ങളുടെ, 49:1 പരിമളകലർത്തുകാരന്റെ, 45:7 (final full stop), 46:8 രക്ഷിക്കപ്പെട്ടുള്ളൂ, and line-end punctuation in the right columns of pages 998, 1002 and 1004 (44:5–17, 46:19–47:1, 48:5–13). Kept as printed: 45:8 അധികാരഅടയാളങ്ങളാൽ, 45:15 and 46:13 അഭിഷേചിക്കുകയും, 48:1 ഏലിയ, 51:11 ചെയ്യണമേ; 49:7 starts at ജറെമിയാ പ്രവചിച്ചതുപോലെതന്നെ, where the print puts the number. Kept apart 45:23 ആത്മാവേശ നന്മയാൽ, 47:8 സ്തുതി പാടുകയും, 51:26 സമീപത്തു തന്നെയുണ്ട്; joined 46:18 ഫിലിസ്ത്യഭരണാധികാരികളെയും, 49:11 മുദ്രമോതിരംപോലെയായിരുന്നു, 50:26 മൂഢജനവും.

These photos are not in the repository either.

Isaiah 1:1–40:17 (`tools/sources/ISA/1.txt` … `40.txt`) is typed from WhatsApp photos of 2026-11-05 in a folder named ഏശയ്യാ (IMG-20261105-WA0014 … WA0058, pages 1012–1056, unordered, one per page, none missing or doubled; the introduction page wasn't sent). Page 1057 onwards wasn't sent, so 40:17 stops at ഇല്ലായ്മപോലെയാണ്; and 40:18–31 and chapters 41–66 are missing. Poetry is one line per verse, prose (e.g. 6–8, 20, 36–39) one line per paragraph; in 6 and 37:22 the poem that follows a prose paragraph stays with its verse. The print follows the Hebrew numbering: 8 has 23 verses and 9 starts at അന്ധകാരത്തിൽ ചരിച്ചിരുന്ന ജനം (9:1–20). The parallel references printed with the headings of 36–39 (2 രാജാ …) are left out, like the footnotes and cross-references. Old-style ൻെറ is typed ന്റെ.

Worth checking against the book (Isaiah):
- Blurred photos: page 1016 (upper half: 3:25–26, 4:1, 5:1–4; 3:26 ബലാല്ക്കാരത്തിന്) and page 1038 (top lines: 24:18–20 വിറകൊണ്ടു, നിശ്ശേഷം, ഛിന്നഭിന്നമായി, പ്രകമ്പനംകൊണ്ടു, and 25:4–5). On page 1014 the 3:1 lines are at the page curl (നാഥൻ, താങ്ങും). Unclear letters: 15:9 അറ്യേയിൽനിന്നും, 15:5 എഗ്ളാത്ത്, 21:16 കൂലിക്കാരുടെ, 10:31 മാദ്മെനാ, 2:19 മുമ്പിൽ, മൺപോടുകളിലും.
- Kept as printed, possibly misprints: 8:11 പരീശിലിപ്പിക്കുകയും, 14:27 നിശ്ചയിച്ചയിച്ചിരിക്കുന്നു, 16:8 അവളുടെ ശാഖകൾ, 22:9 ജലം നീ സംഭരിച്ചു, 23:15 ടയറിനു, 24:5 കൽപന, 3:3 അർദ്ധശതാധിപൻ, 30:12 ഇസ്രയേലിന്റെ, 31:4 ഇടയൻമാർ, 33:19 ഗർവിഷ്ടരായ, 34:9 അവരുടെ അരുവികൾ, 36:3 ഏലിയാക്കീമും (36:11 എലിയാക്കിമും), 36:22 യോവാബും, 37:27 പച്ചപുല്ലും, 16:7 കിർഹാറെസെത്തിലെ (16:11 കീർഹേരസിനെ), the heading before 18 എത്യോപ്യയ്ക്കെതിരേ (18:1 എത്യോപ്യായിലെ), 20:4 അസ്സീറിയാ രാജാവ്.
- Words split at a line end were joined where the next line continues the word; doubtful ones include 40:3 വിശാലവീഥി and 40:2 കർത്തൃകരത്തിൽനിന്ന്.

The rest of 40:17, 40:18–31 and chapters 41–66 (`41.txt` … `66.txt`) are typed from a second set of photos of 2026-11-07 in a folder named ഏശയ്യാ ബാലൻസ് (IMG-20261107-WA0000 … WA0033, pages 1057–1090, unordered, one per page, none missing or doubled), so Isaiah is complete. A heading printed above a chapter numeral opens that chapter.

Worth checking against the book (Isaiah 40–66):
- Kept as printed, possibly misprints: 41:27 ജറുസലേമിലേമിന്, 46:5 ഞങ്ങൾ തുല്യരാകാനുമായി, 52:5 അധരമായുള്ളത്, 59:18 ends with "നല്കും -", 63:13 a closing ’ with no opening quote, 44:3 അരുവികളും’ (no opening quote), 66:7 ജന്മംനല്കും, 65:19 a colon where a semicolon is expected, 44:4 no full stop after വളരും; spacing 49:26 പുതുവീഞ്ഞു കൊണ്ടെന്നപോലെ, 50:2 ചത്തുപോകുകയുംചെയ്യും, 43:12 ഞാൻ തന്നെയാണു. The running head of page 1068 says 48 – 49 although the page holds 47–48.
- Uncertain at a blurred or curled page edge: 53:3 കണ്ടവർ (first word of page 1075), 41:4 ചെയ്തതാർ?, 44:17 അങ്ങാണല്ലോ, 45:1–2 (സൈറസിനോട്. full stop or comma, ഒടിക്കുകയും ചെയ്യും.), 63:19 the final "!", 65:7 (no punctuation readable after the last word of page 1087), and line-end punctuation in 42:19, 43:17, 48:6, 48:8, 48:20, 49:15, 53:2. In 56:1 a small mark like ‘ before കർത്താവ് (no closing quote) is left out.

Jeremiah (`tools/sources/JER/1.txt` … `52.txt`) is typed from WhatsApp photos of 2026-11-07 in a folder named ജറെമിയാ (IMG-20261107-WA0038 … WA0112, 64 photos of pages 1092–1168, unordered, one per page; page 1129 was sent twice (WA0077, WA0100) and both typings agreed; no introduction page). Page 1096 (the rest of 3:23, 3:24–25, 4:1–13 and the start of 4:14) came later, on 2026-11-07, as WA0114 (WA0116 is a crop of its top left, 3:23–25), and is typed in too; uncertain there: 4:4 യൂദാക്കാരേ (long or short vowel), 4:6 the semicolon after സുരക്ഷ തേടുവിൻ, 4:14 the final full stop (bottom edge of the photo). Prose is one line per paragraph, a new paragraph only where the print leaves extra space; a poem inside a prose verse (e.g. 2:5, 10:2, 10:7, 15:2, 22:6, 49:28, 49:35) is a line of its own without a verse number, so it stays with its verse. The print numbers 8:1–22 and 9:1–26 (not the Hebrew 8:23 / 9:25). The parallel references printed with the headings of 52 (2 രാജാ …) are left out, like the footnotes and cross-references.

On 2026-11-08 eleven more photos came in the same folder (IMG-20261108-WA0002 … WA0012): pages 1104, 1111, 1122, 1132, 1136, 1143, 1153, 1158, 1159, 1163 and 1169. They are typed in: 8:12 (end)–22 and 9:1–5, 13:22 (end)–27 and 14:1–12, 22:14 (end)–30 and the heading and start of 23:1, 29:20 (end)–32 and 30:1–6 (start), 31:28–40 and 32:1–4 (start), 36:10–31 (start), 44:27 (end)–30, all of 45 and 46:1–9 (start), 48:45 (end)–47 and 49:1–24, 50:33–45 (start), 52:25–34. 31:27 and 52:24 were already complete (the next page starts with a new verse); 36:9 and 50:32 only lacked their final full stop.

**Pages still not sent** (Jeremiah is incomplete until they are typed):
- 1105: 9:6–20 and the start of 9:21 (which resumes at അതു നമ്മുടെ കോട്ടകളിൽ). 9:5 ends with a full stop at the bottom of page 1104 (…വ്യാജം പറയാൻ പഠിപ്പിച്ചു.) but may go on at the top of 1105.
- 1110: the rest of 13:5, 13:6–21 and the start of 13:22 (which resumes at നിന്റെ അങ്കികൾ മാറ്റപ്പെട്ട്).
- 1157: the rest of 48:27, 48:28–44 and the start of 48:45 (which resumes at കാരണം, ഹെഷ്ബോണിൽനിന്ന്).

Worth checking against the book (Jeremiah):
- No verse number printed: 11:2 (verse 1 runs on into ഈ ഉടമ്പടിയുടെ വാക്കുകൾ നീ കേൾക്കുക), and 2:22, where [22] is put before കാരത്തിൽ കഴുകിയാലും.
- Kept as printed, possibly misprints: 5:29 ചെയ്യേണ്ടന്നോ, 23:3 തിരിയെകൊണ്ടുവരും, 23:38 നിങ്ങൾപറയരുത്, 25:9 ബിഭത്സ, 25:13 ജറെമിയ, 26:3 ഒരോരുത്തനും, 34:14 ചെവിചായിക്കുകയോ, 40:1 വിട്ടയയച്ചതിനുശേഷം, 40:8 and 41:12 ഇഷ്മായേൽ (elsewhere ഇസ്മായേൽ), 40:8 കറേയായുടെ, 52:20 എന്നി വസ്തുക്കളുടെ, 52:31 എവിൽമെറോദാക്ക് ഭരണവർഷം (a word seems to be missing), 36:12 എലിഷാമ (elsewhere എലിഷാമാ), 36:14 ഷെലേമിയാ and 36:26 ഷെലെമിയാ, 29:21 and 32:3 ബാബിലോൺ രാജാവ് with a space; 32:43 an opening quote with no closing one.
- Uncertain readings: 3:2 പീഡിപ്പിക്കപ്പെടാത്തത്, 6:1 ബത്ഹാഖെരമിനുമേൽ, 6:28–7:3 (blurred top of the right column of page 1101), 7:30 യഹൂദ്യർ and അവിടെ (curled corner), 10:15 അവജ്ഞാനിർമിതി, 25:4 അടുത്തേക്ക്, 33:21 തകർക്കപ്പെടുകയുള്ളൂ, 40:8 മക്കാത്ത്യനായ, 43:4 പടത്തലവന്മാരാരും, 47:6 മടങ്ങൂ, വിശ്രമിക്കൂ, നിശ്ചലമാകൂ (long or short vowel), 48:27 നീ (curled corner), 51:1 ലേബ്ഖാമായ്; from the 2026-11-08 photos (lower resolution, about 780 px wide): 31:38 ഹനാനേൽഗോപുരം, 36:26 യറഹ്മേലിനോടും, 44:28 the semicolon after മടങ്ങിപ്പോകും, and എതിരേ / എതിരെ in 8:14, 9:4 and 14:7 (typed എതിരേ like the rest of the book); words broken at a line end and joined: 36:18 അവൻതന്നെ, 50:43 തീവ്രവേദനതന്നെ.
- Words split between two pages, joined: 2:23 വഴിയിൽ, 3:7 തിരിച്ചുവരുമെന്ന്, 19:12 പോലെയാക്കാനായി, 26:4 ശ്രവിക്കുകയില്ലെങ്കിൽ, 33:3 വിളിച്ചപേക്ഷിക്കുക, 34:14 അന്ത്യത്തിൽ, 39:7 ബാബിലോണിലേക്കു, 44:11 നിശ്ചയിച്ചിരിക്കുന്നു, 14:12 പകർച്ചവ്യാധികളാലും, 32:4 രക്ഷപ്പെടുകയില്ല, 36:31 സന്തതിയെയും, 44:27 നിങ്ങളുടെമേൽ. Line-broken words inside a page were joined where the next line continues the word; the doubtful ones are in the typing notes, not listed here.

These photos are not in the repository either.

Lamentations 1–5 (`tools/sources/LAM/1.txt` … `5.txt`) is typed from WhatsApp photos of 2026-11-15 in a folder named വിലാപങ്ങൾ (IMG-20261115-WA0007 … WA0014, pages 1171–1178, unordered, one per page, none missing or doubled; no introduction page). Every chapter has all its verses (22, 22, 66, 22, 22). The print has no section headings. The poem lines are joined into one line per verse; footnote letters and footnotes are left out.

Worth checking against the book (Lamentations):
- Kept as printed, possibly misprints: 1:12 a full stop (not a comma) after പതിപ്പിക്കപ്പെട്ട and after ഏല്പിച്ച; 3:38 നന്മയല്ലാതെ തിന്മകൾ പുറപ്പെടുന്നില്ല; 2:21 നിലംപറ്റി കിടക്കുന്നു with a space; 4:20 the full stop after the closing quote (ജീവിക്കും’.); 3:56 നിലവിളിക്കെതിരെ (elsewhere എതിരേ).
- Uncertain at the curled right edge: 1:21 the mark after കേട്ടു (typed ;), 1:22 ഏറെയാണ്; and 5:13–15 / 5:20 line-end punctuation.
- Words split at a line end, joined: 1:3 അടിമത്തംമൂലവും, 1:6 മാനുകളെപ്പോലെയായി, 1:7 നാശത്തെപ്രതി, 1:8 അവഹേളനാപാത്രമായിത്തീർന്നു, 1:14 കൂട്ടിയിണക്കപ്പെട്ടു, 2:6 മുന്തിരിത്തോപ്പുപോലെ, 2:7 ശത്രുകരത്തിന്, സമാഗമദിനംപോലെ, 2:9 നിയമരഹിതരായ, 2:22 ഓടിരക്ഷപ്പെടുന്നവനോ, 3:11 തെറ്റിച്ചുകൊണ്ടുപോയി, 3:21 കൊണ്ടുവന്ന്, 3:22 കെട്ടുപോകുന്നില്ല, 3:30 ചെകിടുകൊടുക്കട്ടെ, 3:36 അട്ടിമറിക്കാനും, 4:3 ഒട്ടകപ്പക്ഷിയെപ്പോലെയായിരിക്കുന്നു; kept apart 1:11 ആഹാരത്തിനു വേണ്ടി, 2:13 ഉറപ്പു തരും.

These photos are not in the repository either.

Baruch 1–6 (`tools/sources/BAR/1.txt` … `6.txt`) is typed from WhatsApp photos of 2026-11-15 in a folder named ബാറൂക്ക് (IMG-20261115-WA0015 … WA0023, pages 1180–1188, unordered, one per page, none missing or doubled; no introduction page). Every chapter has all its verses (22, 35, 38, 37, 9, 72). Prose is one line per paragraph, a new paragraph only where the print leaves extra space. Chapter 6 is the Letter of Jeremiah: its heading (ജറെമിയായുടെ ലേഖനം) and the unnumbered paragraph before verse 1 (ബാബിലോൺ രാജാവ് അടിമകളാക്കി … സന്ദേശമായിരുന്നു അത്.) are both `##` lines, like a psalm title. Footnote letters, footnotes and cross-references are left out.

Worth checking against the book (Baruch):
- Uncertain at the curled page edge: 1:21 സകല വചനങ്ങളുമനുസരിച്ചുള്ള (the end of page 1180 is bent away; 1181 resumes at നുസരിച്ചുള്ള), 1:13 ഞങ്ങളിൽനിന്നു, 2:19 കാരുണ്യയാചന, and the left edge of page 1183 (3:13–18, 3:19–28), where the first letters of each line are on the curl but readable.
- Kept as printed, possibly misprints: 4:33 ദുഖിതയാകും (no visarga), 6:45 സ്വർണപ്പണിക്കരാലുമാണ്, 6:56 പരിഗണിക്കുകയയോ, 6:12 ന്യായാധിപനെപോലെ, 6:31 അടിയന്തിരത്തിൽ, 6:50 എല്ലാജനതകൾക്കും, 3:9 ആർജ്ജിക്കാൻ; 6:57 സ്വർണം പൂശിയതുമായ with a space (elsewhere സ്വർണംപൂശിയ…).
- Words split at a line end: joined 2:18 കണ്ണുമങ്ങിയവനും, 3:2 പാപംചെയ്തിരിക്കുന്നു, 3:3 സിംഹാസനസ്ഥനാണ്, 3:4 പാപംചെയ്യുകയും, 5:6 രാജകീയസിംഹാസനംപോലെ, 5:7 ശാശ്വതശൈലങ്ങളും, 5:8 സുഗന്ധവൃക്ഷങ്ങളും, 6:31 മുറവിളികൂട്ടുകയും, 6:58 ഉടമസ്ഥനുപകരിക്കുന്ന, 6:71 കൊണ്ടുതന്നെ; kept apart 2:25 കഠിന യാതനകളാലും, 2:26 യൂദാ ഭവനത്തിന്റെയും, 6:7 സ്വർണം പൂശിയവയും, 6:25 ഉയർത്തി നിർത്തേണ്ടത്.

These photos are not in the repository either.

Ezekiel 1–48 (`tools/sources/EZK/1.txt` … `48.txt`) is typed from WhatsApp photos of 2026-11-15 in a folder named എസെക്കിയേൽ (IMG-20261115-WA0024 … WA0084, 61 photos of pages 1190–1250, unordered, one per page, none missing or doubled; no introduction page; the page number of 1232 (WA0058) is cut off, its running head says 34 – 35). Every chapter has all its verses (1,273); the print follows the Hebrew numbering, so 20 has 44 verses and 21 has 37. Prose is one line per paragraph, a new paragraph only where the print leaves extra space; the poems (7:3–27, 17:4–10, 19, parts of 27, 28, 32, 35) are one line per verse, and a poem inside a prose verse stays with its verse. Section headings printed above a chapter number open that chapter. Cross-references printed in headings (e.g. the heading before 14:12 and 18:1, and before 23, "(എസെ 33,10-20)", "(ജറെ 3,6-13)") are left out, like the footnotes; a few italic words are typed plain. Old-style ററ (45:2 ചുററും) is typed റ്റ. The text was typed in six page ranges in parallel and joined at 11:6 (വധിക്കപ്പെ|ട്ടവരുടെ), 18:24, 25:3 (കർത്താ|വിന്റെ), 33:5 and 40:28.

Worth checking against the book (Ezekiel):
- Uncertain readings: 1:21 ";" or ":" after ഉയർന്നിരുന്നു; 15:5 the "!" after വിഴുങ്ങിക്കഴിഞ്ഞ് (a thin mark); 14:14 / 14:20 രക്ഷപ്പെടുകയുള്ളു / …യുള്ളൂ and 14:16 / 14:18 വിമോചിതരാകു / …കൂ (u / ū signs look alike); 22:9 പൂജാഗിരികളിൽ, 24:7 പൂഴികൊണ്ടു; 22:30 the end of the verse on the curled edge; 23:43 "?" after പരസംഗത്തിലേർപ്പെടുമോ; 27:18 ദമാസ്ക്കസ്, 27:19 ദാനും (at the gutter); 31:4 the comma after ചാലുകീറി; 32:9 അസ്വസ്ഥമാകും, 32:10 രാജാക്കൾ, 32:19 അതിശയിക്കുക? (soft page 1228); 37:24 ഉണ്ടായിരിക്കുകയുള്ളു; 38:2–3, 39:1 തൂബാൽ. Paragraph breaks at a page top are guesses (6:5, 21:11, 24:18, 28:25, 39:11).
- Kept as printed, possibly misprints: 13:3 അരുപിയെ, 13:18 മുടുപടങ്ങൾ (13:21 മൂടുപടങ്ങൾ), 16:6 the sentence രക്തത്തിലായിരുന്ന നിന്നോടു ഞാൻ പറഞ്ഞു: ജീവിക്കുക! printed twice, 16:16 ഉണ്ടായിട്ടില്ലാത്തും, 16:36 നിങ്ങളുടെ മ്ലേച്ഛതാവിഗ്രഹങ്ങളുടെമേൽ, 16:39 വ്യാജാരാധനപീഠം, 18:7 പണയവസ്തുക്കടം, 18:23 and 22:5 അതീവം, 18:26 അവനിമിത്തം, 20:13 ന്യായപമാണങ്ങൾ, 20:20 അടയാളമായിക്കും, 20:31 no full stop before 32, 22:28 സംസാരിക്കാതിരിന്നിട്ടും, 24:4 മാംസകഷണങ്ങളും, 25:3 യുദാഭവനം, 26:20 ജനത്തിന്റെപക്കലേക്ക്, 27:23 സേവാകച്ചവടക്കാർ, 28:7 ഞാൻ twice, 29:12 നഗരങ്ങളുടെകുടെ, 29:21 and 32:15, 32:28 missing punctuation, 30:20 അരുൾച്ചെയ്തു, 31:15 ലെബനോനെ, 36:32 പ്രവർത്തിക്കുതെന്ന്, 38:12 താമസിക്കുവരുടെയും, 38:19 നിശ്ചമായും, 40:33 അങ്കണവും (perhaps പൂമുഖവും), 42:6 തുണുകൾപോലെ, 44:13 മേച്ഛതകളും, 44:27 അങ്കണത്തലേക്ക്, 45:6 മഴുവനുമുള്ളതാണ്, 45:19 ബലപീഠത്തിന്റെ, 45:23 and 48:32 ഒരോ, 48:1 ഹെത്ലോവഴി, 48:6 പടഞ്ഞാറുവരെ; names spelled two ways: 48:2 ആഷേർ / 48:3 അഷേർ, 48:22–24 ബഞ്ചമിൻ / 48:32 ബെഞ്ചമിൻ, കല്ദായ / കൽദായ, ഒഹൊലാ, ഒഹൊലിബാ (23).
- Words split at a line end: the doubtful joins include 3:5 and 44:6 ഇസ്രായേൽഭവന…, 9:3 വാതിൽപടിക്കലേക്കുയർന്നു, 12:7 പുറത്തുകൊണ്ടുവന്നു, 14:5 പിടിച്ചെടുക്കാൻവേണ്ടിയാണിത്, 21:9 എന്നതിനാൽത്തന്നെയാണ്, 26:4 ഇടിച്ചുനിരത്തും, 30:25 ബാബിലോൺരാജാവിന്റെ, 36:1 ഇസ്രായേൽമലകളേ, 40:1 ഇരുപത്തഞ്ചാംവർഷം, 43:3 ദർശനങ്ങൾപോലെതന്നെയായിരുന്നു, 47:19 മെരിബാത്കാദെഷിലെ; kept apart 7:27 നിരാശ ധരിക്കും, 8:10 അകത്തു കടന്നു, 12:3 ഒരു പക്ഷേ, 32:4 ചുഴറ്റി എറിയും, 36:23 ശ്രേഷ്ഠ നാമത്തെ, 44:20 തല മുണ്ഡനം. Joined across pages: 3:26 ശാസിക്കുന്നവൻ, 26:5 കവർച്ചവസ്തുവായിത്തീരും, 32:2 ഈജിപ്തുരാജാവായ.

These photos are not in the repository either.

## Source documents
Files sent from ☰ → *ഉറവിട ഫയലുകൾ സൂക്ഷിക്കുക* land in `tools/uploads/<BOOK ID>/<chapter>/<time>-<file name>` (without a chapter: directly in the book's folder). The time is UTC; photos taken in the dialog are named `page-01.jpg`, `page-02.jpg`, … in the order taken, and photos larger than 700 KB are reduced to 2000 px (JPEG, quality 0.8) first, which keeps a page photo at a few hundred KB.
- **On the published site** the Pages Function [`functions/api/sources/upload.js`](functions/api/sources/upload.js) commits each file to `main` on GitHub. The commit message starts with `[CF-Pages-Skip]` (so Cloudflare doesn't redeploy) and records the book, chapter, who sent it and the note. So **`git pull` before working on the repository**, and before pushing.
- **With the local dev server** (`node tools/dev-server.mjs`) the files are written straight into `tools/uploads/` on this computer.
- The function checks the Firebase sign-in token and the same permission as PDF upload (Editor / Admin, or every signed-in user who isn't blocked while upload is open to everyone). One file at most 2 MB; PDF, Word, ODT, RTF, text and images. The limit is low because a Pages Function on the free plan gets about 10 ms of CPU per request and this one needs about 3 ms per MB; bigger files made Cloudflare stop it (Error 1102). Split a large PDF into chapters before sending it.

One-time setup for the published site:
1. GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**. Repository access: *Only select repositories* → `malayalam-bible`. Permissions → Repository → **Contents: Read and write**. Choose an expiry and generate.
2. Cloudflare → the Pages project → **Settings → Variables and Secrets → Add** (Production, type *Secret*): `GITHUB_TOKEN` = that token. Optional: `GITHUB_REPO` (default `sunilvalarian/malayalam-bible`), `GITHUB_BRANCH` (default `main`).
3. Redeploy (push, or *Deployments → Retry*). Until then the dialog says the storage isn't set up. When the token expires, make a new one and replace the secret.

Turning them into text: ask Claude Code (in this folder) to *process the uploaded source files*. The steps it follows are in [`CLAUDE.md`](CLAUDE.md): read each file, type the chapters into `tools/sources/<BOOK ID>/<chapter>.txt` (or keep a PDF with real text as a chapter PDF), move the originals out of `tools/uploads/`, rebuild `app/js/data.js` and commit. Whatever is still in `tools/uploads/` is waiting.

## Notes on PDFs
The extractor (`app/js/pdf-extract.js`) reads the Unicode text that Google Docs / Chrome embed in the PDF (`ActualText`). Generic tools such as pdf.js scramble this Malayalam text. Scanned (image) PDFs and PDFs that use old ASCII Malayalam fonts (ML-TT etc.) have no usable text, and the upload dialog will say so.
