# Online scoreboard (Google Sheet)

Jade Circuit can send every finished life to a Google Sheet you own, and show the longest lives of
everyone who plays in **Menu › Ranking**. Until it is set up, the game plays as usual and the
Ranking popup says the board is not set up yet.

## Set it up (about 5 minutes)

1. Create a new Google Sheet, for example "Jade Circuit scores".
2. In the sheet, open **Extensions › Apps Script**.
3. Delete the sample code, paste in all of `server/scoreboard.gs`, and save.
4. Click **Deploy › New deployment**, choose the type **Web app**, and set:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Click **Deploy**, allow the access Google asks for, and copy the **Web app URL**
   (it starts with `https://script.google.com/macros/s/` and ends with `/exec`).
6. Put that address in `js/config.js`:
   ```js
   export const SCORE_URL = 'https://script.google.com/macros/s/…/exec';
   ```
7. Push the change. The sheet gets a **Scores** tab with one row per finished life.

## What it stores

One row per finished life: date, the name on the board (the character's name unless the player
sets another in Ranking), years lived, title and species, the cause of death, game version and a
random id for that life. Nothing else about the player is sent.

## Limits

- Scores come from the player's browser, so they can be faked. The script rejects ages over
  1,000,000 years, keeps one row per life id and takes at most about 30 new rows a minute.
- To remove a cheated score, delete its row in the sheet.
- When you change `server/scoreboard.gs`, use **Deploy › Manage deployments › Edit › New version**
  so the address stays the same.
