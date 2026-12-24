# My Planner

A calm personal planner that runs in your browser. It tracks tasks, habits, water, sleep, exercise, reading, goals and weekly review. Your data stays on your device.

**Live app:** https://manvendra26.github.io/VENI_VIDI_VICI_planner/

**Privacy note:** https://manvendra26.github.io/VENI_VIDI_VICI_planner/privacy.html

This project is shared for testing. Please do not publish copies or claim it as your own without asking first.

---

## 1. Try it now (no install)

You do **not** need to install or download anything to test the planner.

1. Open https://manvendra26.github.io/VENI_VIDI_VICI_planner/ in a modern browser (Chrome, Edge, Firefox, Safari).
2. On the first visit, a short welcome screen asks for your name. Type any name, or keep the demo name `Sam`.
3. The planner opens on the **Today** tab. Your data is saved in this browser only.

You need internet only for the first visit. After that, the planner works offline.

### Use it like an app on a phone

- **Android (Chrome):** open the link, tap the three-dot menu, then **Add to Home screen** (or **Install app**).
- **iPhone (Safari):** open the link, tap **Share**, then **Add to Home Screen**.
- **Computer (Chrome or Edge):** open the link, click the install icon in the address bar, or use the browser menu and choose **Install My Planner**.

It then opens in its own window like a normal app.

---

## 2. Quick test checklist for friends

Please try these and tell me if anything feels broken, slow or confusing.

### Basic use
- [ ] Open the live link on your phone and on a computer.
- [ ] Enter your name on the welcome screen. Check that the top-left brand shows your name.
- [ ] Add a task to the list. Tick it done. Delete it.
- [ ] Add a **Top 3** item for today.
- [ ] Add a habit and tick it. Check that the streak number changes.
- [ ] Tap the water dots. Click **+5 min** on Exercise a few times and check that the arm grows and flexes with the bar. Change sleep hours, mood and reading pages.
- [ ] Add a fixed session to the day plan (time + name).
- [ ] Write your "one line a day" note.
- [ ] Refresh the page. Check that everything is still there.

### Other tabs
- [ ] **Week:** open the weekly review and fill a few lines. Open a day to see its details.
- [ ] **2027:** add your word for the year and a few goals.
- [ ] **Wheel:** rate your life areas. Check that the wheel and labels look right.
- [ ] **Squad:** copy your PIN. Create a squad with a friend and share the invite code. Try a group session and a PIN-locked note.
- [ ] **Stats:** check that your activity, streaks and charts show your test data.
- [ ] **Screenshots:** upload a screenshot of a syllabus, timetable or task list (PNG or JPG). Check the text it reads. Edit a topic, pick the topics you want, and create a planner. Inside the planner, edit a topic's text and change its study day (for example, move a topic from tomorrow to today), tick it, and send open items to The List.

### Settings and data
- [ ] Open **Settings** (gear icon). Change the colour palette, the custom colours, your name, daily goals and the cards shown on Today. Save and check the result.
- [ ] In **Settings**, use **Background photo** to pick a photo. Check that the photo fills the screen, the buttons keep their colours, the cards keep their blurred glass look, and dark and light mode both look right. Remove the photo and save.
- [ ] Switch between dark and light mode.
- [ ] Click the **download backup** icon. Keep the JSON file.
- [ ] Click **Reset**, then **Import backup** and pick your file. Check that your data comes back.
- [ ] Open **Privacy and data** from Settings and read the note.
- [ ] Turn reminders on (bell icon) and allow notifications. Check that you get a test or scheduled reminder while the page is open.
- [ ] Turn off the internet, refresh the page, and check that the planner still opens.

### On a phone
- [ ] Add the planner to your home screen and open it from there.
- [ ] Check that buttons are easy to tap and text is readable.
- [ ] Rotate the phone and check the layout.

### What to report
Tell me:
- Which browser and device you used (for example "Chrome on Android" or "Safari on iPhone").
- What you did, what you expected, and what happened instead.
- A screenshot or a short screen recording if you can.

---

## 3. What each tab does

| Tab | What it is for |
| --- | --- |
| **Today** | Your daily dashboard: day plan, Top 3, task list, habits and streaks, water, sleep, exercise, reading, mood check-in, one line a day, and a small 2027 card. You can choose which cards show in Settings, and set your own background photo in Settings. |
| **Week** | See the whole week and finish the weekly review. Click a day to open its own view. |
| **2027** | Your word for the year, four quarter notes and your goals for 2027. |
| **Wheel** | Rate areas of your life from 1 to 10 and see them on a wheel. Use it to spot what needs attention. |
| **Squad** | A friendly challenge with friends: share progress with codes, use group sessions, and keep notes locked with a short PIN. Nothing is sent to a server. |
| **Stats** | Charts and numbers for your tasks, habits, streaks and goals. |
| **Screenshots** | Upload a screenshot only (PNG, JPG or WebP). The planner reads the text in your browser, shows it to you, and asks before it builds a tracker for topics or tasks. Each topic has an editable text and a study day, so you can move it to another day. Screenshots are not uploaded anywhere. |

### Top bar buttons

- **Clock:** current time and date.
- **Gear:** Settings (name, colours, background photo, goals, habits, Today cards, privacy link).
- **Bell:** turn browser reminders on or off.
- **Sun / Moon:** switch between dark and light mode.
- **Download:** save a backup JSON file to your device.
- **Upload:** import a backup file.
- **Reset:** erase the planner data in this browser and start fresh.

---

## 4. Run it on your computer from the code (optional)

Most testers only need the live link above. Do this only if you want to read the code or change it.

### Step 1: Get the code

Option A: download a ZIP
1. Open https://github.com/manvendra26/VENI_VIDI_VICI_planner
2. Click the green **Code** button, then **Download ZIP**.
3. Unzip the folder anywhere on your computer.

Option B: clone with Git
```bash
git clone https://github.com/manvendra26/VENI_VIDI_VICI_planner.git
cd VENI_VIDI_VICI_planner
```

### Step 2: Start a local web server

Do **not** open `index.html` by double-clicking it. The planner needs `http://localhost` (or HTTPS) for offline caching, install and reminders.

You can use any one of these from inside the project folder:

**Python (already on many computers):**
```bash
python -m http.server 5500 --bind 127.0.0.1
```

**Node.js:**
```bash
npx serve -l 5500
```

**VS Code:** install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

### Step 3: Open the app

Open http://127.0.0.1:5500/ in your browser. The planner works the same as the live site.

### Step 4: Stop the server

Press `Ctrl + C` in the terminal window where the server is running.

---

## 5. Your data, backup and reset

- **Where data lives:** in your browser's local storage under the key `riya-planner-v2`. Nothing is sent to a server. There is no account and no analytics.
- **Per browser, per device:** data does not sync between devices or browsers. Testing on your phone and your computer gives you two separate planners.
- **Backup:** the download icon in the top bar saves a plain JSON file. Keep it safe, because it holds all your planner data in readable form.
- **Move to another device:** download a backup on one device, then use the upload icon on the other device to import it.
- **Reset:** the reset button clears the planner from this browser. Clearing this site's data in the browser settings removes it too.
- **Old development name:** the storage key still uses the old internal name `riya-planner-v2` so existing data keeps working. Do not change this key.
- **Background photo:** a photo you choose in Settings is shrunk and saved in this browser only. It is not uploaded. It is also part of your backup file, so keep backups safe.
- **Screenshots:** a screenshot you upload in the Screenshots tab is read in your browser and is not uploaded. Only the topics you keep are saved in your planner.
- **Squad codes and PIN notes:** invite codes, update codes and notes stay on your device until you copy and send them through another app. PIN-locked notes are lightly protected. Do not use them for passwords or private secrets.
- **Privacy page:** https://manvendra26.github.io/VENI_VIDI_VICI_planner/privacy.html

---

## 6. Project files

The planner is plain HTML, CSS and JavaScript. There is no build step, no framework and no server.

```
VENI_VIDI_VICI_planner/
├── index.html              Main planner page and top bar
├── privacy.html            Privacy and data note
├── app.js                  Main planner logic and views (Today, Week, 2027, Wheel, Stats, Screenshots, Settings)
├── squad.js                Squad challenges and leaderboards
├── sessions.js             Group sessions and PIN-locked notes
├── styles.css              All styles, layout, colours and dark/light themes
├── sw.js                   Service worker for offline use and caching
├── manifest.webmanifest    App name, icons and install settings
├── fonts/                  Self-hosted fonts (Barlow Condensed, Inter)
├── libs/                   Self-hosted screenshot text reader (Tesseract.js + English data)
├── favicon.png             Small browser tab icon
├── icon-192.png            Home screen icon
├── icon-512.png            Large home screen icon
├── og-image.png            Preview image shown when the link is shared
├── .nojekyll               Tells GitHub Pages to serve files as they are
└── README.md               This file
```

All fonts, icons and file readers come from this project. The page does not load code or fonts from other companies.

---

## 7. For developers: make a change and publish it

1. Edit the files you need.
2. If you changed `styles.css`, `app.js`, `squad.js` or `sessions.js`, bump the cache version so returning visitors get the new files:
   - In `index.html` and `privacy.html`, change `v=38` to the next number (for example `v=39`).
   - In `sw.js`, change `riya-planner-v38` to the same next number, and update the `?v=` links in the `CORE` list.
3. Test locally with the steps in section 4.
4. Commit and push to the `main` branch:
   ```bash
   git add -A
   git commit -m "Describe your change"
   git push origin main
   ```
5. GitHub Pages publishes the new version from `main` in about 1 to 2 minutes. If the browser still shows the old version, refresh the page.

### Notes for testing new versions

- After an update, refresh the page once. The service worker then replaces the old cached files.
- On a phone home screen app, close and reopen the app to get the update.

---

## 8. Browser support

- **Works well:** current Chrome, Edge, Firefox and Safari on computers and phones.
- **Screenshots:** text reading from a screenshot (OCR) is the slowest part and can take a few seconds. A clear, straight, well-lit screenshot works best. Only image files are accepted in the Screenshots tab.
- **Internet needed:** only for the first visit, and to check for updates.

---

## 9. Known limits

- Data is saved only in this browser. It does not sync between devices. Use backup and import to move data.
- Reminders run only while the planner page is open.
- Squad progress moves forward only when members send an update code. There is no live connection.
- PIN-locked notes are not strong encryption. Do not keep passwords or secrets in them.
- GitHub Pages does not allow custom security headers.

---

## 10. Send feedback

Send a message to the owner of the repository (GitHub: [@manvendra26](https://github.com/manvendra26)) with what you tried, what went wrong, and your browser and device. Do not open a public issue with private data or screenshots that show your personal notes.
