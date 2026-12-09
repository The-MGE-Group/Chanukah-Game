/* Gift items, all drawn in one house style so they sit together:
   flat colour only (no gradients), one flat shade on the right and one light stripe on the left,
   a soft tinted circle behind, a ground shadow, a slight playful tilt and three little sparkles.
   Each item: card colours, the small brand line, the pack, and art() returning the drawing's inner SVG
   on a 200 x 200 canvas. Use one in cards.js with kind: "item", art: "<key>". */
(() => {
  const spark = (x, y, s) => `<path class="it-sp" transform="translate(${x} ${y}) scale(${s})" d="M0-10C1-3 3-1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z"/>`;
  const frame = (tint, inner, tilt, sp = [[30, 46, .9], [172, 70, .6], [168, 150, .75]]) => `<svg class="it-art" viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="98" r="76" fill="${tint}"/>
    <ellipse cx="100" cy="178" rx="56" ry="7" fill="#000" fill-opacity=".1"/>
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

  const reeses = () => {
    const pc = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="6" fill="${c}"/><ellipse cx="${x - 2.5}" cy="${y - 2.2}" rx="2.2" ry="1.4" fill="#fff" fill-opacity=".6"/>`;
    return frame("#ffe1c4", `
      <polygon points="58,52 74,43 150,43 134,52" fill="#ff9d50"/>
      <polygon points="134,52 150,43 150,160 134,169" fill="#d45a0e"/>
      <rect x="58" y="52" width="76" height="117" fill="#f47b20"/>
      <rect x="62" y="56" width="5" height="108" rx="2.5" fill="#ff9d50"/>
      <text x="96" y="84" text-anchor="middle" font-size="19" font-weight="700" fill="#ffd200" stroke="#4b2a1a" stroke-width="3.6" paint-order="stroke" stroke-linejoin="round" textLength="62" lengthAdjust="spacingAndGlyphs">REESE'S</text>
      <rect x="66" y="91" width="60" height="15" rx="3" fill="#ffd200"/>
      <text x="96" y="102.5" text-anchor="middle" font-size="11" font-weight="700" fill="#4b2a1a" letter-spacing="2.2">PIECES</text>
      <rect x="66" y="114" width="60" height="45" rx="9" fill="#4b2a1a"/>
      ${pc(78, 126, "#ff8c2e")}${pc(95, 124, "#ffd200")}${pc(112, 128, "#a0562a")}${pc(84, 143, "#ffd200")}${pc(102, 141, "#ff8c2e")}${pc(117, 146, "#ffd200")}${pc(76, 152, "#a0562a")}
      ${pc(150, 174, "#ff8c2e")}${pc(165, 170, "#ffd200")}${pc(44, 173, "#a0562a")}`, 5);
  };

  const bolt = `<svg viewBox="0 0 24 24"><path fill="#fff" d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>`;
  const dots = `<svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="5" fill="#fff"/><circle cx="17" cy="11" r="4" fill="#fff"/><circle cx="11" cy="18" r="4" fill="#fff"/></svg>`;
  const siren = `<img src="starbucks-logo.png" alt="">`;

  window.ITEMS = {
    mug: { cls: "it-mug", brand: "Starbucks", logo: siren, wm: siren, art: mug,
      pack: "Starbucks", bottom: "Something to sip on", done: "Cheers" },
    cable: { cls: "it-cable", brand: "USB-C to USB-C", logo: bolt, wm: bolt, art: cable,
      pack: "Charged", bottom: "Something useful", done: "Plug in" },
    reeses: { cls: "it-reeses", brand: "Reese's Pieces", logo: dots, wm: dots, art: reeses,
      pack: "Reese's", bottom: "Something sweet", done: "Enjoy" }
  };
})();
