/* Prizes. r = rare (holo). The loser pays up. */
window.PRIZES = [
  { t: "You pick the movie" }, { t: "Loser makes your coffee tomorrow" }, { t: "Skip one chore" },
  { t: "You pick dinner" }, { t: "A 10 minute back rub" }, { t: "A foot rub" },
  { t: "TV remote is yours tonight" }, { t: "Loser does the dishes" }, { t: "One free 'I was right'" },
  { t: "Dessert, made or bought by the loser" }, { t: "You sleep in, loser takes the morning" },
  { t: "Breakfast in bed", r: 1 }, { t: "Loser plans the next date night", r: 1 },
  { t: "A whole evening, your choice", r: 1 }, { t: "A full body massage", r: 1 }
];

/* Special gifts. Each one lands once, on that player's first win from a random round between
   `from` and `to` (if they don't win in that window, it waits for their next win).
   for: 0 = Player 1 (left name box), 1 = Player 2 (right name box). Swap or add more here.
   kind: "hanukkah" (blue and gold card, peel to reveal) or "starbucks" (gift card, scratch the value).
   {from} in the text becomes the other player's name. Changing either name re-arms every gift. */
window.GIFTS = [
  { id: "hanukkah-1", for: 0, from: 5, to: 8, kind: "hanukkah", t: "Your Hanukkah gift", s: "It's real. Ask {from} to hand it over.", list: "Your Hanukkah gift" },
  { id: "starbucks-1", for: 1, from: 5, to: 8, kind: "starbucks", amount: 10, t: "Your Hanukkah gift", s: "Coffee is on {from}.", list: "Your Hanukkah gift: $10 Starbucks gift card" }
];
