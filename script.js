/* ==========================================================================
   Color Thief — Plain JavaScript Game Engine & 8 Original SVG Scenes
   No frameworks, no external assets, works directly via file:// or HTTP.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Configuration & Constants
     ------------------------------------------------------------------------ */
  const MAX_LIVES = 3;
  const THEFTS_PER_SCENE = 5;

  const DIFFICULTIES = {
    easy: {
      id: 'easy',
      label: 'Easy',
      memorizeMs: 6000,
      fadeMs: 4500,
      answerMs: 10000,
      choiceCount: 4,
      useCurtain: false,
      basePoints: 100,
      speedBonus: 100
    },
    medium: {
      id: 'medium',
      label: 'Medium',
      memorizeMs: 5000,
      fadeMs: 4000,
      answerMs: 7000,
      choiceCount: 4,
      useCurtain: false,
      basePoints: 150,
      speedBonus: 150
    },
    hard: {
      id: 'hard',
      label: 'Hard',
      memorizeMs: 4000,
      fadeMs: 3200,
      answerMs: 5500,
      choiceCount: 6,
      useCurtain: true,
      basePoints: 220,
      speedBonus: 200
    }
  };

  /* ------------------------------------------------------------------------
     Original Thief Mascot SVG (4 moods)
     ------------------------------------------------------------------------ */
  function getMascotSVG(mood = 'sneaky') {
    const mouths = {
      sneaky: '<path d="M31 54c3 4 15 4 18 0" fill="none" stroke="#111827" stroke-width="3" stroke-linecap="round"/>',
      happy: '<path d="M29 52c3 7 19 7 22 0z" fill="#ef4444" stroke="#111827" stroke-width="2.5" stroke-linejoin="round"/>',
      caught: '<ellipse cx="40" cy="56" rx="6" ry="5" fill="#111827"/><ellipse cx="40" cy="57" rx="3" ry="2.2" fill="#f87171"/>',
      peeking: '<path d="M33 55h14" fill="none" stroke="#111827" stroke-width="3" stroke-linecap="round"/>'
    };

    const brows = {
      sneaky: '<path d="M24 34l9 3M56 34l-9 3" stroke="#111827" stroke-width="2.5" stroke-linecap="round"/>',
      happy: '<path d="M24 35c2-3 7-3 9 0M47 35c2-3 7-3 9 0" fill="none" stroke="#111827" stroke-width="2.4" stroke-linecap="round"/>',
      caught: '<path d="M24 36l8-4M56 36l-8-4" stroke="#111827" stroke-width="2.5" stroke-linecap="round"/>',
      peeking: '<path d="M25 35h8M47 35h8" stroke="#111827" stroke-width="2.4" stroke-linecap="round"/>'
    };

    const pupilOffset = mood === 'sneaky' ? 1.5 : mood === 'peeking' ? -1.5 : 0;
    const dropColor = mood === 'happy' ? '#22c55e' : mood === 'caught' ? '#ef4444' : '#ec4899';

    return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <!-- Striped burglar shoulders -->
      <path d="M16 74c2-11 11-16 24-16s22 5 24 16z" fill="#111827"/>
      <path d="M21 67h38M18 72h44" stroke="#f8fafc" stroke-width="3.2"/>
      <!-- Beret -->
      <path d="M18 29c3-14 40-17 45-3 3 6-5 8-22 8s-26-1-23-5z" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
      <ellipse cx="40" cy="14" rx="4" ry="3" fill="#facc15"/>
      <!-- Face -->
      <rect x="20" y="27" width="40" height="36" rx="18" fill="#fde68a" stroke="#111827" stroke-width="2.2"/>
      <!-- Ears -->
      <circle cx="19" cy="45" r="5" fill="#fde68a" stroke="#111827" stroke-width="2"/>
      <circle cx="61" cy="45" r="5" fill="#fde68a" stroke="#111827" stroke-width="2"/>
      <!-- Domino Mask -->
      <path d="M17 41c0-6 8-9 15-7 4 1 5 4 8 4s4-3 8-4c7-2 15 1 15 7 0 7-7 11-14 9-4-1-6-4-9-4s-5 3-9 4c-7 2-14-2-14-9z" fill="#111827"/>
      ${brows[mood] || brows.sneaky}
      <!-- Eyes -->
      <ellipse cx="31" cy="42" rx="5.2" ry="4.4" fill="#ffffff"/>
      <ellipse cx="49" cy="42" rx="5.2" ry="4.4" fill="#ffffff"/>
      <circle cx="${31 + pupilOffset}" cy="42" r="2.3" fill="#111827"/>
      <circle cx="${49 + pupilOffset}" cy="42" r="2.3" fill="#111827"/>
      <circle cx="${32 + pupilOffset}" cy="40.8" r="0.9" fill="#ffffff"/>
      <circle cx="${50 + pupilOffset}" cy="40.8" r="0.9" fill="#ffffff"/>
      <!-- Rosy cheeks -->
      <ellipse cx="26" cy="51" rx="3.4" ry="1.8" fill="#fb7185" opacity="0.55"/>
      <ellipse cx="54" cy="51" rx="3.4" ry="1.8" fill="#fb7185" opacity="0.55"/>
      ${mouths[mood] || mouths.sneaky}
      <!-- Stolen paint drop badge -->
      <path d="M68 25c0 5-3.8 8.5-6.5 8.5S55 30 55 25c0-3.4 6.5-10 6.5-10S68 21.6 68 25z" fill="${dropColor}" stroke="#111827" stroke-width="1.8"/>
      <circle cx="59.5" cy="24" r="1.4" fill="#ffffff" opacity="0.75"/>
    </svg>`;
  }

  /* ------------------------------------------------------------------------
     8 Original Inline SVG Scenes (400 x 280 viewBox)
     Every scene has 8 clearly different named colors with large visible areas.
     Every colored shape is tagged with data-color="<Name>".
     ------------------------------------------------------------------------ */
  const SCENES = [
    {
      id: 'beach',
      name: 'Sunny Beach',
      colors: [
        { name: 'Blue', hex: '#38BDF8' },
        { name: 'Teal', hex: '#0B7A8C' },
        { name: 'Yellow', hex: '#FACC15' },
        { name: 'Green', hex: '#22B44C' },
        { name: 'Brown', hex: '#9A5220' },
        { name: 'Red', hex: '#DC2626' },
        { name: 'Pink', hex: '#EC4899' },
        { name: 'Purple', hex: '#7C3AED' }
      ],
      svg: `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sunny beach scene">
        <!-- Sky (Blue) -->
        <rect x="0" y="0" width="400" height="145" fill="#38BDF8" data-color="Blue"/>
        <!-- Soft white clouds (neutral) -->
        <g fill="#FFFFFF" opacity="0.88">
          <ellipse cx="92" cy="48" rx="30" ry="12"/><ellipse cx="110" cy="40" rx="20" ry="12"/>
          <ellipse cx="268" cy="38" rx="26" ry="10"/><ellipse cx="286" cy="32" rx="18" ry="10"/>
        </g>
        <!-- Sun (Yellow) -->
        <circle cx="338" cy="52" r="28" fill="#FACC15" data-color="Yellow"/>
        <!-- Ocean (Teal) -->
        <rect x="0" y="132" width="400" height="72" fill="#0B7A8C" data-color="Teal"/>
        <path d="M0 148 Q50 138 100 148 T200 148 T300 148 T400 148 V162 H0 Z" fill="#0B7A8C" data-color="Teal"/>
        <!-- Wave foam highlights (neutral) -->
        <path d="M0 156 Q40 148 80 156 T160 156 T240 156 T320 156 T400 156" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
        <!-- Sailboat -->
        <path d="M236 138 L292 138 L283 153 L244 153 Z" fill="#9A5220" data-color="Brown"/>
        <rect x="261" y="88" width="4" height="50" fill="#9A5220" data-color="Brown"/>
        <path d="M265 90 L300 133 L265 133 Z" fill="#7C3AED" data-color="Purple"/>
        <path d="M260 98 L236 133 L260 133 Z" fill="#7C3AED" data-color="Purple"/>
        <!-- Sand (Yellow) -->
        <path d="M0 192 Q120 174 260 186 T400 182 V280 H0 Z" fill="#FACC15" data-color="Yellow"/>
        <!-- Beach Towel (Pink) -->
        <polygon points="154,230 232,216 254,254 166,272" fill="#EC4899" data-color="Pink"/>
        <polygon points="160,242 238,228 244,239 164,254" fill="#FFFFFF" opacity="0.4"/>
        <!-- Flamingo Float / Starfish (Pink) -->
        <circle cx="322" cy="236" r="18" fill="none" stroke="#EC4899" stroke-width="11" data-color="Pink" data-color-prop="stroke"/>
        <path d="M335 224 Q346 210 340 202" fill="none" stroke="#EC4899" stroke-width="6" stroke-linecap="round" data-color="Pink" data-color-prop="stroke"/>
        <!-- Palm Tree Trunk (Brown) -->
        <path d="M40 228 Q58 164 78 96 L94 100 Q72 168 62 232 Z" fill="#9A5220" data-color="Brown"/>
        <ellipse cx="78" cy="102" rx="7" ry="6" fill="#9A5220" data-color="Brown"/>
        <ellipse cx="90" cy="104" rx="7" ry="6" fill="#9A5220" data-color="Brown"/>
        <!-- Palm Fronds (Green) -->
        <path d="M84 96 Q44 64 12 88 Q48 84 82 100 Z" fill="#22B44C" data-color="Green"/>
        <path d="M86 96 Q68 42 36 44 Q64 62 84 98 Z" fill="#22B44C" data-color="Green"/>
        <path d="M86 96 Q118 46 154 66 Q118 70 88 99 Z" fill="#22B44C" data-color="Green"/>
        <path d="M86 98 Q128 84 156 118 Q120 102 86 102 Z" fill="#22B44C" data-color="Green"/>
        <path d="M84 98 Q48 112 24 142 Q58 118 85 104 Z" fill="#22B44C" data-color="Green"/>
        <!-- Beach Umbrella (Red) -->
        <rect x="196" y="160" width="5" height="66" rx="2" fill="#9A5220" data-color="Brown"/>
        <path d="M140 176 Q198 124 256 176 Z" fill="#DC2626" data-color="Red"/>
        <path d="M170 176 Q198 134 226 176 Z" fill="#FFFFFF" opacity="0.28"/>
        <!-- Crab (Red) -->
        <ellipse cx="102" cy="242" rx="18" ry="12" fill="#DC2626" data-color="Red"/>
        <circle cx="80" cy="231" r="6" fill="#DC2626" data-color="Red"/>
        <circle cx="124" cy="231" r="6" fill="#DC2626" data-color="Red"/>
        <circle cx="96" cy="234" r="2.2" fill="#111827"/>
        <circle cx="108" cy="234" r="2.2" fill="#111827"/>
        <!-- Sand Bucket (Purple) -->
        <path d="M266 226 L296 226 L291 258 L271 258 Z" fill="#7C3AED" data-color="Purple"/>
        <path d="M268 226 Q281 206 294 226" fill="none" stroke="#7C3AED" stroke-width="3.5" data-color="Purple" data-color-prop="stroke"/>
        <!-- Coastal Bush (Green) -->
        <circle cx="372" cy="208" r="22" fill="#22B44C" data-color="Green"/>
        <circle cx="348" cy="216" r="16" fill="#22B44C" data-color="Green"/>
      </svg>`
    },
    {
      id: 'city',
      name: 'City at Night',
      colors: [
        { name: 'Blue', hex: '#2D52B3' },
        { name: 'Yellow', hex: '#FDE047' },
        { name: 'Orange', hex: '#F97316' },
        { name: 'Red', hex: '#DC2626' },
        { name: 'Cyan', hex: '#06B6D4' },
        { name: 'Pink', hex: '#EC4899' },
        { name: 'Purple', hex: '#7C3AED' },
        { name: 'Green', hex: '#16A34A' }
      ],
      svg: `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="City skyline at night">
        <!-- Night Sky (Blue) -->
        <rect x="0" y="0" width="400" height="232" fill="#2D52B3" data-color="Blue"/>
        <!-- Crescent Moon (Yellow) -->
        <circle cx="332" cy="48" r="26" fill="#FDE047" data-color="Yellow"/>
        <circle cx="342" cy="40" r="21" fill="#2D52B3" data-color="Blue"/>
        <!-- Distant Stars (neutral) -->
        <g fill="#FFFFFF" opacity="0.85">
          <circle cx="48" cy="30" r="2.2"/><circle cx="118" cy="24" r="1.8"/><circle cx="186" cy="38" r="2.4"/>
          <circle cx="256" cy="22" r="2"/><circle cx="372" cy="96" r="1.8"/><circle cx="24" cy="78" r="1.6"/>
        </g>
        <!-- Left Purple Highrise -->
        <rect x="14" y="92" width="66" height="140" rx="3" fill="#7C3AED" data-color="Purple"/>
        <rect x="30" y="72" width="34" height="20" fill="#7C3AED" data-color="Purple"/>
        <rect x="44" y="50" width="6" height="22" fill="#7C3AED" data-color="Purple"/>
        <!-- Cyan Glass Skyscraper -->
        <rect x="86" y="48" width="64" height="184" rx="4" fill="#06B6D4" data-color="Cyan"/>
        <polygon points="86,48 118,22 150,48" fill="#06B6D4" data-color="Cyan"/>
        <!-- Orange Apartment Tower -->
        <rect x="156" y="88" width="70" height="144" rx="3" fill="#F97316" data-color="Orange"/>
        <!-- Pink Neon Tower -->
        <rect x="232" y="64" width="60" height="168" rx="3" fill="#EC4899" data-color="Pink"/>
        <rect x="246" y="48" width="32" height="16" fill="#EC4899" data-color="Pink"/>
        <!-- Red Brick Theater -->
        <rect x="298" y="106" width="90" height="126" rx="3" fill="#DC2626" data-color="Red"/>
        <rect x="308" y="122" width="70" height="18" rx="4" fill="#EC4899" data-color="Pink"/>
        <!-- Glowing Windows (Yellow) -->
        <g fill="#FDE047" data-color="Yellow">
          <rect x="26" y="110" width="12" height="14" rx="1"/><rect x="52" y="110" width="12" height="14" rx="1"/>
          <rect x="26" y="138" width="12" height="14" rx="1"/><rect x="52" y="138" width="12" height="14" rx="1"/>
          <rect x="26" y="166" width="12" height="14" rx="1"/>
          <rect x="98" y="66" width="14" height="16" rx="1"/><rect x="124" y="66" width="14" height="16" rx="1"/>
          <rect x="98" y="96" width="14" height="16" rx="1"/><rect x="124" y="96" width="14" height="16" rx="1"/>
          <rect x="98" y="126" width="14" height="16" rx="1"/><rect x="124" y="126" width="14" height="16" rx="1"/>
          <rect x="98" y="156" width="14" height="16" rx="1"/><rect x="124" y="156" width="14" height="16" rx="1"/>
          <rect x="168" y="106" width="14" height="14" rx="1"/><rect x="198" y="106" width="14" height="14" rx="1"/>
          <rect x="168" y="134" width="14" height="14" rx="1"/><rect x="198" y="134" width="14" height="14" rx="1"/>
          <rect x="168" y="162" width="14" height="14" rx="1"/><rect x="198" y="162" width="14" height="14" rx="1"/>
          <rect x="244" y="84" width="12" height="14" rx="1"/><rect x="268" y="84" width="12" height="14" rx="1"/>
          <rect x="244" y="114" width="12" height="14" rx="1"/><rect x="268" y="114" width="12" height="14" rx="1"/>
          <rect x="244" y="144" width="12" height="14" rx="1"/>
          <rect x="314" y="154" width="16" height="18" rx="1"/><rect x="352" y="154" width="16" height="18" rx="1"/>
        </g>
        <!-- Road (neutral dark asphalt) -->
        <rect x="0" y="230" width="400" height="50" fill="#1E2028"/>
        <path d="M12 256 h26 M64 256 h26 M116 256 h26 M168 256 h26 M220 256 h26 M272 256 h26 M324 256 h26 M376 256 h24" stroke="#E5E7EB" stroke-width="3" opacity="0.45"/>
        <!-- City Park Trees (Green) -->
        <circle cx="48" cy="218" r="22" fill="#16A34A" data-color="Green"/>
        <circle cx="80" cy="222" r="18" fill="#16A34A" data-color="Green"/>
        <circle cx="290" cy="220" r="20" fill="#16A34A" data-color="Green"/>
        <circle cx="322" cy="222" r="17" fill="#16A34A" data-color="Green"/>
        <!-- Taxi Cab (Yellow) -->
        <rect x="136" y="236" width="66" height="22" rx="6" fill="#FDE047" data-color="Yellow"/>
        <path d="M150 236 L158 222 H182 L190 236 Z" fill="#FDE047" data-color="Yellow"/>
        <circle cx="152" cy="260" r="7" fill="#111827"/>
        <circle cx="186" cy="260" r="7" fill="#111827"/>
        <!-- Red Car -->
        <rect x="234" y="242" width="58" height="20" rx="6" fill="#DC2626" data-color="Red"/>
        <path d="M246 242 L254 228 H274 L282 242 Z" fill="#DC2626" data-color="Red"/>
        <circle cx="248" cy="264" r="7" fill="#111827"/>
        <circle cx="278" cy="264" r="7" fill="#111827"/>
        <!-- Glowing Bridge / River strip at foreground right (Cyan) -->
        <rect x="0" y="272" width="400" height="8" fill="#06B6D4" data-color="Cyan"/>
        <!-- Streetlamp globes (Orange) -->
        <circle cx="22" cy="212" r="7" fill="#F97316" data-color="Orange"/>
        <circle cx="378" cy="212" r="7" fill="#F97316" data-color="Orange"/>
      </svg>`
    },
    {
      id: 'garden',
      name: 'Flower Garden',
      colors: [
        { name: 'Blue', hex: '#38BDF8' },
        { name: 'Green', hex: '#16A34A' },
        { name: 'Brown', hex: '#9A5220' },
        { name: 'Yellow', hex: '#FACC15' },
        { name: 'Red', hex: '#DC2626' },
        { name: 'Pink', hex: '#EC4899' },
        { name: 'Purple', hex: '#7C3AED' },
        { name: 'Orange', hex: '#F97316' }
      ],
      svg: `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Colorful flower garden">
        <!-- Sky (Blue) -->
        <rect x="0" y="0" width="400" height="148" fill="#38BDF8" data-color="Blue"/>
        <!-- Sun (Yellow) -->
        <circle cx="62" cy="48" r="28" fill="#FACC15" data-color="Yellow"/>
        <!-- Clouds (neutral) -->
        <g fill="#FFFFFF" opacity="0.88">
          <ellipse cx="220" cy="44" rx="28" ry="11"/><ellipse cx="242" cy="36" rx="18" ry="11"/>
          <ellipse cx="342" cy="56" rx="22" ry="9"/>
        </g>
        <!-- Rolling Bushes (Green) -->
        <circle cx="48" cy="148" r="38" fill="#16A34A" data-color="Green"/>
        <circle cx="118" cy="152" r="32" fill="#16A34A" data-color="Green"/>
        <circle cx="290" cy="150" r="36" fill="#16A34A" data-color="Green"/>
        <circle cx="358" cy="146" r="42" fill="#16A34A" data-color="Green"/>
        <!-- Wooden Fence (Brown) -->
        <g fill="#9A5220" data-color="Brown">
          <rect x="0" y="138" width="400" height="10"/>
          <rect x="14" y="108" width="16" height="62" rx="3"/>
          <rect x="54" y="108" width="16" height="62" rx="3"/>
          <rect x="94" y="108" width="16" height="62" rx="3"/>
          <rect x="134" y="108" width="16" height="62" rx="3"/>
          <rect x="174" y="108" width="16" height="62" rx="3"/>
          <rect x="214" y="108" width="16" height="62" rx="3"/>
          <rect x="254" y="108" width="16" height="62" rx="3"/>
          <rect x="294" y="108" width="16" height="62" rx="3"/>
          <rect x="334" y="108" width="16" height="62" rx="3"/>
          <rect x="374" y="108" width="16" height="62" rx="3"/>
        </g>
        <!-- Lawn (Green) -->
        <rect x="0" y="164" width="400" height="116" fill="#16A34A" data-color="Green"/>
        <!-- Dirt Garden Path & Bed (Brown) -->
        <path d="M162 280 Q186 220 194 164 H216 Q226 220 250 280 Z" fill="#9A5220" data-color="Brown"/>
        <!-- Sunflowers (Yellow) -->
        <g stroke="#16A34A" stroke-width="5" data-color="Green" data-color-prop="stroke">
          <line x1="60" y1="224" x2="60" y2="122"/>
          <line x1="112" y1="236" x2="112" y2="148"/>
        </g>
        <circle cx="60" cy="116" r="24" fill="#FACC15" data-color="Yellow"/>
        <circle cx="60" cy="116" r="10" fill="#9A5220" data-color="Brown"/>
        <circle cx="112" cy="144" r="20" fill="#FACC15" data-color="Yellow"/>
        <circle cx="112" cy="144" r="8" fill="#9A5220" data-color="Brown"/>
        <!-- Red Tulips -->
        <g stroke="#16A34A" stroke-width="4" data-color="Green" data-color-prop="stroke">
          <line x1="48" y1="264" x2="48" y2="218"/>
          <line x1="92" y1="268" x2="92" y2="224"/>
          <line x1="138" y1="262" x2="138" y2="218"/>
        </g>
        <path d="M32 214 Q32 238 48 238 Q64 238 64 214 L56 222 L48 210 L40 222 Z" fill="#DC2626" data-color="Red"/>
        <path d="M76 220 Q76 244 92 244 Q108 244 108 220 L100 228 L92 216 L84 228 Z" fill="#DC2626" data-color="Red"/>
        <path d="M122 212 Q122 236 138 236 Q154 236 154 212 L146 220 L138 208 L130 220 Z" fill="#DC2626" data-color="Red"/>
        <!-- Purple Lavender Patch -->
        <g fill="#7C3AED" data-color="Purple">
          <ellipse cx="268" cy="198" rx="9" ry="26"/>
          <ellipse cx="288" cy="190" rx="9" ry="30"/>
          <ellipse cx="308" cy="196" rx="9" ry="26"/>
          <ellipse cx="328" cy="188" rx="9" ry="30"/>
          <ellipse cx="348" cy="196" rx="9" ry="26"/>
        </g>
        <!-- Pink Roses -->
        <g fill="#EC4899" data-color="Pink">
          <circle cx="272" cy="242" r="18"/>
          <circle cx="318" cy="248" r="20"/>
          <circle cx="364" cy="238" r="17"/>
          <circle cx="152" cy="166" r="14"/>
          <circle cx="176" cy="176" r="12"/>
        </g>
        <!-- Orange Flower Pots & Marigolds -->
        <polygon points="34,174 74,174 68,202 40,202" fill="#F97316" data-color="Orange"/>
        <circle cx="222" cy="222" r="15" fill="#F97316" data-color="Orange"/>
        <circle cx="372" cy="186" r="16" fill="#F97316" data-color="Orange"/>
        <circle cx="256" cy="106" r="11" fill="#F97316" data-color="Orange"/>
        <!-- Blue Watering Can -->
        <rect x="218" y="182" width="32" height="24" rx="5" fill="#38BDF8" data-color="Blue"/>
        <path d="M218 190 L202 180 L205 196 Z" fill="#38BDF8" data-color="Blue"/>
        <path d="M250 185 Q262 185 262 195 Q262 204 250 204" fill="none" stroke="#38BDF8" stroke-width="4" data-color="Blue" data-color-prop="stroke"/>
        <!-- Butterflies (Pink & Yellow) -->
        <ellipse cx="164" cy="88" rx="10" ry="7" fill="#EC4899" data-color="Pink"/>
        <ellipse cx="180" cy="88" rx="10" ry="7" fill="#EC4899" data-color="Pink"/>
        <ellipse cx="322" cy="86" rx="9" ry="6" fill="#FACC15" data-color="Yellow"/>
        <ellipse cx="336" cy="86" rx="9" ry="6" fill="#FACC15" data-color="Yellow"/>
      </svg>`
    },
    {
      id: 'market',
      name: 'Fruit Market',
      colors: [
        { name: 'Blue', hex: '#2563EB' },
        { name: 'Yellow', hex: '#FACC15' },
        { name: 'Red', hex: '#DC2626' },
        { name: 'Orange', hex: '#F97316' },
        { name: 'Green', hex: '#16A34A' },
        { name: 'Purple', hex: '#7C3AED' },
        { name: 'Brown', hex: '#9A5220' },
        { name: 'Pink', hex: '#EC4899' }
      ],
      svg: `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Colorful fruit market stall">
        <!-- Neutral light plaster market wall -->
        <rect x="0" y="0" width="400" height="280" fill="#F3EFE6"/>
        <!-- Striped Awning (Red, Yellow, Blue) -->
        <path d="M10 10 H390 V68 Q365 86 340 68 Q315 86 290 68 Q265 86 240 68 Q215 86 190 68 Q165 86 140 68 Q115 86 90 68 Q65 86 40 68 Q25 86 10 68 Z" fill="#DC2626" data-color="Red"/>
        <rect x="65" y="10" width="55" height="66" fill="#FACC15" data-color="Yellow"/>
        <rect x="175" y="10" width="55" height="66" fill="#2563EB" data-color="Blue"/>
        <rect x="285" y="10" width="55" height="66" fill="#FACC15" data-color="Yellow"/>
        <!-- Wooden Stall Frame & Counter (Brown) -->
        <rect x="26" y="72" width="16" height="196" fill="#9A5220" data-color="Brown"/>
        <rect x="358" y="72" width="16" height="196" fill="#9A5220" data-color="Brown"/>
        <rect x="18" y="198" width="364" height="70" rx="4" fill="#9A5220" data-color="Brown"/>
        <rect x="14" y="190" width="372" height="14" rx="4" fill="#9A5220" data-color="Brown"/>
        <!-- Front Sign Banner (Blue) -->
        <rect x="108" y="218" width="184" height="36" rx="8" fill="#2563EB" data-color="Blue"/>
        <text x="200" y="242" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="16" fill="#FFFFFF" letter-spacing="2">FRESH</text>
        <!-- Hanging Bunting Flags (Pink) -->
        <polygon points="44,82 78,82 61,108" fill="#EC4899" data-color="Pink"/>
        <polygon points="104,82 138,82 121,108" fill="#EC4899" data-color="Pink"/>
        <polygon points="262,82 296,82 279,108" fill="#EC4899" data-color="Pink"/>
        <polygon points="322,82 356,82 339,108" fill="#EC4899" data-color="Pink"/>
        <!-- Upper Shelf: Oranges (Orange) -->
        <g fill="#F97316" data-color="Orange">
          <circle cx="68" cy="176" r="15"/><circle cx="96" cy="176" r="15"/>
          <circle cx="82" cy="154" r="15"/><circle cx="110" cy="154" r="15"/>
          <circle cx="124" cy="176" r="15"/>
        </g>
        <!-- Watermelon Stack (Green rind + Red inside) -->
        <path d="M148 190 A36 36 0 0 1 220 190 Z" fill="#16A34A" data-color="Green"/>
        <path d="M156 190 A28 28 0 0 1 212 190 Z" fill="#DC2626" data-color="Red"/>
        <circle cx="174" cy="180" r="2.2" fill="#111827"/>
        <circle cx="184" cy="174" r="2.2" fill="#111827"/>
        <circle cx="196" cy="180" r="2.2" fill="#111827"/>
        <!-- Green Apples / Limes Cluster -->
        <g fill="#16A34A" data-color="Green">
          <circle cx="164" cy="142" r="14"/>
          <circle cx="190" cy="142" r="14"/>
          <circle cx="216" cy="142" r="14"/>
          <circle cx="178" cy="122" r="14"/>
        </g>
        <!-- Grapes & Plums (Purple) -->
        <g fill="#7C3AED" data-color="Purple">
          <circle cx="248" cy="150" r="12"/><circle cx="268" cy="150" r="12"/><circle cx="288" cy="150" r="12"/>
          <circle cx="258" cy="168" r="12"/><circle cx="278" cy="168" r="12"/>
          <circle cx="268" cy="182" r="11"/>
          <circle cx="236" cy="180" r="13"/><circle cx="298" cy="178" r="13"/>
        </g>
        <!-- Dragonfruit / Pink Peaches (Pink) -->
        <g fill="#EC4899" data-color="Pink">
          <ellipse cx="332" cy="176" rx="16" ry="18"/>
          <ellipse cx="358" cy="176" rx="15" ry="17"/>
          <ellipse cx="344" cy="150" rx="15" ry="17"/>
        </g>
        <!-- Bananas & Lemons (Yellow) -->
        <path d="M54 128 Q84 148 118 116 Q88 128 54 128 Z" fill="#FACC15" data-color="Yellow"/>
        <ellipse cx="144" cy="118" rx="14" ry="10" fill="#FACC15" data-color="Yellow"/>
        <ellipse cx="222" cy="110" rx="14" ry="10" fill="#FACC15" data-color="Yellow"/>
        <circle cx="316" cy="126" r="14" fill="#FACC15" data-color="Yellow"/>
        <!-- Blueberries Basket (Blue) -->
        <g fill="#2563EB" data-color="Blue">
          <circle cx="54" cy="238" r="11"/><circle cx="74" cy="238" r="11"/><circle cx="64" cy="222" r="11"/>
          <circle cx="326" cy="238" r="11"/><circle cx="346" cy="238" r="11"/><circle cx="336" cy="222" r="11"/>
        </g>
        <!-- Red Apples on Counter -->
        <circle cx="204" cy="122" r="13" fill="#DC2626" data-color="Red"/>
        <circle cx="232" cy="126" r="13" fill="#DC2626" data-color="Red"/>
        <!-- Crate Labels / Corner Stripes (Orange) -->
        <rect x="44" y="250" width="44" height="12" rx="3" fill="#F97316" data-color="Orange"/>
        <rect x="312" y="250" width="44" height="12" rx="3" fill="#F97316" data-color="Orange"/>
      </svg>`
    },
    {
      id: 'underwater',
      name: 'Coral Reef',
      colors: [
        { name: 'Blue', hex: '#1E5CC7' },
        { name: 'Cyan', hex: '#22D3EE' },
        { name: 'Yellow', hex: '#FACC15' },
        { name: 'Orange', hex: '#F97316' },
        { name: 'Pink', hex: '#EC4899' },
        { name: 'Green', hex: '#16A34A' },
        { name: 'Purple', hex: '#7C3AED' },
        { name: 'Brown', hex: '#9A5220' }
      ],
      svg: `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Underwater coral reef scene">
        <!-- Ocean Water (Blue) -->
        <rect x="0" y="0" width="400" height="232" fill="#1E5CC7" data-color="Blue"/>
        <!-- Surface Light Rays (Cyan) -->
        <polygon points="40,0 92,0 132,148 92,148" fill="#22D3EE" opacity="0.28" data-color="Cyan"/>
        <polygon points="220,0 278,0 322,158 274,158" fill="#22D3EE" opacity="0.26" data-color="Cyan"/>
        <!-- Sandy Seabed (Yellow) -->
        <path d="M0 226 Q110 208 220 224 T400 216 V280 H0 Z" fill="#FACC15" data-color="Yellow"/>
        <!-- Swaying Kelp / Seaweed (Green) -->
        <g fill="#16A34A" data-color="Green">
          <path d="M26 236 Q12 190 34 152 Q52 118 32 82 Q52 112 42 152 Q28 190 42 236 Z"/>
          <path d="M54 240 Q42 196 64 162 Q80 130 60 100 Q80 132 70 166 Q56 196 68 240 Z"/>
          <path d="M352 236 Q336 186 358 148 Q374 114 354 78 Q378 112 368 152 Q352 186 368 236 Z"/>
          <path d="M376 238 Q364 200 384 166 Q396 142 380 116 Q398 142 390 172 Q376 202 388 238 Z"/>
        </g>
        <!-- Sunken Treasure Chest (Brown) -->
        <rect x="164" y="198" width="76" height="44" rx="5" fill="#9A5220" data-color="Brown"/>
        <path d="M164 198 Q202 168 240 198 Z" fill="#9A5220" data-color="Brown"/>
        <rect x="194" y="206" width="16" height="14" rx="3" fill="#FACC15" data-color="Yellow"/>
        <!-- Gold Coins spilling out (Yellow) -->
        <circle cx="152" cy="242" r="7" fill="#FACC15" data-color="Yellow"/>
        <circle cx="250" cy="244" r="7" fill="#FACC15" data-color="Yellow"/>
        <!-- Pink Coral Reef -->
        <g fill="#EC4899" data-color="Pink">
          <path d="M98 238 Q86 204 102 184 Q112 200 108 214 Q120 188 134 198 Q124 218 122 238 Z"/>
          <circle cx="298" cy="224" r="22"/>
          <circle cx="322" cy="232" r="18"/>
        </g>
        <!-- Jellyfish (Cyan) -->
        <path d="M88 92 A26 24 0 0 1 140 92 Z" fill="#22D3EE" data-color="Cyan"/>
        <path d="M96 92 Q92 114 98 126 M108 92 Q112 118 106 132 M120 92 Q116 116 122 130 M132 92 Q136 112 130 124" fill="none" stroke="#22D3EE" stroke-width="3.5" stroke-linecap="round" data-color="Cyan" data-color-prop="stroke"/>
        <!-- Bubbles (Cyan) -->
        <circle cx="162" cy="64" r="8" fill="#22D3EE" data-color="Cyan"/>
        <circle cx="176" cy="40" r="6" fill="#22D3EE" data-color="Cyan"/>
        <circle cx="240" cy="148" r="7" fill="#22D3EE" data-color="Cyan"/>
        <!-- Friendly Octopus (Purple) -->
        <circle cx="282" cy="96" r="28" fill="#7C3AED" data-color="Purple"/>
        <path d="M260 112 Q242 128 248 144 M270 118 Q264 136 274 148 M292 118 Q298 136 288 148 M304 112 Q322 128 316 144" fill="none" stroke="#7C3AED" stroke-width="8" stroke-linecap="round" data-color="Purple" data-color-prop="stroke"/>
        <circle cx="272" cy="94" r="4.5" fill="#FFFFFF"/>
        <circle cx="292" cy="94" r="4.5" fill="#FFFFFF"/>
        <circle cx="272" cy="94" r="2.2" fill="#111827"/>
        <circle cx="292" cy="94" r="2.2" fill="#111827"/>
        <!-- Clownfish (Orange) -->
        <ellipse cx="182" cy="126" rx="28" ry="16" fill="#F97316" data-color="Orange"/>
        <polygon points="208,126 226,112 226,140" fill="#F97316" data-color="Orange"/>
        <rect x="174" y="111" width="6" height="30" rx="2" fill="#FFFFFF" opacity="0.88"/>
        <circle cx="164" cy="122" r="2.6" fill="#111827"/>
        <!-- Starfish (Orange) -->
        <polygon points="104,242 110,255 124,256 113,265 116,278 104,270 92,278 95,265 84,256 98,255" fill="#F97316" data-color="Orange"/>
        <!-- Yellow Tang Fish -->
        <ellipse cx="122" cy="164" rx="20" ry="15" fill="#FACC15" data-color="Yellow"/>
        <polygon points="102,164 88,152 88,176" fill="#FACC15" data-color="Yellow"/>
        <circle cx="132" cy="160" r="2.3" fill="#111827"/>
      </svg>`
    },
    {
      id: 'space',
      name: 'Outer Space',
      colors: [
        { name: 'Blue', hex: '#2B4BA6' },
        { name: 'Yellow', hex: '#FDE047' },
        { name: 'Red', hex: '#DC2626' },
        { name: 'Orange', hex: '#F97316' },
        { name: 'Cyan', hex: '#06B6D4' },
        { name: 'Green', hex: '#22C55E' },
        { name: 'Purple', hex: '#7C3AED' },
        { name: 'Pink', hex: '#EC4899' }
      ],
      svg: `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Colorful outer space scene">
        <!-- Deep Indigo Space Backdrop (Blue) -->
        <rect x="0" y="0" width="400" height="280" fill="#2B4BA6" data-color="Blue"/>
        <!-- Nebula Clouds (Purple) -->
        <ellipse cx="88" cy="212" rx="74" ry="38" fill="#7C3AED" data-color="Purple"/>
        <ellipse cx="318" cy="64" rx="68" ry="34" fill="#7C3AED" data-color="Purple"/>
        <!-- Stars (Yellow) -->
        <g fill="#FDE047" data-color="Yellow">
          <polygon points="48,40 52,50 62,54 52,58 48,68 44,58 34,54 44,50"/>
          <polygon points="184,24 187,32 195,35 187,38 184,46 181,38 173,35 181,32"/>
          <polygon points="358,154 362,164 372,168 362,172 358,182 354,172 344,168 354,164"/>
          <circle cx="122" cy="36" r="5"/>
          <circle cx="242" cy="242" r="6"/>
          <circle cx="30" cy="144" r="5"/>
        </g>
        <!-- Ringed Planet (Orange + Cyan ring) -->
        <ellipse cx="88" cy="112" rx="54" ry="13" transform="rotate(-18 88 112)" fill="none" stroke="#06B6D4" stroke-width="9" data-color="Cyan" data-color-prop="stroke"/>
        <circle cx="88" cy="112" r="30" fill="#F97316" data-color="Orange"/>
        <!-- Pink Planet -->
        <circle cx="324" cy="96" r="24" fill="#EC4899" data-color="Pink"/>
        <ellipse cx="324" cy="96" rx="40" ry="8" transform="rotate(20 324 96)" fill="none" stroke="#EC4899" stroke-width="4" opacity="0.85" data-color="Pink" data-color-prop="stroke"/>
        <!-- Red Planet (Mars) -->
        <circle cx="326" cy="222" r="32" fill="#DC2626" data-color="Red"/>
        <circle cx="314" cy="212" r="6" fill="#991B1B" opacity="0.4"/>
        <circle cx="338" cy="232" r="8" fill="#991B1B" opacity="0.35"/>
        <!-- Alien Planet / UFO (Green) -->
        <ellipse cx="110" cy="232" rx="34" ry="13" fill="#22C55E" data-color="Green"/>
        <path d="M90 230 A20 18 0 0 1 130 230 Z" fill="#06B6D4" data-color="Cyan"/>
        <circle cx="102" cy="224" r="3" fill="#111827"/>
        <circle cx="118" cy="224" r="3" fill="#111827"/>
        <circle cx="268" cy="36" r="14" fill="#22C55E" data-color="Green"/>
        <!-- Rocket Ship -->
        <g transform="translate(200,140) rotate(12)">
          <!-- Flame (Orange & Yellow) -->
          <path d="M-16 48 Q0 92 16 48 Z" fill="#F97316" data-color="Orange"/>
          <path d="M-8 48 Q0 76 8 48 Z" fill="#FDE047" data-color="Yellow"/>
          <!-- Fins (Red) -->
          <polygon points="-22,22 -42,50 -20,46" fill="#DC2626" data-color="Red"/>
          <polygon points="22,22 42,50 20,46" fill="#DC2626" data-color="Red"/>
          <!-- Body (neutral crisp white) -->
          <path d="M0 -68 Q28 -30 24 46 H-24 Q-28 -30 0 -68 Z" fill="#F8FAFC"/>
          <!-- Nosecone (Red) -->
          <path d="M0 -68 Q17 -48 21 -30 H-21 Q-17 -48 0 -68 Z" fill="#DC2626" data-color="Red"/>
          <!-- Window (Cyan) -->
          <circle cx="0" cy="-6" r="12" fill="#06B6D4" data-color="Cyan" stroke="#1E293B" stroke-width="3"/>
          <!-- Stripe (Pink) -->
          <rect x="-24" y="22" width="48" height="10" fill="#EC4899" data-color="Pink"/>
        </g>
        <!-- Small Asteroid Glow (Yellow) -->
        <circle cx="48" cy="240" r="18" fill="#FDE047" data-color="Yellow"/>
      </svg>`
    },
    {
      id: 'farm',
      name: 'Sunny Farm',
      colors: [
        { name: 'Blue', hex: '#38BDF8' },
        { name: 'Green', hex: '#16A34A' },
        { name: 'Red', hex: '#DC2626' },
        { name: 'Yellow', hex: '#FACC15' },
        { name: 'Brown', hex: '#9A5220' },
        { name: 'Orange', hex: '#F97316' },
        { name: 'Pink', hex: '#EC4899' },
        { name: 'Purple', hex: '#7C3AED' }
      ],
      svg: `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sunny countryside farm scene">
        <!-- Sky (Blue) -->
        <rect x="0" y="0" width="400" height="162" fill="#38BDF8" data-color="Blue"/>
        <!-- Sun (Yellow) -->
        <circle cx="338" cy="48" r="28" fill="#FACC15" data-color="Yellow"/>
        <!-- Cloud (neutral) -->
        <g fill="#FFFFFF" opacity="0.88">
          <ellipse cx="104" cy="44" rx="30" ry="12"/><ellipse cx="126" cy="36" rx="20" ry="11"/>
        </g>
        <!-- Rolling Green Hills -->
        <ellipse cx="100" cy="196" rx="160" ry="52" fill="#16A34A" data-color="Green"/>
        <ellipse cx="320" cy="202" rx="150" ry="50" fill="#16A34A" data-color="Green"/>
        <rect x="0" y="190" width="400" height="90" fill="#16A34A" data-color="Green"/>
        <!-- Purple Silo Dome & Body -->
        <rect x="206" y="88" width="42" height="106" fill="#7C3AED" data-color="Purple"/>
        <path d="M206 88 A21 20 0 0 1 248 88 Z" fill="#7C3AED" data-color="Purple"/>
        <rect x="206" y="114" width="42" height="8" fill="#FFFFFF" opacity="0.35"/>
        <!-- Classic Red Barn -->
        <polygon points="84,126 146,78 208,126 208,200 84,200" fill="#DC2626" data-color="Red"/>
        <path d="M74 130 L146 72 L218 130" fill="none" stroke="#9A5220" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" data-color="Brown" data-color-prop="stroke"/>
        <!-- Barn Doors (Brown with neutral white X) -->
        <rect x="122" y="148" width="48" height="52" fill="#9A5220" data-color="Brown"/>
        <path d="M122 148 L170 200 M170 148 L122 200" stroke="#FFFFFF" stroke-width="3" opacity="0.8"/>
        <rect x="134" y="102" width="24" height="22" fill="#FACC15" data-color="Yellow"/>
        <!-- Blue Duck Pond -->
        <ellipse cx="316" cy="212" rx="58" ry="18" fill="#38BDF8" data-color="Blue"/>
        <!-- Tree on Right (Brown trunk + Green canopy) -->
        <rect x="330" y="138" width="16" height="48" fill="#9A5220" data-color="Brown"/>
        <circle cx="338" cy="118" r="32" fill="#16A34A" data-color="Green"/>
        <!-- Wooden Fence (Brown) -->
        <g fill="#9A5220" data-color="Brown">
          <rect x="0" y="182" width="84" height="6"/><rect x="0" y="196" width="84" height="6"/>
          <rect x="14" y="174" width="8" height="36"/><rect x="44" y="174" width="8" height="36"/>
          <rect x="70" y="174" width="8" height="36"/>
        </g>
        <!-- Hay Bales (Yellow) -->
        <ellipse cx="52" cy="236" rx="28" ry="20" fill="#FACC15" data-color="Yellow"/>
        <ellipse cx="102" cy="242" rx="24" ry="18" fill="#FACC15" data-color="Yellow"/>
        <!-- Cute Pigs (Pink) -->
        <g fill="#EC4899" data-color="Pink">
          <ellipse cx="188" cy="236" rx="22" ry="16"/>
          <circle cx="206" cy="230" r="11"/>
          <ellipse cx="238" cy="250" rx="18" ry="13"/>
          <circle cx="252" cy="244" r="9"/>
        </g>
        <circle cx="210" cy="228" r="2" fill="#111827"/>
        <circle cx="256" cy="242" r="1.8" fill="#111827"/>
        <!-- Pumpkin Patch (Orange) -->
        <g fill="#F97316" data-color="Orange">
          <ellipse cx="294" cy="252" rx="18" ry="14"/>
          <ellipse cx="326" cy="254" rx="16" ry="13"/>
          <ellipse cx="358" cy="248" rx="18" ry="14"/>
        </g>
        <!-- Purple Wildflowers -->
        <g fill="#7C3AED" data-color="Purple">
          <circle cx="32" cy="262" r="8"/><circle cx="52" cy="266" r="8"/>
          <circle cx="142" cy="258" r="9"/><circle cx="164" cy="262" r="8"/>
        </g>
        <!-- Red Tractor Hint on Left -->
        <rect x="20" y="136" width="44" height="22" rx="4" fill="#DC2626" data-color="Red"/>
        <circle cx="30" cy="160" r="11" fill="#1F2937"/>
        <circle cx="58" cy="162" r="7" fill="#1F2937"/>
      </svg>`
    },
    {
      id: 'carnival',
      name: 'Fun Carnival',
      colors: [
        { name: 'Blue', hex: '#2563EB' },
        { name: 'Red', hex: '#DC2626' },
        { name: 'Yellow', hex: '#FACC15' },
        { name: 'Green', hex: '#16A34A' },
        { name: 'Orange', hex: '#F97316' },
        { name: 'Purple', hex: '#7C3AED' },
        { name: 'Pink', hex: '#EC4899' },
        { name: 'Brown', hex: '#9A5220' }
      ],
      svg: `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Festive carnival fairground scene">
        <!-- Twilight Festival Sky (Blue) -->
        <rect x="0" y="0" width="400" height="202" fill="#2563EB" data-color="Blue"/>
        <!-- Fireworks (Pink & Yellow) -->
        <g stroke="#EC4899" stroke-width="3.5" stroke-linecap="round" data-color="Pink" data-color-prop="stroke">
          <line x1="64" y1="24" x2="64" y2="56"/><line x1="48" y1="40" x2="80" y2="40"/>
          <line x1="52" y1="28" x2="76" y2="52"/><line x1="76" y1="28" x2="52" y2="52"/>
        </g>
        <g stroke="#FACC15" stroke-width="3.5" stroke-linecap="round" data-color="Yellow" data-color-prop="stroke">
          <line x1="340" y1="28" x2="340" y2="62"/><line x1="323" y1="45" x2="357" y2="45"/>
          <line x1="328" y1="33" x2="352" y2="57"/><line x1="352" y1="33" x2="328" y2="57"/>
        </g>
        <!-- Ferris Wheel -->
        <circle cx="298" cy="120" r="64" fill="none" stroke="#FACC15" stroke-width="6" data-color="Yellow" data-color-prop="stroke"/>
        <line x1="298" y1="120" x2="262" y2="204" stroke="#9A5220" stroke-width="7" data-color="Brown" data-color-prop="stroke"/>
        <line x1="298" y1="120" x2="334" y2="204" stroke="#9A5220" stroke-width="7" data-color="Brown" data-color-prop="stroke"/>
        <!-- Ferris Gondolas (Orange) -->
        <g fill="#F97316" data-color="Orange">
          <rect x="286" y="48" width="24" height="18" rx="4"/>
          <rect x="286" y="176" width="24" height="18" rx="4"/>
          <rect x="224" y="112" width="24" height="18" rx="4"/>
          <rect x="348" y="112" width="24" height="18" rx="4"/>
          <rect x="244" y="68" width="20" height="16" rx="4"/>
          <rect x="332" y="68" width="20" height="16" rx="4"/>
        </g>
        <!-- Big Top Tent (Red & Yellow stripes) -->
        <polygon points="36,136 128,62 220,136" fill="#DC2626" data-color="Red"/>
        <polygon points="78,136 128,62 178,136" fill="#FACC15" data-color="Yellow"/>
        <polygon points="104,136 128,62 152,136" fill="#DC2626" data-color="Red"/>
        <rect x="44" y="136" width="168" height="68" fill="#DC2626" data-color="Red"/>
        <rect x="74" y="136" width="32" height="68" fill="#FACC15" data-color="Yellow"/>
        <rect x="150" y="136" width="32" height="68" fill="#FACC15" data-color="Yellow"/>
        <!-- Tent Entrance (Purple) -->
        <path d="M108 204 V162 A20 18 0 0 1 148 162 V204 Z" fill="#7C3AED" data-color="Purple"/>
        <!-- Flag on Top (Purple) -->
        <polygon points="128,42 156,50 128,58" fill="#7C3AED" data-color="Purple"/>
        <rect x="126" y="40" width="4" height="24" fill="#9A5220" data-color="Brown"/>
        <!-- Fairground Lawn (Green) -->
        <rect x="0" y="200" width="400" height="44" fill="#16A34A" data-color="Green"/>
        <!-- Boardwalk Path (Brown) -->
        <rect x="0" y="236" width="400" height="44" fill="#9A5220" data-color="Brown"/>
        <!-- Cotton Candy Stand (Pink) -->
        <rect x="232" y="196" width="60" height="46" rx="4" fill="#EC4899" data-color="Pink"/>
        <circle cx="250" cy="184" r="14" fill="#EC4899" data-color="Pink"/>
        <circle cx="274" cy="186" r="12" fill="#EC4899" data-color="Pink"/>
        <!-- Balloons Cluster (Purple, Green, Orange) -->
        <ellipse cx="32" cy="176" rx="14" ry="18" fill="#7C3AED" data-color="Purple"/>
        <ellipse cx="52" cy="158" rx="13" ry="17" fill="#16A34A" data-color="Green"/>
        <ellipse cx="364" cy="182" rx="14" ry="18" fill="#7C3AED" data-color="Purple"/>
        <ellipse cx="342" cy="166" rx="12" ry="16" fill="#EC4899" data-color="Pink"/>
        <!-- Popcorn / Ticket Booth (Orange) -->
        <rect x="308" y="204" width="48" height="38" rx="4" fill="#F97316" data-color="Orange"/>
        <!-- Hedges (Green) -->
        <circle cx="14" cy="212" r="18" fill="#16A34A" data-color="Green"/>
        <circle cx="388" cy="212" r="18" fill="#16A34A" data-color="Green"/>
      </svg>`
    }
  ];

  /* ------------------------------------------------------------------------
     Web Audio API Sound Effects (zero external files)
     ------------------------------------------------------------------------ */
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    tone(freq, dur, type = 'sine', vol = 0.12, delay = 0, endFreq = null) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
      }

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    click() {
      this.tone(520, 0.06, 'triangle', 0.08);
    }

    start() {
      this.tone(392, 0.12, 'triangle', 0.1, 0);
      this.tone(523, 0.14, 'triangle', 0.1, 0.08);
      this.tone(659, 0.22, 'triangle', 0.12, 0.16);
    }

    steal() {
      // Sneaky tiptoe descending mystery tone
      this.tone(440, 0.18, 'sine', 0.07, 0, 310);
      this.tone(330, 0.22, 'sine', 0.06, 0.16, 220);
    }

    correct(streak) {
      const boost = Math.min(streak - 1, 6) * 28;
      this.tone(523 + boost, 0.11, 'triangle', 0.12, 0);
      this.tone(659 + boost, 0.12, 'triangle', 0.12, 0.07);
      this.tone(784 + boost, 0.24, 'sine', 0.14, 0.14);
    }

    wrong() {
      this.tone(240, 0.18, 'sawtooth', 0.09, 0, 175);
      this.tone(175, 0.28, 'sawtooth', 0.09, 0.14, 120);
    }

    timeout() {
      this.tone(420, 0.12, 'square', 0.06, 0);
      this.tone(300, 0.25, 'square', 0.06, 0.13, 180);
    }

    sceneClear() {
      this.tone(523, 0.1, 'triangle', 0.1, 0);
      this.tone(659, 0.1, 'triangle', 0.1, 0.08);
      this.tone(784, 0.1, 'triangle', 0.1, 0.16);
      this.tone(1046, 0.3, 'triangle', 0.12, 0.24);
    }

    gameOver() {
      this.tone(392, 0.18, 'triangle', 0.1, 0);
      this.tone(349, 0.18, 'triangle', 0.1, 0.16);
      this.tone(330, 0.18, 'triangle', 0.1, 0.32);
      this.tone(262, 0.42, 'triangle', 0.12, 0.48);
    }
  }

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  function safeGet(key, fallback) {
    try {
      const val = window.localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      /* ignore quota / privacy mode errors */
    }
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function neutralGrayForHex(hex) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    // Clamp into a crisp neutral mid-gray range so dark blues and bright yellows
    // both visibly lose their color and never vanish into pure black/white.
    const clamped = Math.round(Math.max(106, Math.min(176, lum * 0.72 + 46)));
    const h = clamped.toString(16).padStart(2, '0');
    return `#${h}${h}${h}`;
  }

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const el = {
    html: document.documentElement,
    screens: {
      start: document.getElementById('screen-start'),
      game: document.getElementById('screen-game'),
      gameover: document.getElementById('screen-gameover')
    },
    startMascot: document.getElementById('start-mascot'),
    gameMascot: document.getElementById('game-mascot'),
    curtainMascot: document.getElementById('curtain-mascot'),
    gameoverMascot: document.getElementById('gameover-mascot'),
    startBestDiff: document.getElementById('start-best-diff'),
    startBestScore: document.getElementById('start-best-score'),
    diffBtns: Array.from(document.querySelectorAll('.diff-btn')),
    btnPlay: document.getElementById('btn-play'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnChangeDiff: document.getElementById('btn-change-diff'),
    hudScore: document.getElementById('hud-score'),
    hudStreak: document.getElementById('hud-streak'),
    streakPill: document.getElementById('streak-pill'),
    hudLives: document.getElementById('hud-lives'),
    phaseText: document.getElementById('phase-text'),
    sceneName: document.getElementById('scene-name'),
    theftCounter: document.getElementById('theft-counter'),
    timerTrack: document.getElementById('timer-track'),
    timerFill: document.getElementById('timer-fill'),
    galleryFrame: document.getElementById('gallery-frame'),
    svgViewport: document.getElementById('svg-viewport'),
    heistCurtain: document.getElementById('heist-curtain'),
    feedbackToast: document.getElementById('feedback-toast'),
    sceneBanner: document.getElementById('scene-banner'),
    bannerTitle: document.getElementById('banner-title'),
    choicesPrompt: document.getElementById('choices-prompt'),
    choicesGrid: document.getElementById('choices-grid'),
    kbdHint: document.querySelector('.kbd-hint'),
    goScore: document.getElementById('go-score'),
    goBest: document.getElementById('go-best'),
    goDiffLabel: document.getElementById('go-diff-label'),
    goNewBest: document.getElementById('go-new-best'),
    goCaught: document.getElementById('go-caught'),
    goScenes: document.getElementById('go-scenes'),
    goStreak: document.getElementById('go-streak'),
    gameoverTitle: document.getElementById('gameover-title'),
    gameoverSub: document.getElementById('gameover-sub')
  };

  /* ------------------------------------------------------------------------
     Game State
     ------------------------------------------------------------------------ */
  const sfx = new SoundFX();

  const state = {
    screen: 'start',
    phase: 'idle', // idle | memorize | steal | guess | reveal | transition
    difficulty: 'medium',
    score: 0,
    lives: MAX_LIVES,
    streak: 0,
    maxStreak: 0,
    caughtCount: 0,
    scenesCleared: 0,
    sceneQueue: [],
    currentScene: null,
    theftIndex: 0, // 0..4 within scene
    stolenColors: new Set(),
    targetColor: null, // { name, hex }
    currentChoices: [],
    guessStartTime: 0,
    roundToken: 0
  };

  const activeTimeouts = new Set();
  let activeRaf = null;

  /* ------------------------------------------------------------------------
     Timer Lifecycle Management (zero overlapping rounds!)
     ------------------------------------------------------------------------ */
  function later(fn, ms) {
    const token = state.roundToken;
    const id = window.setTimeout(() => {
      activeTimeouts.delete(id);
      if (token === state.roundToken) fn();
    }, ms);
    activeTimeouts.add(id);
    return id;
  }

  function clearAllTimers() {
    state.roundToken += 1;
    activeTimeouts.forEach((id) => window.clearTimeout(id));
    activeTimeouts.clear();
    if (activeRaf !== null) {
      window.cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }
  }

  function startTimerBar(durationMs, phaseClass, onExpire) {
    if (activeRaf !== null) {
      window.cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }

    const token = state.roundToken;
    const start = performance.now();
    el.timerFill.className = `timer-fill ${phaseClass}`;
    el.timerFill.style.transform = 'scaleX(1)';
    el.timerTrack.setAttribute('aria-valuenow', '100');

    const tick = (now) => {
      if (token !== state.roundToken) return;
      const elapsed = now - start;
      const remain = Math.max(0, 1 - elapsed / durationMs);
      el.timerFill.style.transform = `scaleX(${remain.toFixed(4)})`;
      el.timerTrack.setAttribute('aria-valuenow', String(Math.round(remain * 100)));

      if (phaseClass === 'phase-guess' && remain < 0.3) {
        el.timerFill.className = 'timer-fill phase-danger';
      }

      if (elapsed < durationMs) {
        activeRaf = window.requestAnimationFrame(tick);
      } else {
        activeRaf = null;
        if (onExpire) onExpire();
      }
    };

    activeRaf = window.requestAnimationFrame(tick);
  }

  function freezeTimerBar() {
    if (activeRaf !== null) {
      window.cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }
  }

  /* ------------------------------------------------------------------------
     Theme & Mute Persistence
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    el.html.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#111322' : '#f6f1e7');
    safeSet('color_thief_theme', theme);
  }

  function toggleTheme() {
    sfx.click();
    const next = el.html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  }

  function applyMute(muted) {
    sfx.muted = muted;
    el.html.setAttribute('data-muted', muted ? 'true' : 'false');
    document.querySelectorAll('[data-action="toggle-mute"]').forEach((btn) => {
      btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    });
    safeSet('color_thief_muted', muted ? 'true' : 'false');
  }

  function toggleMute() {
    applyMute(!sfx.muted);
    if (!sfx.muted) sfx.click();
  }

  function getBestScore(diffId) {
    const val = parseInt(safeGet(`color_thief_best_${diffId}`, '0'), 10);
    return Number.isFinite(val) ? val : 0;
  }

  function setBestScore(diffId, score) {
    safeSet(`color_thief_best_${diffId}`, score);
  }

  /* ------------------------------------------------------------------------
     Screen & Mascot Helpers
     ------------------------------------------------------------------------ */
  function showScreen(name) {
    state.screen = name;
    Object.entries(el.screens).forEach(([key, node]) => {
      const active = key === name;
      node.hidden = !active;
      node.classList.toggle('screen--active', active);
    });
  }

  function setGameMascot(mood, animClass = '') {
    el.gameMascot.innerHTML = getMascotSVG(mood);
    el.gameMascot.className = `mini-mascot ${animClass}`.trim();
  }

  function setDifficulty(diffId) {
    if (!DIFFICULTIES[diffId]) return;
    state.difficulty = diffId;
    el.diffBtns.forEach((btn) => {
      const selected = btn.dataset.difficulty === diffId;
      btn.classList.toggle('diff-btn--selected', selected);
      btn.setAttribute('aria-checked', selected ? 'true' : 'false');
    });
    const cfg = DIFFICULTIES[diffId];
    el.startBestDiff.textContent = cfg.label;
    el.startBestScore.textContent = String(getBestScore(diffId));
  }

  function updateHUD(lostLifeIndex = -1) {
    el.hudScore.textContent = String(state.score);
    el.hudStreak.textContent = String(state.streak);
    el.streakPill.classList.toggle('is-hot', state.streak >= 2);
    el.hudLives.setAttribute('aria-label', `${state.lives} ${state.lives === 1 ? 'life' : 'lives'} remaining`);

    const hearts = el.hudLives.querySelectorAll('.heart');
    hearts.forEach((h, i) => {
      const full = i < state.lives;
      h.classList.toggle('heart--full', full);
      h.classList.toggle('heart--lost', !full);
      h.classList.remove('heart--pop');
      if (i === lostLifeIndex) {
        void h.offsetWidth;
        h.classList.add('heart--pop');
      }
    });
  }

  function showToast(text, kind) {
    el.feedbackToast.textContent = text;
    el.feedbackToast.className = `feedback-toast feedback-toast--${kind}`;
    el.feedbackToast.hidden = false;
  }

  function hideToast() {
    el.feedbackToast.hidden = true;
  }

  /* ------------------------------------------------------------------------
     SVG Scene Color Manipulation
     ------------------------------------------------------------------------ */
  function getTaggedShapes(colorName) {
    const svg = el.svgViewport.querySelector('svg');
    if (!svg) return [];
    return Array.from(svg.querySelectorAll(`[data-color="${colorName}"]`));
  }

  function applyColorValue(colorName, hexValue, transitionMs = 0) {
    const shapes = getTaggedShapes(colorName);
    const transitionStr = transitionMs > 0
      ? `fill ${transitionMs}ms linear, stroke ${transitionMs}ms linear`
      : 'none';

    shapes.forEach((node) => {
      const prop = node.getAttribute('data-color-prop') || 'fill';
      node.style.transition = transitionStr;
      if (prop === 'stroke' || prop === 'both') {
        node.style.stroke = hexValue;
      }
      if (prop === 'fill' || prop === 'both') {
        node.style.fill = hexValue;
      }
    });
  }

  function flashColorReveal(colorObj, restoreGray = true) {
    const shapes = getTaggedShapes(colorObj.name);
    const gray = neutralGrayForHex(colorObj.hex);

    // Toggle vividly between true color and gray so player instantly sees it
    const pulses = [
      { delay: 0, hex: colorObj.hex, flash: true },
      { delay: 280, hex: gray, flash: false },
      { delay: 560, hex: colorObj.hex, flash: true },
      { delay: 840, hex: restoreGray ? gray : colorObj.hex, flash: false }
    ];

    pulses.forEach((step) => {
      later(() => {
        applyColorValue(colorObj.name, step.hex, 0);
        shapes.forEach((n) => n.classList.toggle('reveal-flash', step.flash));
      }, step.delay);
    });
  }

  /* ------------------------------------------------------------------------
     Scene Queue & Rendering
     ------------------------------------------------------------------------ */
  function nextScene() {
    if (state.sceneQueue.length === 0) {
      state.sceneQueue = shuffle(SCENES);
      // Avoid immediate repeat across queue reshuffle
      if (state.currentScene && state.sceneQueue[0].id === state.currentScene.id && state.sceneQueue.length > 1) {
        const swap = state.sceneQueue.shift();
        state.sceneQueue.push(swap);
      }
    }
    return state.sceneQueue.shift();
  }

  function renderChoicesPlaceholder(text) {
    el.choicesGrid.setAttribute('data-count', '4');
    el.choicesGrid.innerHTML = `<div class="choices-placeholder">${text}</div>`;
  }

  function renderChoiceButtons(choices) {
    const count = choices.length;
    el.choicesGrid.setAttribute('data-count', String(count));
    if (el.kbdHint) {
      el.kbdHint.textContent = `Keys 1–${count}`;
    }

    el.choicesGrid.innerHTML = choices
      .map(
        (color, idx) => `
        <button type="button" class="choice-btn" data-color="${color.name}" data-index="${idx}">
          <span class="choice-swatch" style="background:${color.hex}" aria-hidden="true"></span>
          <span class="choice-name">${color.name}</span>
          <span class="choice-key" aria-hidden="true">${idx + 1}</span>
        </button>`
      )
      .join('');
  }

  function loadScene(showBanner = false) {
    const scene = nextScene();
    state.currentScene = scene;
    state.theftIndex = 0;
    state.stolenColors = new Set();
    state.targetColor = null;

    hideToast();
    el.heistCurtain.classList.remove('is-closed');
    el.galleryFrame.classList.remove('is-correct', 'is-wrong');
    el.svgViewport.innerHTML = scene.svg;
    el.sceneName.textContent = scene.name;
    el.theftCounter.textContent = `1/${THEFTS_PER_SCENE}`;

    // Explicitly initialize each color's inline fill/stroke so CSS transitions always start cleanly
    scene.colors.forEach((c) => applyColorValue(c.name, c.hex, 0));

    if (showBanner) {
      state.phase = 'transition';
      el.bannerTitle.textContent = scene.name;
      el.sceneBanner.hidden = false;
      el.phaseText.textContent = 'New painting arriving…';
      renderChoicesPlaceholder('Fresh canvas ahead!');
      later(() => {
        el.sceneBanner.hidden = true;
        beginMemorizePhase();
      }, 1150);
    } else {
      beginMemorizePhase();
    }
  }

  /* ------------------------------------------------------------------------
     Gameplay Phases
     ------------------------------------------------------------------------ */
  function startGame() {
    clearAllTimers();
    sfx.init();
    sfx.start();

    state.score = 0;
    state.lives = MAX_LIVES;
    state.streak = 0;
    state.maxStreak = 0;
    state.caughtCount = 0;
    state.scenesCleared = 0;
    state.sceneQueue = [];
    state.currentScene = null;
    state.phase = 'idle';

    hideToast();
    el.sceneBanner.hidden = true;
    el.heistCurtain.classList.remove('is-closed');
    updateHUD();
    showScreen('game');
    loadScene(false);
  }

  function beginMemorizePhase() {
    const cfg = DIFFICULTIES[state.difficulty];
    state.phase = 'memorize';
    hideToast();
    el.heistCurtain.classList.remove('is-closed');
    el.theftCounter.textContent = `${state.theftIndex + 1}/${THEFTS_PER_SCENE}`;
    el.phaseText.textContent = `Memorize the colors!`;
    el.choicesPrompt.textContent = 'Get ready…';
    setGameMascot('peeking');
    renderChoicesPlaceholder(`Study "${state.currentScene.name}" — the thief strikes soon!`);

    startTimerBar(cfg.memorizeMs, 'phase-memorize', () => {
      beginStealPhase();
    });
  }

  function beginStealPhase() {
    const cfg = DIFFICULTIES[state.difficulty];
    const remaining = state.currentScene.colors.filter((c) => !state.stolenColors.has(c.name));
    if (remaining.length === 0) {
      advanceAfterRound();
      return;
    }

    // Pick a random color to steal (never announce which one!)
    const target = remaining[Math.floor(Math.random() * remaining.length)];
    state.targetColor = target;
    state.phase = 'steal';

    hideToast();
    sfx.steal();
    el.theftCounter.textContent = `${state.theftIndex + 1}/${THEFTS_PER_SCENE}`;
    setGameMascot('sneaky', 'is-sneaking');

    const grayHex = neutralGrayForHex(target.hex);

    if (cfg.useCurtain) {
      el.phaseText.textContent = 'Shh… color vanishing!';
      el.choicesPrompt.textContent = 'Thief at work…';
      renderChoicesPlaceholder('Wait for the curtain to rise!');
      el.heistCurtain.classList.add('is-closed');

      // Wait for curtain to close, then drain target color behind the scenes
      later(() => {
        applyColorValue(target.name, grayHex, Math.max(400, cfg.fadeMs - 900));
      }, 420);

      startTimerBar(cfg.fadeMs, 'phase-steal', () => {
        el.heistCurtain.classList.remove('is-closed');
        // Small beat for curtain to lift so timer feels fair
        later(() => {
          beginGuessPhase();
        }, 320);
      });
    } else {
      el.phaseText.textContent = 'Watch closely! A color is fading…';
      el.choicesPrompt.textContent = 'Spot the fading color…';
      renderChoicesPlaceholder('Keep your eyes on the painting!');

      // Force a frame so transition from original hex -> gray runs smoothly
      applyColorValue(target.name, target.hex, 0);
      const token = state.roundToken;
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (token !== state.roundToken) return;
          applyColorValue(target.name, grayHex, cfg.fadeMs);
        });
      });

      startTimerBar(cfg.fadeMs, 'phase-steal', () => {
        beginGuessPhase();
      });
    }
  }

  function beginGuessPhase() {
    const cfg = DIFFICULTIES[state.difficulty];
    state.phase = 'guess';
    state.guessStartTime = performance.now();

    // Build choices ONLY from un-stolen colors (never offer earlier stolen colors)
    const remaining = state.currentScene.colors.filter((c) => !state.stolenColors.has(c.name));
    const distractors = shuffle(remaining.filter((c) => c.name !== state.targetColor.name));
    const maxChoices = Math.min(cfg.choiceCount, remaining.length);
    const chosen = shuffle([state.targetColor, ...distractors.slice(0, maxChoices - 1)]);
    state.currentChoices = chosen;

    el.phaseText.textContent = 'Which color was stolen?';
    el.choicesPrompt.textContent = 'Tap the stolen color';
    setGameMascot('sneaky');
    renderChoiceButtons(chosen);

    startTimerBar(cfg.answerMs, 'phase-guess', () => {
      handleTimeout();
    });
  }

  function lockChoices(pickedName, correctName) {
    const buttons = Array.from(el.choicesGrid.querySelectorAll('.choice-btn'));
    buttons.forEach((btn) => {
      btn.disabled = true;
      const name = btn.dataset.color;
      if (name === correctName) {
        btn.classList.add('is-correct');
      } else if (name === pickedName) {
        btn.classList.add('is-wrong');
      } else {
        btn.classList.add('is-dim');
      }
    });
  }

  function handleAnswer(colorName) {
    if (state.phase !== 'guess' || !state.targetColor) return;
    state.phase = 'reveal';
    freezeTimerBar();

    const cfg = DIFFICULTIES[state.difficulty];
    const elapsed = performance.now() - state.guessStartTime;
    const remainRatio = Math.max(0, Math.min(1, 1 - elapsed / cfg.answerMs));
    const target = state.targetColor;
    const isCorrect = colorName === target.name;

    lockChoices(colorName, target.name);
    state.stolenColors.add(target.name);
    state.theftIndex += 1;

    if (isCorrect) {
      state.streak += 1;
      state.maxStreak = Math.max(state.maxStreak, state.streak);
      state.caughtCount += 1;

      const speedPts = Math.round(cfg.speedBonus * remainRatio);
      const streakPts = (state.streak - 1) * 35;
      const gained = cfg.basePoints + speedPts + streakPts;
      state.score += gained;

      sfx.correct(state.streak);
      updateHUD();
      setGameMascot('happy', 'is-happy');
      el.galleryFrame.classList.remove('is-correct', 'is-wrong');
      void el.galleryFrame.offsetWidth;
      el.galleryFrame.classList.add('is-correct');

      const streakNote = state.streak >= 2 ? ` · ${state.streak}x streak!` : '';
      showToast(`Caught ${target.name}! +${gained}${streakNote}`, 'ok');
      el.phaseText.textContent = `Nice eye! ${target.name} was stolen.`;
      flashColorReveal(target, true);

      later(() => advanceAfterRound(), 1350);
    } else {
      handleMiss(target, `Oops! It was ${target.name}`);
    }
  }

  function handleTimeout() {
    if (state.phase !== 'guess' || !state.targetColor) return;
    state.phase = 'reveal';
    const target = state.targetColor;

    lockChoices(null, target.name);
    state.stolenColors.add(target.name);
    state.theftIndex += 1;

    sfx.timeout();
    handleMiss(target, `Time's up! It was ${target.name}`, true);
  }

  function handleMiss(target, message, alreadyPlayedSound = false) {
    state.streak = 0;
    const lostIndex = state.lives - 1;
    state.lives = Math.max(0, state.lives - 1);

    if (!alreadyPlayedSound) sfx.wrong();
    updateHUD(lostIndex);
    setGameMascot('caught', 'is-caught');
    el.galleryFrame.classList.remove('is-correct', 'is-wrong');
    void el.galleryFrame.offsetWidth;
    el.galleryFrame.classList.add('is-wrong');

    showToast(message, 'bad');
    el.phaseText.textContent = `${target.name} escaped! Watch where it was…`;
    flashColorReveal(target, true);

    later(() => {
      if (state.lives <= 0) {
        triggerGameOver();
      } else {
        advanceAfterRound();
      }
    }, 1550);
  }

  function advanceAfterRound() {
    if (state.lives <= 0) {
      triggerGameOver();
      return;
    }

    if (state.theftIndex >= THEFTS_PER_SCENE) {
      state.scenesCleared += 1;
      sfx.sceneClear();
      loadScene(true);
    } else {
      // Stolen colors remain gray! Continue straight to the next theft.
      beginStealPhase();
    }
  }

  function triggerGameOver() {
    clearAllTimers();
    state.phase = 'idle';
    sfx.gameOver();

    const cfg = DIFFICULTIES[state.difficulty];
    const prevBest = getBestScore(state.difficulty);
    const isNewBest = state.score > prevBest;
    if (isNewBest) {
      setBestScore(state.difficulty, state.score);
    }

    const best = Math.max(prevBest, state.score);
    el.goScore.textContent = String(state.score);
    el.goBest.textContent = String(best);
    el.goDiffLabel.textContent = cfg.label;
    el.goNewBest.hidden = !isNewBest;
    el.goCaught.textContent = String(state.caughtCount);
    el.goScenes.textContent = String(state.scenesCleared);
    el.goStreak.textContent = String(state.maxStreak);

    if (isNewBest && state.score > 0) {
      el.gameoverMascot.innerHTML = getMascotSVG('caught');
      el.gameoverTitle.textContent = 'Record-Breaking Sleuth!';
      el.gameoverSub.textContent = 'New high score logged at the gallery!';
    } else if (state.caughtCount >= 5) {
      el.gameoverMascot.innerHTML = getMascotSVG('happy');
      el.gameoverTitle.textContent = 'Great Detective Work!';
      el.gameoverSub.textContent = 'The thief barely slipped away—try again!';
    } else {
      el.gameoverMascot.innerHTML = getMascotSVG('sneaky');
      el.gameoverTitle.textContent = 'The Thief Escaped!';
      el.gameoverSub.textContent = 'Keep your eyes peeled for the next heist.';
    }

    // Also keep start screen best label synced
    el.startBestDiff.textContent = cfg.label;
    el.startBestScore.textContent = String(best);

    showScreen('gameover');
  }

  function goHome() {
    clearAllTimers();
    sfx.click();
    state.phase = 'idle';
    el.heistCurtain.classList.remove('is-closed');
    hideToast();
    el.sceneBanner.hidden = true;
    setDifficulty(state.difficulty);
    showScreen('start');
  }

  /* ------------------------------------------------------------------------
     Event Listeners
     ------------------------------------------------------------------------ */
  function bindEvents() {
    el.diffBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx.click();
        setDifficulty(btn.dataset.difficulty);
      });
    });

    el.btnPlay.addEventListener('click', startGame);
    el.btnPlayAgain.addEventListener('click', startGame);
    el.btnChangeDiff.addEventListener('click', goHome);

    document.querySelectorAll('[data-action="toggle-mute"]').forEach((btn) => {
      btn.addEventListener('click', toggleMute);
    });
    document.querySelectorAll('[data-action="toggle-theme"]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });
    document.querySelectorAll('[data-action="go-home"]').forEach((btn) => {
      btn.addEventListener('click', goHome);
    });

    el.choicesGrid.addEventListener('click', (event) => {
      const btn = event.target.closest('.choice-btn');
      if (!btn || btn.disabled) return;
      handleAnswer(btn.dataset.color);
    });

    // Keyboard support: number keys 1-6 for choices, M for mute, Enter/Space to start/restart
    window.addEventListener('keydown', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();

      if (key === 'm') {
        toggleMute();
        return;
      }

      if (state.screen === 'game' && state.phase === 'guess') {
        const num = parseInt(key, 10);
        if (num >= 1 && num <= state.currentChoices.length) {
          event.preventDefault();
          handleAnswer(state.currentChoices[num - 1].name);
        }
        return;
      }

      if ((key === 'enter' || key === ' ') && state.screen === 'gameover') {
        event.preventDefault();
        startGame();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    // Theme: saved preference, else system preference
    const savedTheme = safeGet('color_thief_theme', null);
    if (savedTheme === 'dark' || savedTheme === 'light') {
      applyTheme(savedTheme);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      applyTheme('dark');
    } else {
      applyTheme('light');
    }

    // Mute preference
    applyMute(safeGet('color_thief_muted', 'false') === 'true');

    // Mascots
    el.startMascot.innerHTML = getMascotSVG('sneaky');
    el.gameMascot.innerHTML = getMascotSVG('peeking');
    el.curtainMascot.innerHTML = getMascotSVG('sneaky');
    el.gameoverMascot.innerHTML = getMascotSVG('sneaky');

    setDifficulty('medium');
    bindEvents();
    showScreen('start');
  }

  init();
})();
