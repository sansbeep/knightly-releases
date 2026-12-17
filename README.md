# Knightly

Learn chess with short lessons, puzzles, a coach, openings, tournaments, online play and a few chess variants. It runs as a desktop app on Windows, Mac and Linux, and also in the browser.

## Download

**[Go to the latest release](../../releases/latest)** and scroll to **Assets** at the bottom of the page. Pick the one file for your computer:

| Your computer | Download this file | Updates |
|---|---|---|
| Windows 10 or 11 | `Knightly-Setup-<version>.exe` | Automatic |
| Mac with Apple chip (M1, M2, M3, M4) | `Knightly-<version>-arm64-mac.zip` | Manual |
| Mac with Intel chip | `Knightly-<version>-mac.zip` | Manual |
| Linux | `Knightly-<version>.AppImage` | Automatic |

Ignore the other files (`.blockmap`, `latest*.yml`). They are used by the updater.

Not sure which Mac you have? Apple menu, then **About This Mac**. If it says "Chip: Apple M…" take the arm64 file. If it says "Processor: Intel", take the other one.

## Install

### Windows
1. Download `Knightly-Setup-<version>.exe` and double-click it.
2. A blue **"Windows protected your PC"** box may appear, because the app is not code-signed. Click **More info**, then **Run anyway**.
3. Pick an install folder (or keep the default) and finish. Knightly appears in the Start menu.

### Mac
1. Download the zip for your chip (see the table) and double-click it to unzip. You get **Knightly**.
2. Drag **Knightly** into your **Applications** folder.
3. The first time, macOS will refuse to open it because the app is not signed. **Right-click** Knightly, choose **Open**, then click **Open** again. You only do this once.
4. If macOS still says the app is damaged, open Terminal and run:
   `xattr -cr /Applications/Knightly.app`

#### Mac, with Homebrew (easiest)
If you use [Homebrew](https://brew.sh), two commands install Knightly and clear the "unidentified developer" warning for you:

```
brew tap sansbeep/knightly https://github.com/sansbeep/knightly-releases
brew install --cask knightly
```

Update later with `brew upgrade --cask knightly`. If Homebrew says the tap is not trusted, run `brew trust sansbeep/knightly` once and repeat the install. Newer Homebrew versions ask for that for any third-party tap.

### Linux
1. Download the `.AppImage`.
2. Make it executable: `chmod +x Knightly-*.AppImage`
3. Run it: `./Knightly-*.AppImage` (or double-click it in your file manager).

## What's new in 3.28.0

- **Watch is rebuilt.** The Live tab is now a wall of live Lichess games: the strongest games right now, with Top, Blitz, Bullet, Rapid and Classical chips, plus any players you follow. Tap a board to follow the game move by move.
- **Tournaments** has its own tab, and Live shows a strip when official events are on.
- **Videos play inside Knightly.** In the desktop app, Watch live and every video play in a built-in YouTube view, with no trip to the browser. Channels: Chess.com, FIDE and Saint Louis Chess Club.
- **Thumbnails** from event organizers are now downloaded by the app itself.
- Headings and spacing in Watch follow Knightly's style, and the tabs fit on a phone.
- Chess.com events can't be shown as boards. Use Videos, Chess.com, Watch live for those.

## What's new in 3.27

(3.26 was replaced before it finished building, so this includes everything from it.)

- Tournament images in Watch load again, and the search and filter row has more space above it.

- **Finished games open on the final position** with the last move marked, so they no longer look empty. Replay plays them from the start.
- **Watch cards line up.** Cards without an organizer image are now plain text, and the Live, Starting soon and Finished labels sit in one row.
- **Search and filters in Watch.** Search tournaments and players, or show only Major events or ones with players you follow.
- **Copy PGN and Copy position** in the game view.
- **Watch is lighter.** Thumbnails are smaller, off-screen cards are skipped, and a check with nothing new no longer redraws the board, restarts the engine or resets the running clock. The freshness label now says "Up to date" instead of counting up and resetting.
- **Clear messages on school and work networks.** When a network blocks Lichess or the game server, Knightly says what it looks like and what to ask IT for. Classic games, the computer and same-device play work without a connection.
- **Online is simpler.** Pick a time from a grid of tiles, with Rated or Casual right next to Play. The rank card is now one line.
- Release builds now create the release once before the three builds start, so the files stay together.

## What's new in 3.25

- **Live games in real time.** Watch now keeps a live connection to Lichess while a round is open, so each move appears the moment it is played. A quick check every few seconds runs alongside it as a backup, and a game never goes backwards if the backup answers late. This needs the desktop app.
- If the live connection drops, Watch reconnects by itself and falls back to checking every 2 seconds in the meantime (it was every 6).

## What's new in 3.24

- **Watch shows what is live.** Tournaments are split into Live now, Starting soon and Finished, with a live count at the top. The biggest live event gets a large featured card.
- **Alerts for major games and players** (desktop app). Knightly tells you about an hour before a major round starts and when it goes live, and when a player you follow is playing. Follow or unfollow players in the Alerts panel.
- **Videos play inside Knightly**, with Chess.com, FIDE, Saint Louis Chess Club and Magnus Carlsen channels, a Live now button and the latest uploads. This also tries to fix the YouTube "Error 153" message.
- **More classic games.** Six new ones: Fischer v Spassky game 6, Kasparov v Deep Blue game 6, Rubinstein's Immortal, Levitsky v Marshall, Reti v Tartakower and Legal v Saint Brie.
- **Watch updates more reliably.** Live data is never served from a cached copy, and the game view says why if it cannot connect.
- **Real move sounds.** Standard (new default), Thud, Woodland, Piano and Chime, recorded for move, capture and check. Choose one in Settings.
- Fixed the clock on White's side being unreadable in Watch.
- Fixed a piece staying enlarged after you picked it up and put it back.
- Fixed Campaign headings ("Roads", "Quests") shrinking after the Watch update.
- Watch spacing now matches the rest of Knightly.

## What's new in 3.23

- **Watch is rebuilt.** Live games now show a running clock for the side to move, a clear Playing / Paused state with a Pause button that lights up, an evaluation bar, material count and playback speed. Board thumbnails are much lighter, so the tab stays smooth with a full round open.
- **Watch keeps updating.** A stalled request used to freeze a live game for good. Requests now time out and retry, slow down if Lichess asks you to, and the game view shows "Updated Ns ago" or "Reconnecting".
- **Official tournament images** from the organizers show on tournament cards and as a banner on each round.
- **Videos tab** with the Chess.com and Saint Louis Chess Club channels: watch live or the latest uploads inside Knightly, or open them on YouTube.
- **Review and Calculation moved into Train.**
- Fixed the Piece movement row in Settings, which sat too far to the right.

## What's new in 3.22

- **Watch tab.** Follow live tournament games (Lichess broadcasts) with clocks and an engine evaluation, or replay famous classic games. Live games need the desktop app.
- **Tricky moves.** A new purple "!?" grade for Good moves or Inaccuracies that set the opponent a hard problem.
- **Piece movement styles.** Slide, Instant, Quick, Smooth, Spring or Hop, in Settings. Picking up a piece is nicer too.
- **Openings.** Every opening now shows up in the Play dropdown. 55 new lines and 9 new explained openings.
- **Lessons.** 9 new lessons, including new Strategy and Endgames chapters.

## What's new in 3.21

- A new Campaign road, The Carnival of Misrule, for strong players: only-move positions, gambit lines, and bosses up to 2400. New goals for playing a Great, Brilliant or Blorne move.
- Twelve new opponents, 120 in the Hall of Bosses in all.
- Premoves are back to a single move, with no queue.
- Fixed the board preview in Campaign stage cards, and the missing Pickpocket King icon.

## What's new in 3.20

- The Campaign is now its own tab in the sidebar, rebuilt around eight roads: the Royal Road, Thieves' Quarter (tactics), Watchtower (calculation), Barrow (endgames), Gate (openings), Siege (playing material down), Crown (odds) and Hour (clock pressure).
- 84 new opponents, 27 bosses, three stars per stage, and a rank that climbs from Recruit to Sovereign.
- The Spire: an endless climb on three lives, with a twist on many floors.
- A daily bounty with a streak, and a Hall of Bosses with your record against everyone.
- A debrief after every Campaign game showing goals hit, points and what the stage trains. Skill boosts from the Campaign stop at +300 per skill.
- Midwinter: the tree is gone and the garland no longer gets cut when pulled up.
- Fixed duplicate opponent icons (Richard and Marshal, Napoleon and du Guesclin, Joan and the Nutcracker).

## What's new in 3.19

- The Court tab is gone: Play now has the Campaign only, with Ozymandias and the Midwinter event reachable from its page.
- Opponents' quips are bigger and always in view when a game starts.
- Bots think more like people: quick in known theory and on recaptures, slower when the position turns, with the odd snap move or long think.
- Premoves can be chained up to five deep, shown as faint pieces with numbers.
- Fixed the move list pairing moves wrongly while the opponent was thinking.

## What's new in 3.18

- The Campaign is now its own tab in Play: six chapters of four stages, each one training a skill, with goals that boost that skill when you meet them.
- Nine new historical opponents join the road, ending with a final boss.
- Fixed pasting a FEN into the Board import box.

## What's new in 3.17

- The coach has learned to spot a very rare kind of move. It is hidden, it is hard to get, and it will not tell you what it is until you find one. Play well and play strangely.

## What's new in 3.16

- **Online is built around playing.** The Play tab opens with one Play now button that joins an open game or posts yours, with filters, a rating range and an optional note under More options. Open games from everyone show below, then live games to watch and your recent games.
- **Presence.** Set yourself Available, Away or Do not disturb, with a short status message. Friends see it next to your name.
- **Real rematches.** Rematch is one click, and if both players press it at once they get one game.
- **Events.** Run a friends tournament with a shared standings table, or make a club to see who is around, post club-only games and chat.
- **Friends.** A weekly friends board, an activity feed with friends' results and invites, and a shared game link or code that opens any game in Board.
- **Spectator chat** on live games, readable by the players.
- **More openings.** 36 more lines and a short note for every opening, now 133 in all.
- **A simpler rank card** with a progress ring and animated name and Elo.
- **Mac updates are one click.** Knightly downloads the new version, swaps itself in and relaunches. If your copy sits somewhere it cannot write, it shows you the new one to drag in. The Homebrew steps are still there under "Update by hand".

## What's new in 3.15.1

- **Updates no longer sit on "Downloading" with no way out.** The download now shows a percentage, reports if it stalls or fails, and a Get installer button opens the releases page. Updates use one plain download instead of partial ones, which is more reliable on GitHub.

## What's new in 3.15

- **Cleaner premoves.** Set one move while it is your opponent's turn. It shows as two tinted squares and plays the moment it is yours, if it is still legal. Click the square or press Esc to cancel.
- **Rank up moments.** Finish a rated game and a card shows your Elo counting up or down with the bar filling. Reach a new division or rank and a framed promotion screen names it.
- **Rank on Online, done lighter.** The Play tab has a slim rank strip. The big rank card, a rating history line and the full ladder live on Ranking. New accounts show "Placement n of 10" until ten rated games are played.
- **Easier friending.** Every player, leaderboard row, live game and result screen has an Add button. Short codes (name~a1b2c3) work while you are both online, and the full code still works any time. Adding someone sends them a request, and when you have both added each other it just becomes mutual. Recent opponents are listed for one-tap adding.
- **Leaderboard filters.** Everyone, Friends, or This week's rating change.
- **Board sandbox.** Edit position on the Board: place or remove any piece, move pieces freely, set the side to move and castling, undo and redo, save your own scenarios, start from a built-in one, then play on from there or against the computer.
- **PGN import.** Paste a game or just the moves, load it on the board, or review it with the coach.
- **More quick chat lines**, including "Rematch?".
- **Removed:** the opponent move preview (click any piece to see its moves) and its Settings switch.
- The Play tab bar is now equal width on phones too.

## What's new in 3.14

- **A bigger rank.** Your rank now has its own card on Online and Progress: a large emblem, the rank name, your Elo beside it, three diamond pips for your division, a progress bar to the next division, and a plain description of what the rank means. "See all ranks" opens the whole ladder.
- **Rank and Elo together.** Everywhere a rank shows, the number is beside it, for example Bishop II · 1342.
- **Game review names your opponent.** Online and two-player games no longer say "Computer".
- **Scrooge** has a top hat instead of a pile of coins.
- **Online tabs** are equal width, so the highlight sits exactly on the active tab.

## What's new in 3.13

- **Ranks instead of numbers.** Ratings now show as a rank with an emblem: Pawn, Knight, Bishop, Rook, Queen, King and Grandmaster, each with three divisions. The number still drives it underneath, and you can see it by hovering the rank.
- **A cleaner Online tab.** One Find a game action, then Play, Friends, Live and Ranking tabs. Challenges show on every tab. Private rooms and connection settings sit behind a link and a button.
- **Profile pictures.** Pick an icon and a colour, or upload a photo. Photos stay on your device; friends see your icon.
- **Two players on one laptop.** A new tab in Play, with names, a clock, optional board turning, take backs and draw offers.
- **Show moves for any piece.** Click any piece, yours or your opponent's, to see where it can go. It can be turned off in Settings.
- **More openings.** The Alien Gambit, Martian Gambit, Gotham Scandinavian, Hector, Schaeffer, Halloween, Stafford, Legal's Mate and the Shilling Trap.
- **Premove fix.** Online games now resync themselves if two moves cross in flight, so neither side is left waiting until both flag.
- **Spacing.** Even gaps between boxes in the Play tabs, and Play tab labels that fit on a phone.

## What's new in 3.12

- **Midwinter, simpler:** one small tree, a plain evergreen garland, a few slow flakes and a red accent on each quest. Red, green and gold, nothing else.
- **Calmer baubles:** a light brush of the cursor no longer sets them spinning. They sway a little and settle quickly, and a flick on release is capped.
- **Smoother Play tabs:** the selector glides between Quick, Custom, Partners and The Court, and the new page rises in piece by piece.
- **Updating on Mac:** Settings now has an "Updating on Mac" panel with the one-line Homebrew command (with copy buttons), a no-Homebrew route, and a check for the newest version.

## What's new in 3.11

- **Midwinter, properly festive:** snow, a string of lights, a fir garland with baubles you can swing and drag, and candy-stripe quest tags. Until 6 January.
- **The Court speaks plainer:** every historical bot and Midwinter opponent has new lines, with real details in place of stock jokes. Each now shows their emblem as their one avatar at the board.
- **Friends and live games:** a Friends panel with online status, head-to-head record and one-tap challenges, a Live games list to watch from, and an optional eval bar while spectating.
- **No more screen flashes:** switching tabs or claiming a quest no longer fades the whole screen out and back.
- **Homebrew on Mac:** `brew tap sansbeep/knightly https://github.com/sansbeep/knightly-releases` then `brew install --cask knightly`.

## Earlier: 3.10

- **The Court:** fifteen real knights, counts and dukes (Squires, Knights, Dukes and Counts) at different strengths. They talk while they play and keep a record against you. Find them in **Play**, under **The Court**.
- **Ozymandias:** the sealed seat at the top of The Court. He plays at the maximum setting of Knightly's own engine, up to about six seconds a move. He is very strong, but he is not Stockfish.
- **Midwinter event:** until 6 January, a page of its own with a garland of baubles you can swing and drag, nine quests and seven festive opponents.

## Updating

- **Windows and Linux:** Knightly checks for updates a few seconds after it starts and every few hours. When one has downloaded, press **Restart now** in the app. You can also check by hand in **Settings**.
- **Mac:** updates are manual, because Apple only allows automatic updates for signed apps. With Homebrew, run `brew upgrade --cask knightly`. Otherwise download the new zip from the latest release and drag it over the old app in Applications.
- Your progress, settings and account are kept when you update or reinstall.
- If the in-app update ever fails, just download the newest file from the latest release and install it over the old one.

## Troubleshooting

| Problem | Fix |
|---|---|
| Windows blocks the installer | **More info**, then **Run anyway** |
| Mac says the app cannot be opened | Right-click, **Open**, then **Open** |
| Mac says the app is damaged | `xattr -cr /Applications/Knightly.app` in Terminal |
| The app shows an old version | You are running an old install. Download the newest file and install it over it. |
| Linux AppImage will not start | `chmod +x` it, and on some systems install `libfuse2` |
| No sound | Check **Settings**, then Sound, and your system volume |

## Good to know

- Online play uses public message servers. Anyone who knows a table code can join, so do not share codes you want private.
- Variant tables (Chess960, Bughouse, Four-player, Antichess) are run by whoever opens them. If the host leaves, the table closes.
- Unsigned apps trigger the warnings above. This is expected and not a sign anything is wrong.

## Credits

The emblems in The Court are icons from [game-icons.net](https://game-icons.net) by Lorc, Delapouite and contributors, used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

The move sounds are from the [Lichess sound library](https://github.com/lichess-org/lila/tree/master/public/sound), used under the AGPLv3 or later.

## Versions

Every version is listed on the [Releases](../../releases) page with its files. Older versions stay available if you need to go back.

## For developers

```
src/knightly.html   the whole web app, one file
app/                the desktop shell (Electron)
build/              app icons
tools/prepare.js    copies the web app into the shell
.github/workflows/  builds the Windows, Mac and Linux installers
```

Run it locally: `npm install`, then `npm start`.
Build installers: `npm run dist:win`, `npm run dist:mac` or `npm run dist:linux`.
Releases are built by the **release** workflow in GitHub Actions. Run it from the Actions tab and it publishes the installers for the version in `package.json`.
