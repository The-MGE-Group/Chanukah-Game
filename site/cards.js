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
   for: 0 = Player 1 (left name box), 1 = Player 2 (right name box).
   In the text, {to} is the winner and {from} is the other player.
   Changing either name on the home screen re-arms every gift.

   kind "hanukkah": blue and gold pack, gold sticker that says "Wait for it", then the card.
   kind "starbucks": prize pack, peel sticker, then a gift card on its carrier with the value under a scratch strip.
     img: optional photo of the real card (put the file in this folder, e.g. "starbucks-card.jpg"),
     shown as the card face. Never put the card number or PIN anywhere in this site. */
window.GIFTS = [
  { id: "hanukkah-1", for: 0, from: 5, to: 8, kind: "hanukkah",
    t: "{from}, go get it.", s: "{to}, close your eyes. Your Hanukkah gift is on its way.", list: "Hanukkah gift from {from}" },
  { id: "hanukkah-2", for: 1, from: 5, to: 8, kind: "hanukkah",
    t: "{from}, go get it.", s: "{to}, close your eyes. Your Hanukkah gift is on its way.", list: "Hanukkah gift from {from}" },
  { id: "starbucks-1", for: 1, from: 2, to: 4, kind: "starbucks", amount: 10, img: "",
    t: "A gift for you", s: "Your next coffee is on {from}.", list: "$10 Starbucks gift card from {from}" }
];
