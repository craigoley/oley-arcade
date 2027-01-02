# OleyArcade roadmap

Goals are in order. Check what is already live before you plan, because this page says where the site is going and not
what is built. Each task should change something a visitor can see, do or rely on.

**How far to go:** on 2026-12-24 the owner asked for better graphics, look, feel, interface and gameplay, and left the
choices to whoever plans and builds. So a better-looking or more enjoyable page is reason enough for a task. Judge
from the page as a visitor sees it: is it clear what to do, does it look good, is it fun, where would I stop? A play
report, where there is one, has pictures of it. Plan one or two tasks at a time, the ones a visitor gains most from,
and leave a goal alone once it is reached. If every goal here is reached, plan nothing.

This replaces the maintenance rule of 2026-11-23 for the front page only. The games themselves live in their own
repositories and are not planned here.

**Who it is for:** family and friends who want to pick a game and play it now, mostly on a phone.

## Always true

The hourly check watches links and pictures, and Dependabot brings updates. This is not a list of work to find.

1. **Every game opens.** Each card has a working link, a true description and a picture that loads. A broken game is noticed
   by the site's own check, not by a visitor.
2. **Safe and current with no effort.** Security fixes and minor updates land by themselves behind checks that would catch a
   broken page.
3. **Usable by everyone.** The page works with a keyboard, a screen reader, reduced motion and a small screen.

## Decided

Since December 2026 the page shows every game at once, with filters by kind and a Surprise me button that opens one. Do
not redo those; the goals below build on them.

4. **Know before you tap.** Each card says in a few words how long a round takes and whether the game suits a phone. A fact
   comes from the game itself, and a card leaves out what nobody has checked. The cards stay small enough to compare at a
   glance.
5. **It looks like an arcade.** The first screen makes a visitor want to play: strong pictures that show each game at its
   best, one style for all cards, and a sign of life such as a short moving preview. Movement stops for people who asked
   for less of it, and the first pictures still appear fast on a phone.
6. **A game of the day.** One game stands out each day, the same one for every visitor. It is chosen from the date alone, so
   nothing is stored, and every playable game gets its turn.
7. **Every press answers.** Choosing a kind and pressing Surprise me each have a short, playful response, so that a visitor
   sees what changed and which game was picked. Nothing makes a visitor wait to play.
8. **A card shows its game as it is.** The owner asked for this on 2027-01-02: when the look or the play of a game changes in a
   major way, its card follows. Each play report has pictures of a card beside its game of today ("Wild Trails on its card",
   then "Wild Trails" with a commit or version) and lists what changed in the game since. Compare them as a visitor would. A card is out
   of date when someone who taps it gets a game that looks different from the picture, or when a text on it is no longer true.
   A small change is no reason, and neither is another round: Break the Ice draws its colours anew each time. Plan one task for
   all cards that are out of date, name in it the picture that suits each card best, and send the builder to "A card's picture"
   in `AGENTS.md`. This comes before an improvement of the page.

## Only the owner decides

- Anything that costs money, including a paid service.
- Accounts, scores, a shared leaderboard and how it scores, and anything that stores data about a player.
- Which games are on the page. A card for Wreckterra comes when the owner says that it is ready.
- A change to an earlier ruling.

## Not now

- Cleanup that no visitor and no future change would notice.
- A new wording or colour that brings no goal above closer.
