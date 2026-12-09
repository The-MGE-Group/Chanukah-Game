/* Gift items, all drawn in one house style so they sit together:
   flat colour only (no gradients), one flat shade on the right and one light stripe on the left,
   a soft tinted circle behind, a ground shadow, a slight playful tilt and three little sparkles.
   The pack and sticker never name or show the brand (that's the reveal); only its colours and a hint.
   Each item: card colours, the small brand line (or mark: a full logo lockup in its place), the pack, and art() returning the drawing's inner SVG
   on a 200 x 200 canvas. Use one in cards.js with kind: "item", art: "<key>". */
(() => {
  const spark = (x, y, s) => `<path class="it-sp" transform="translate(${x} ${y}) scale(${s})" d="M0-10C1-3 3-1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z"/>`;
  const frame = (tint, inner, tilt, sp = [[30, 46, .9], [172, 70, .6], [168, 150, .75]], gy = 178) => `<svg class="it-art" viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="98" r="76" fill="${tint}"/>
    <ellipse cx="100" cy="${gy}" rx="62" ry="7" fill="#000" fill-opacity=".1"/>
    <g class="it-obj" transform="rotate(${tilt} 100 110)">${inner}</g>
    ${sp.map(a => spark(...a)).join("")}
  </svg>`;

  const mug = () => frame("#d4e9e2", `
    <defs>
      <clipPath id="it-mug-b"><path d="M56 62Q47 74 56 86Q47 98 56 110V160Q56 170 66 170H124Q134 170 134 160V110Q143 98 134 86Q143 74 134 62Z"/></clipPath>
      <clipPath id="it-mug-l"><rect x="46" y="42" width="98" height="25" rx="12"/></clipPath>
    </defs>
    <path d="M132 80H150Q165 80 165 95V134Q165 149 150 149H132" fill="none" stroke="#2f6b4a" stroke-width="13" stroke-linecap="round"/>
    <path d="M150 86Q159 86 159 95V112" fill="none" stroke="#4a9470" stroke-width="3" stroke-linecap="round"/>
    <g clip-path="url(#it-mug-b)">
      <rect x="40" y="55" width="110" height="120" fill="#fbf8f0"/>
      <path d="M40 86H150M40 110H150" stroke="#e5dcc8" stroke-width="3"/>
      <text x="38" y="152" font-size="31" font-weight="700" fill="#2f6b4a" letter-spacing=".5">BUCKS</text>
      <rect x="114" y="55" width="40" height="120" fill="#8a6d3b" fill-opacity=".12"/>
      <rect x="63" y="68" width="7" height="94" rx="3.5" fill="#fff"/>
    </g>
    <g clip-path="url(#it-mug-l)">
      <rect x="46" y="42" width="98" height="25" fill="#2f6b4a"/>
      <rect x="46" y="42" width="98" height="7" fill="#3f8a60"/>
      <rect x="124" y="42" width="20" height="25" fill="#000" fill-opacity=".12"/>
    </g>
    <rect x="83" y="36" width="24" height="9" rx="4.5" fill="#fbf8f0"/>`, -5, [[30, 46, .9], [178, 62, .6], [30, 140, .7]]);

  const cable = () => {
    const plug = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">
      <rect x="-8" y="-36" width="16" height="20" rx="5" fill="#c4cad1"/>
      <rect x="2" y="-36" width="6" height="20" rx="3" fill="#a9b0b9"/>
      <rect x="-5" y="-31" width="10" height="5" rx="2.5" fill="#3b4048"/>
      <rect x="-12" y="-19" width="24" height="34" rx="8" fill="#fbfbfa"/>
      <rect x="4" y="-19" width="8" height="34" rx="4" fill="#dde1e6"/>
      <rect x="-7" y="-14" width="3" height="22" rx="1.5" fill="#fff"/>
      <rect x="-6" y="13" width="12" height="11" rx="4" fill="#eef0f2"/>
    </g>`;
    const path = "M62 66C54 118 28 152 70 162C118 174 152 142 132 112C114 86 70 104 86 132C100 158 152 150 140 66";
    return frame("#dfe7fb", `
      <path d="${path}" fill="none" stroke="#c6ccd6" stroke-width="9" stroke-linecap="round" transform="translate(2 3)"/>
      <path d="${path}" fill="none" stroke="#fbfbfa" stroke-width="9" stroke-linecap="round"/>
      <path d="M44 138C46 150 54 156 66 158" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
      ${plug(62, 50, -12)}${plug(140, 50, 12)}`, 0);
  };

  /* the wide theatre box: red-orange, script logo in yellow with a dark outline, "pieces" on candy dots */
  const reeses = () => {
    const pc = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="5.5" fill="${c}"/><ellipse cx="${x - 2.2}" cy="${y - 2}" rx="2" ry="1.2" fill="#fff" fill-opacity=".55"/>`;
    const dot = (x, ch, bg, fg) => `<circle cx="${x}" cy="142" r="7" fill="${bg}" stroke="#3b1a0f" stroke-width="1.4"/><text x="${x}" y="145.8" text-anchor="middle" font-size="10.5" font-weight="700" fill="${fg}">${ch}</text>`;
    return frame("#ffe1c4", `
      <polygon points="16,96 30,86 184,86 170,96" fill="#f07a4c"/>
      <polygon points="170,96 184,86 184,150 170,160" fill="#b63c18"/>
      <rect x="16" y="96" width="154" height="64" fill="#e4572e"/>
      <rect x="20" y="100" width="146" height="3" rx="1.5" fill="#f07a4c"/>
      <text x="92" y="124" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-weight="700" font-size="28" fill="#f4d23c" stroke="#3b1a0f" stroke-width="4.5" paint-order="stroke" stroke-linejoin="round" textLength="104" lengthAdjust="spacingAndGlyphs">Reese's</text>
      ${dot(56, "p", "#f4d23c", "#3b1a0f")}${dot(71, "i", "#f39a1e", "#3b1a0f")}${dot(86, "e", "#3b1a0f", "#f4d23c")}${dot(101, "c", "#f4d23c", "#3b1a0f")}${dot(116, "e", "#f39a1e", "#3b1a0f")}${dot(131, "s", "#3b1a0f", "#f4d23c")}
      <g fill="#fff"><rect x="145" y="147" width="6" height="7" rx="1.5"/><rect x="152" y="147" width="6" height="7" rx="1.5"/><rect x="159" y="147" width="6" height="7" rx="1.5"/></g>
      <rect x="24" y="149" width="16" height="2" rx="1" fill="#3b1a0f" fill-opacity=".5"/><rect x="24" y="153" width="11" height="2" rx="1" fill="#3b1a0f" fill-opacity=".5"/>
      ${pc(40, 170, "#f39a1e")}${pc(54, 173, "#f4d23c")}${pc(150, 172, "#7a3a1c")}${pc(164, 168, "#f4d23c")}${pc(176, 173, "#f39a1e")}`, -4,
      [[34, 52, .9], [168, 52, .65], [100, 40, .55]], 170);
  };

  const bolt = `<svg viewBox="0 0 24 24"><path fill="#fff" d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>`;
  const dots = `<svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="5" fill="#fff"/><circle cx="17" cy="11" r="4" fill="#fff"/><circle cx="11" cy="18" r="4" fill="#fff"/></svg>`;
  const siren = `<img src="starbucks-logo.png" alt="">`;
  /* Reese's Pieces lockup for the card header: yellow script with a dark outline, "pieces" on candy dots */
  const rpDot = (x, ch, bg, fg) => `<circle cx="${x}" cy="45" r="8.5" fill="${bg}" stroke="#3b1a0f" stroke-width="1.6"/><text x="${x}" y="49.4" text-anchor="middle" font-size="12.5" font-weight="700" fill="${fg}">${ch}</text>`;
  const rpMark = `<svg class="it-mark" viewBox="0 0 150 56" role="img" aria-label="Reese's Pieces">
    <text x="75" y="30" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-weight="700" font-size="34" fill="#f4d23c" stroke="#3b1a0f" stroke-width="5" paint-order="stroke" stroke-linejoin="round" textLength="128" lengthAdjust="spacingAndGlyphs">Reese's</text>
    ${rpDot(37, "p", "#f4d23c", "#3b1a0f")}${rpDot(55, "i", "#f39a1e", "#3b1a0f")}${rpDot(73, "e", "#3b1a0f", "#f4d23c")}${rpDot(91, "c", "#f4d23c", "#3b1a0f")}${rpDot(109, "e", "#f39a1e", "#3b1a0f")}${rpDot(127, "s", "#3b1a0f", "#f4d23c")}
  </svg>`;
  /* the pack never names the gift: just its colours, a sparkle, and a hint */
  const gem = `<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 2C13 8 16 11 22 12C16 13 13 16 12 22C11 16 8 13 2 12C8 11 11 8 12 2Z"/></svg>`;

  window.ITEMS = {
    gem,
    mug: { cls: "it-mug", brand: "Starbucks", logo: siren, wm: siren, art: mug,
      pack: "Surprise", bottom: "Something to sip on", done: "Cheers" },
    cable: { cls: "it-cable", brand: "USB-C to USB-C", logo: bolt, wm: bolt, art: cable,
      pack: "Surprise", bottom: "Something useful", done: "Plug in" },
    reeses: { cls: "it-reeses", brand: "Reese's Pieces", mark: rpMark, logo: dots, wm: dots, art: reeses,
      pack: "Surprise", bottom: "Something sweet", done: "Enjoy" }
  };
})();
