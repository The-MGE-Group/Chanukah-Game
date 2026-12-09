/* The gifts, and the only prizes. The game is played in sets, best of three.
   Whoever takes a set opens the next unopened gift in this list that they can have:
   one with "for" is that player's alone (the Hanukkah gifts); one without goes to whoever wins.
   If they have none left, the set is just counted.
   for: 0 = Player 1 (left name box), 1 = Player 2 (right name box). Leave it out for an open gift.
   In the text, {to} is the winner and {from} is the other player.
   Changing either name on the home screen re-arms every gift. So does a new id.

   open: "scratch" for a foil scratch-off, anything else (or nothing) for a peel-off sticker.
   When every gift in this list is open, the game ends with the congratulations screen.
   kind "hanukkah": blue and gold pack, gold "Wait for it" sticker, then a greeting card. Keep t and s short: t is the big line, s the signature.
   kind "starbucks": prize pack, peel sticker, then a gift card on its carrier with the value under a scratch strip.
     img: optional photo of the real card (put the file in this folder, e.g. "starbucks-card.jpg"),
     shown as the card face. Never put the card number or PIN anywhere in this site.
   kind "item": a real thing, drawn in the house style (items.js). art: "mug" | "cable" | "reeses".
     Its own coloured pack, peel sticker, then the drawing pops up with sparkles.
     img: optional photo to show instead of the drawing. */
window.GIFTS = [
  { id: "starbucks-1b", kind: "starbucks", open: "scratch", amount: 10, img: "",
    t: "A gift for you", list: "$10 Starbucks gift card" },
  { id: "reeses-1", kind: "item", art: "reeses", open: "scratch",
    t: "Sweet win.", list: "Reese's Pieces" },
  { id: "hanukkah-1b", for: 0, kind: "hanukkah",
    t: "Close your eyes, {to}.", s: "A gift from {from}", list: "Hanukkah gift from {from}" },
  { id: "hanukkah-2b", for: 1, kind: "hanukkah",
    t: "Close your eyes, {to}.", s: "A gift from {from}", list: "Hanukkah gift from {from}" },
  { id: "cable-1", kind: "item", art: "cable",
    t: "Fully charged.", list: "USB-C charging cable" },
  { id: "mug-1", kind: "item", art: "mug", open: "scratch",
    t: "Sip on this.", list: "Starbucks mug" }
];
