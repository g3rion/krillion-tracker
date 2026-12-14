# Changelog

## 1.5.4 (14 December 2026)

- "Copy as text" is removed from Backup. Save a backup with Send backup or Download backup file. Paste copied backup still restores older copies.

## 1.5.3 (13 December 2026)

- Moving dives to another device now works only with a backup file. The "send a link" option is gone from Settings. Links sent earlier still open, and if one arrived cut short, Trackrill says how much came through and suggests a backup file.
- Shorter, clearer backup texts in Settings, the move guide and the messages after saving or sending a backup.
- On phones that can share files, **Back up now** on the backup reminder opens the send sheet straight away instead of going to Settings first. Where file sharing isn't available (for example Firefox), it still opens Settings.
- Opening a move link on a device that had never opened Trackrill no longer loses the "Add dives?" question.

## 1.5.2 (13 December 2026)

- "Open backup file" in Settings and the move guide is now called "Import backup".
- Picking a backup file no longer asks for microphone or camera access on Android. The file picker now only offers files (backup .json or .txt), not the camera or sound recorder.
- Backup and restore in Settings is split into three labelled parts: **Save a backup** (Send backup, Download backup file, Copy as text), **Restore** (Import backup, Paste copied backup) and **Your answers** (Export answers .csv, which can't be imported back). "Export backup" is now "Download backup file" and "Copy backup" is now "Copy as text".

## 1.5.1 (13 December 2026)

- Version history in Settings is now a short list of version numbers. Open one to see what changed in it.
- Tips and buttons say "tap" on phones and tablets and "click" on computers (detected from the main pointer), for example "Tap again to delete" or "Click again to delete". Steps that only happen on a phone, like installing on Android or iPhone, still say tap.
- Depth landmarks about a month apart for the first few years at a typical pace (about 3 km a day). Each one now says what it is, on the "Passed" chip and in the fun stats, for example "Passed the Thames, the longest river entirely in England". New: the wiring in a Tesla Model S, the Nürburgring Nordschleife, the Berlin Wall, the Paris Métro, the Wall in Game of Thrones, the Proclaimers' 500 miles (and 500 more), the Trans-Alaska Pipeline, the Great Barrier Reef, the first Tour de France, Mark Watney's drive in The Martian, the edge of a Minecraft world, Captain Nemo's voyage, and great rivers from the Po to the Zambezi. The Statue of Liberty and the Eiffel Tower are gone, because everyone passed them on day one.
- Fixes and polish: the skill web's category names no longer get cut off on narrow phones; buttons you can't use right now (like Next on your newest day) look faded; tables that scroll sideways fade at the right edge until you reach the end; the month comparison uses short month names and fits on a phone; "First half → second half" stays on one line; the calendar no longer marks days you didn't log; "Longest streak of rounds" now reads "Longest run of rounds"; the "send a link" note in Settings is half as long.

## 1.5.0 (13 December 2026)

Easier for new players.

- Tutorial for adding a day: shown on the empty dashboard ("Show me how"), skippable, and replayable from Settings. It walks through copying the results, pasting and saving, with an optional practice dive that is read like a real one but never saved
- Example dashboard: 30 made-up dives to show what Trackrill builds, clearly marked and never saved or mixed with your own
- Install tip after your first save, matched to the browser: an Install button on Chrome, Edge and Samsung Internet, menu steps on Samsung Internet and Firefox for Android, Share then Add to Home Screen on iPhone. Nothing on desktop Firefox or once installed. It's also under Settings, Help
- Clearer update prompt ("Reload now" or "Later") at the top of the screen, and a short "What's new" note once after each update
- Move to a new phone with a backup file: **Send backup** on the old device (WhatsApp, Quick Share, Gmail or a chat with yourself), then on Android share the file straight into the installed Trackrill, or on any device tap **Open backup file**. A step-by-step "Move your dives here" guide, matched to the browser, is on the welcome screen, in the tutorial and in Settings. Before anything is added, Trackrill shows how many dives are new, which are already there and will be updated, and that nothing else is deleted; Undo works right after
- The share target now also takes files, and a shared move link opens straight away
- Or send your dives to another device with one link (Settings, Move to another device): all of them, or only the last 30 or 7 days for a much shorter link. The dives ride after the "#", which browsers never send to a website, in a compact compressed format; opening the link asks before adding them
- "Next unlock" line under the top numbers while some cards are still locked
- A paste that can't be read now shows which parts were found and which are missing, with an example of a good paste
- Days played shows total depth instead of a streak (Krillion already counts your streak)

## 1.4.0 (13 December 2026)

Quicker daily use, mostly on Android.

- Share into Trackrill: on krillion.io, select the results text, tap Share, then Trackrill, and the day opens already read. Works once Trackrill is installed from Chrome or Samsung Internet on Android
- Edit a saved day: day number, score, "better than", and each round's question, answer, points, category, "not accepted" and Polish tag. Delete asks you to tap again to confirm, and every save, edit, delete, import and reset can be undone from the bar at the bottom for 10 seconds
- Notes on a day: a short line of your own, shown in the day view and searchable in History
- Long-press shortcuts on the app icon: "Add today's dive" and "Calendar"
- Tidier header: only "Trackrill" and the day count. Backup is now Settings (backup, theme, version, changelog), and the calendar is a List / Calendar switch at the top of History
- Add day: clearer steps that match the buttons, and text pasted from the keyboard's clipboard bar (e.g. Gboard) is read straight away too
- Removed the "Better than X% of players" chart; the average stays in the top numbers and on each day
- Faster with long histories: tested with 800 dives; History shows 60 days at a time with "Show more", and builds a day's answers only when you open it
- The changelog in the app no longer shows release dates (they stay in this file)

## 1.3.2 (13 December 2026)

- Backup tab: "Last backup" now counts calendar days in your own time zone, so a backup made last night shows as "yesterday" instead of "today". It also shows the date, e.g. "yesterday (12 Dec 2026)", and refreshes each time you open the tab

## 1.3.1 (12 December 2026)

Small fixes and polish.

- Dates: month stats ("this month", category of the month) and "This week so far" follow today's date, not the date of your last dive, so on 1 January nothing from December is called "this month"
- Calendar can move on to the current month even before you've logged a dive in it
- "Your catch" chart: clearer pop-up ("One in a krillion (100 pts) · 1 answer · 0.3% of all"), hovering anywhere over a column or its label opens it, and shares under 1% show decimals instead of 0%
- Smooth fades for pop-ups, the calendar and share card, banners, messages, tab switches, chart pop-ups and new fun stat sets (off when your phone asks for reduced motion)

## 1.3.0 (12 December 2026)

New cards, a smoother paste and many more fun stats.

- Share card: a spoiler-free image of any dive
- New dashboard cards: "Better than X% of players" per dive, last-week recap, personal records
- Backup: last-backup info, reminder after 14 days, save a backup through the share sheet on phones
- iPhone: install prompt explains Safari's 7-day data limit; the app asks the browser to keep its data
- Paste preview: Save comes first and stays visible, columns line up, Discard button
- Phones: tabs in a bottom bar, header scrolls away
- Fun stats: 6 per set in two columns, no zero or empty results
- New fun stats (journey, form, calendar, tiers, categories, questions, Polish answers, depth), merged with similar existing ones
- Stats about change say whether you went up or down, plus "Since you last checked", which compares with what the app saw before your latest dives
- Fresher sets: a new set each day and after each dive, stats you haven't seen lately first, themes mixed, stats about the latest dive favoured on the day you add it
- New category "People & society" (jobs, government, religion, mythology, holidays, famous people). Saved data and backups from any earlier version are converted automatically: matching "Everyday & general" answers move over, nothing else changes
- Category guessing learns from you: the same question gets the category you gave it before, and words from questions you re-categorised count next time
- Polish tag: also set when the answer or question mentions Poland or Polish, or when you tagged the same answer before; Polish-looking spellings get a one-tap "Polish?" suggestion
- Skill web: last 30 days drawn over all time, rings at the tier values, tap a category to open its answers in History

## 1.2.0 (12 December 2026)

Trackrill moves from an HTML file to a website you can install as an app.

- Hosted on GitHub Pages at https://g3rion.github.io/trackrill-krillion-tracker/
- Installable: Install button in Chrome and Edge, Add to Home Screen on iPhone
- Works offline after the first visit and updates itself, with a Reload banner when a new version is ready
- Strict security setup: no data leaves your browser, Chart.js served from the site
- Paste: one-tap "Paste from clipboard" in Chrome-type browsers, and pasting into the box reads it straight away
- Reads results pages copied on a phone
- Category check: "✓ OK" button to keep a guessed category

## 1.1.0 (7 December 2026)

Includes the work first numbered 1.0.2.

- Calendar behind the calendar icon, with a full view of any day (also from Latest dive and History)
- Month vs month card
- History filters: tier, category, Polish answers, needs category check
- Category check after pasting
- "Not logged yet" reminder for today's dive
- Phone layout and theme switch (auto, dark, light)
- Game colours and day bearing
- Depth landmarks
- Richer latest dive card
- More fun stats
- Version number and changelog in the Backup tab

## 1.0.1 (6 December 2026)

- Latest dive card
- First-run guide when there are no dives yet
- Stats unlock as you add days
- Rotating fun stats ("Show different stats")
- Copy backup and restore from copied text

## 1.0.0 (6 December 2026)

- Paste the day's results, or log just the score
- Dashboard: daily score trend with 7-day average, skill web, answer tiers, categories, sub-topics, question types, fun stats, questions that got away, average by weekday
- History with search
- Backup: export and import a file, CSV export of all answers
