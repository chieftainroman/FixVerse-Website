/* Appliance illustrations (inline SVG) and service data shared by every page. */

const STROKE = 'stroke="#1b2645" stroke-width="2.5" stroke-linejoin="round"';

const ringOf = (cx, cy, r, n, cls, fill) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  const x = (cx + Math.cos(a) * r).toFixed(1), y = (cy + Math.sin(a) * r).toFixed(1);
  return `<ellipse class="${cls}" cx="${x}" cy="${y}" rx="2.6" ry="4.2" fill="${fill}" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${x} ${y})" style="animation-delay:${(i * 0.07).toFixed(2)}s"/>`;
}).join('');

const APPLIANCE_SVG = {
  fridge: `<svg viewBox="0 0 120 150" aria-hidden="true">
    <rect x="17" y="7" width="41" height="91" fill="#d9ecff"/>
    <rect class="glow" x="17" y="7" width="41" height="91" fill="#9fd0ff" opacity=".5"/>
    <path d="M19 35h37M19 60h37M19 82h37" stroke="#8fb6e6" stroke-width="2"/>
    <rect x="24" y="64" width="10" height="16" rx="2" fill="#ff7a1a"/><rect x="38" y="70" width="12" height="10" rx="2" fill="#1f7bff"/>
    <rect x="60" y="5" width="45" height="95" rx="6" fill="url(#fv-steel)" ${STROKE}/>
    <rect x="15" y="100" width="90" height="45" rx="6" fill="url(#fv-steel)" ${STROKE}/>
    <rect x="64" y="30" width="3.5" height="40" rx="1.75" fill="#5f6b80"/>
    <rect x="40" y="112" width="40" height="3.5" rx="1.75" fill="#5f6b80"/>
    <g class="door">
      <rect x="15" y="5" width="45" height="95" rx="6" fill="url(#fv-steel)" ${STROKE}/>
      <rect x="25" y="26" width="20" height="26" rx="3" fill="#0b1736"/>
      <circle class="glow" cx="35" cy="34" r="3" fill="#49a6ff"/>
      <rect x="31" y="42" width="8" height="5" rx="1" fill="#1f2e57"/>
      <rect x="52.5" y="30" width="3.5" height="40" rx="1.75" fill="#5f6b80"/>
    </g>
  </svg>`,

  washer: `<svg viewBox="0 0 120 140" aria-hidden="true">
    <rect x="10" y="5" width="100" height="130" rx="10" fill="url(#fv-steel)" ${STROKE}/>
    <path d="M10 32h100" stroke="#1b2645" stroke-width="2"/>
    <rect x="20" y="13" width="34" height="12" rx="3" fill="#0b1736"/>
    <text class="glow" x="37" y="22.5" fill="#49a6ff" font-size="8" font-family="monospace" text-anchor="middle">0:42</text>
    <circle cx="92" cy="18" r="8" fill="url(#fv-steel-d)" ${STROKE}/><circle cx="72" cy="18" r="3" fill="#ff7a1a"/>
    <circle cx="60" cy="83" r="40" fill="url(#fv-steel-d)" ${STROKE}/>
    <circle cx="60" cy="83" r="31" fill="url(#fv-glass)" stroke="#e8eef8" stroke-width="3"/>
    <g class="drum">
      <circle cx="60" cy="83" r="24" fill="none" stroke="#9fd0ff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 5"/>
      <ellipse cx="50" cy="92" rx="10" ry="6" fill="#ff7a1a" opacity=".9"/>
      <ellipse cx="70" cy="74" rx="9" ry="5" fill="#49a6ff"/>
      <ellipse cx="66" cy="95" rx="6" ry="4" fill="#fff" opacity=".85"/>
    </g>
    <circle class="bubble" cx="46" cy="100" r="3" fill="none" stroke="#fff" stroke-width="1.2"/>
    <circle class="bubble" cx="72" cy="104" r="2.2" fill="none" stroke="#fff" stroke-width="1.2"/>
    <circle class="bubble" cx="60" cy="106" r="2.6" fill="none" stroke="#fff" stroke-width="1.2"/>
    <path d="M40 66a26 26 0 0 1 16-10" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`,

  dryer: `<svg viewBox="0 0 120 140" aria-hidden="true">
    <rect x="10" y="5" width="100" height="130" rx="10" fill="url(#fv-steel)" ${STROKE}/>
    <path d="M10 32h100" stroke="#1b2645" stroke-width="2"/>
    <circle cx="26" cy="18" r="7" fill="url(#fv-steel-d)" ${STROKE}/>
    <rect x="42" y="13" width="36" height="11" rx="3" fill="#0b1736"/>
    <rect class="glow" x="46" y="17" width="20" height="3" rx="1.5" fill="#ff7a1a"/>
    <circle cx="94" cy="18" r="7" fill="url(#fv-steel-d)" ${STROKE}/>
    <circle cx="60" cy="83" r="40" fill="#f6f8fc" ${STROKE}/>
    <circle cx="60" cy="83" r="30" fill="#141d38" stroke="#5f6b80" stroke-width="3"/>
    <circle class="glow" cx="60" cy="83" r="26" fill="url(#fv-heat)"/>
    <g class="drum">
      <path d="M44 80c6-10 20-12 28-2" stroke="#ffa63d" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path d="M50 96c6 4 16 4 20-4" stroke="#49a6ff" stroke-width="7" stroke-linecap="round" fill="none"/>
    </g>
    <rect x="94" y="72" width="6" height="22" rx="3" fill="#5f6b80"/>
  </svg>`,

  range: `<svg viewBox="0 0 120 150" aria-hidden="true">
    <rect x="10" y="5" width="100" height="20" rx="5" fill="url(#fv-steel-d)" ${STROKE}/>
    ${[24, 42, 60, 78, 96].map(x => `<circle cx="${x}" cy="15" r="5" fill="url(#fv-steel)" stroke="#1b2645" stroke-width="2"/>`).join('')}
    <rect x="8" y="24" width="104" height="10" rx="3" fill="#1b2645"/>
    <rect class="flame" x="26" y="20" width="14" height="5" rx="2.5" fill="#49a6ff"/>
    <rect class="flame" x="80" y="20" width="14" height="5" rx="2.5" fill="#49a6ff" style="animation-delay:.2s"/>
    <rect x="10" y="34" width="100" height="111" rx="6" fill="url(#fv-steel)" ${STROKE}/>
    <rect x="22" y="42" width="76" height="5" rx="2.5" fill="#5f6b80"/>
    <rect x="22" y="54" width="76" height="56" rx="6" fill="#10162a" stroke="#1b2645" stroke-width="2.5"/>
    <rect class="glow" x="26" y="58" width="68" height="48" rx="4" fill="url(#fv-heat)"/>
    <path d="M30 96h60" stroke="#ff7a1a" stroke-width="2.5" class="glow"/>
    <path d="M32 64l10 0" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
    <rect x="18" y="118" width="84" height="20" rx="4" fill="url(#fv-steel-d)" stroke="#1b2645" stroke-width="2"/>
  </svg>`,

  cooktop: `<svg viewBox="0 0 140 110" aria-hidden="true">
    <rect x="5" y="10" width="130" height="90" rx="12" fill="#0d1430" stroke="url(#fv-steel)" stroke-width="4"/>
    <path d="M14 20l30 0" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/>
    <circle cx="38" cy="42" r="14" fill="#1b2645" stroke="#5f6b80" stroke-width="2"/>
    ${ringOf(38, 42, 15, 12, 'flame', '#49a6ff')}
    <circle cx="38" cy="42" r="6" fill="#5f6b80"/>
    <circle cx="38" cy="78" r="11" fill="#1b2645" stroke="#5f6b80" stroke-width="2"/>
    ${ringOf(38, 78, 12, 10, 'flame', '#49a6ff')}
    <circle cx="38" cy="78" r="5" fill="#5f6b80"/>
    <g class="glow"><circle cx="92" cy="46" r="20" fill="none" stroke="#ff7a1a" stroke-width="3"/><circle cx="92" cy="46" r="13" fill="none" stroke="#ff7a1a" stroke-width="3"/><circle cx="92" cy="46" r="6" fill="none" stroke="#ffa63d" stroke-width="3"/></g>
    <circle cx="96" cy="84" r="10" fill="none" stroke="#3a4a75" stroke-width="2.5"/>
    <circle cx="122" cy="88" r="2.5" fill="#ff7a1a" class="glow"/>
  </svg>`,

  dishwasher: `<svg viewBox="0 0 120 140" aria-hidden="true">
    <rect x="10" y="5" width="100" height="130" rx="8" fill="url(#fv-steel)" ${STROKE}/>
    <rect x="10" y="5" width="100" height="20" rx="8" fill="url(#fv-steel-d)" ${STROKE}/>
    ${[22, 32, 42].map((x, i) => `<circle class="glow" cx="${x}" cy="15" r="2.6" fill="${i === 1 ? '#ff7a1a' : '#49a6ff'}" style="animation-delay:${i * .3}s"/>`).join('')}
    <rect x="62" y="11" width="38" height="8" rx="2" fill="#0b1736"/>
    <rect x="30" y="34" width="60" height="5" rx="2.5" fill="#5f6b80"/>
    <rect x="22" y="48" width="76" height="70" rx="6" fill="url(#fv-glass)" stroke="#1b2645" stroke-width="2.5"/>
    <path d="M30 100h60M30 108h60" stroke="#9fd0ff" stroke-opacity=".5" stroke-width="2"/>
    ${[36, 48, 60, 72, 84].map(x => `<ellipse cx="${x}" cy="88" rx="4" ry="12" fill="#e8eef8" opacity=".9"/>`).join('')}
    <circle class="bubble" cx="40" cy="70" r="3" fill="none" stroke="#fff" stroke-width="1.2"/>
    <circle class="bubble" cx="66" cy="74" r="2.2" fill="none" stroke="#fff" stroke-width="1.2"/>
    <circle class="bubble" cx="80" cy="66" r="2.6" fill="none" stroke="#fff" stroke-width="1.2"/>
  </svg>`,

  microwave: `<svg viewBox="0 0 150 100" aria-hidden="true">
    <rect x="5" y="10" width="140" height="80" rx="8" fill="url(#fv-steel)" ${STROKE}/>
    <rect x="15" y="20" width="92" height="60" rx="5" fill="#10162a" stroke="#1b2645" stroke-width="2.5"/>
    <rect class="glow" x="19" y="24" width="84" height="52" rx="3" fill="url(#fv-heat)"/>
    <g class="tray"><ellipse cx="61" cy="66" rx="28" ry="6" fill="#5f6b80" opacity=".7"/><circle cx="50" cy="65" r="2" fill="#fff"/><circle cx="72" cy="67" r="2" fill="#fff"/></g>
    <rect x="48" y="50" width="26" height="14" rx="4" fill="#1f7bff"/>
    <rect x="114" y="20" width="24" height="10" rx="2" fill="#0b1736"/>
    <text class="glow" x="126" y="28" fill="#49a6ff" font-size="7" font-family="monospace" text-anchor="middle">1:30</text>
    ${[0, 1, 2].flatMap(r => [0, 1].map(c => `<rect x="${115 + c * 12}" y="${36 + r * 11}" width="9" height="7" rx="2" fill="#5f6b80"/>`)).join('')}
    <rect x="114" y="70" width="24" height="9" rx="3" fill="#ff7a1a"/>
  </svg>`,

  other: `<svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M78 18a22 22 0 0 0-26 28L20 78a9 9 0 0 0 13 13l32-32a22 22 0 0 0 28-26l-13 13-11-3-3-11z" fill="url(#fv-steel)" ${STROKE}/>
    <circle cx="27" cy="85" r="3" fill="#1b2645"/>
    <path class="glow" d="M92 82l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#ff7a1a"/>
  </svg>`
};

/* Shared gradients — placed once per page. */
const APPLIANCE_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="fv-steel" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fbfdff"/><stop offset=".55" stop-color="#d6deea"/><stop offset="1" stop-color="#a9b5c8"/></linearGradient>
  <linearGradient id="fv-steel-d" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#b7c2d3"/><stop offset="1" stop-color="#6b7890"/></linearGradient>
  <radialGradient id="fv-glass" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#3f86ff"/><stop offset=".6" stop-color="#0f2f7a"/><stop offset="1" stop-color="#061232"/></radialGradient>
  <radialGradient id="fv-heat" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#ffb347" stop-opacity=".95"/><stop offset=".6" stop-color="#ff7a1a" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
</defs></svg>`;

const SERVICES = [
  { id: 'fridge', name: 'Refrigerator', title: 'Refrigerator & freezer repair',
    blurb: 'French-door, side-by-side, top or bottom freezer and built-in models. We get your food cold again, fast.',
    signs: ['Not cooling, or the freezer feels warm', 'Water leaking or ice building up', 'Ice maker or dispenser stopped working', 'Loud buzzing, clicking or running non-stop'] },
  { id: 'washer', name: 'Washer', title: 'Washing machine repair',
    blurb: 'Front-load and top-load washers, including stacked units. No more soggy laundry or flooded floors.',
    signs: ["Won't drain or won't spin", 'Leaking under the machine', 'Shaking or "walking" during spin', 'Door lock or error code problems'] },
  { id: 'dryer', name: 'Dryer', title: 'Dryer repair',
    blurb: 'Gas and electric dryers. We fix the heat, the drum and the airflow, and check the vent for safety.',
    signs: ['Runs but stays cold', 'Takes two or more cycles to dry', 'Squealing, thumping or a burning smell', "Drum won't turn"] },
  { id: 'range', name: 'Oven & range', title: 'Oven & range repair',
    blurb: 'Freestanding ranges, slide-ins and wall ovens, gas or electric. Back to baking at the right temperature.',
    signs: ["Oven won't heat, or heats unevenly", "Igniter clicks but won't light", 'Temperature is way off', 'Door, light or controls not working'] },
  { id: 'cooktop', name: 'Cooktop', title: 'Cooktop repair',
    blurb: 'Gas, electric, glass-top and induction cooktops. Safe, steady heat on every burner.',
    signs: ["Burner won't ignite or keeps clicking", 'Element stays cold or stuck on high', 'Induction error codes or pan not detected', 'Cracked or damaged glass top'] },
  { id: 'dishwasher', name: 'Dishwasher', title: 'Dishwasher repair',
    blurb: 'Built-in and drawer dishwashers. Clean dishes, dry floors and a quiet cycle.',
    signs: ['Dishes still dirty after a cycle', 'Water left at the bottom', 'Leaking onto the floor', "Won't start or won't fill"] },
  { id: 'microwave', name: 'Microwave', title: 'Microwave repair',
    blurb: 'Over-the-range and built-in microwaves. Safe diagnosis of high-voltage parts by trained techs.',
    signs: ["Runs but doesn't heat", 'Turntable stopped turning', 'Sparks or arcing inside', 'Keypad or door switch failure'] }
];
