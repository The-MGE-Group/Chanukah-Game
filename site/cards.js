/* The gifts, and the only prizes. The game is played in sets, best of three.
   Whoever takes a set opens their next unopened gift, in the order listed here.
   If they have none left, the set is just counted.
   for: 0 = Player 1 (left name box), 1 = Player 2 (right name box).
   In the text, {to} is the winner and {from} is the other player.
   Changing either name on the home screen re-arms every gift. So does a new id.

   kind "hanukkah": blue and gold pack, gold sticker that says "Wait for it", then the card.
   kind "starbucks": prize pack, peel sticker, then a gift card on its carrier with the value under a scratch strip.
     img: optional photo of the real card (put the file in this folder, e.g. "starbucks-card.jpg"),
     shown as the card face. Never put the card number or PIN anywhere in this site.
   kind "item": a real thing, drawn in the house style (items.js). art: "mug" | "cable" | "reeses".
     Its own coloured pack, peel sticker, then the drawing pops up with sparkles.
     img: optional photo to show instead of the drawing. */
window.GIFTS = [
  { id: "starbucks-1b", for: 1, kind: "starbucks", amount: 10, img: "",
    t: "A gift for you", list: "$10 Starbucks gift card from {from}" },
  { id: "reeses-1", for: 1, kind: "item", art: "reeses",
    t: "Sweet win.", list: "Reese's Pieces from {from}" },
  { id: "hanukkah-1b", for: 0, kind: "hanukkah",
    t: "{from}, go get it.", s: "{to}, close your eyes. Your Hanukkah gift is on its way.", list: "Hanukkah gift from {from}" },
  { id: "hanukkah-2b", for: 1, kind: "hanukkah",
    t: "{from}, go get it.", s: "{to}, close your eyes. Your Hanukkah gift is on its way.", list: "Hanukkah gift from {from}" },
  { id: "cable-1", for: 1, kind: "item", art: "cable",
    t: "Fully charged.", list: "USB-C charging cable from {from}" },
  { id: "mug-1", for: 1, kind: "item", art: "mug",
    t: "Sip on this.", list: "Starbucks mug from {from}" }
];
