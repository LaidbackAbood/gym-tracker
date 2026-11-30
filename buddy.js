/* Buddy system: characters (drawn as SVG), room, shop, achievements and weekly quests. */
window.BUDDY = (function () {
  'use strict';

  // ---------------------------------------------------------------- colour helpers
  const hex2rgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const rgb2hex = (r) => '#' + r.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const shade = (h, t) => (t < 0 ? mix(h, '#000000', -t) : mix(h, '#ffffff', t));

  // ---------------------------------------------------------------- characters
  const CHARS = {
    bloop: { name: 'Bloop', kind: 'blob', trait: 'Bounces back fast', colors: ['#C6F432', '#5AB0FF', '#FF7A6B', '#8B7CFF', '#FFD23F'] },
    bolt: { name: 'Bolt', kind: 'robot', trait: 'Never skips a rep', colors: ['#5AB0FF', '#C6F432', '#FF7A6B', '#B8C2CC', '#FFD23F'] },
    bruno: { name: 'Bruno', kind: 'bear', trait: 'Built for heavy days', colors: ['#C98A5B', '#8A5A3B', '#E8E2D6', '#5B5B5B', '#E0A458'] },
    ember: { name: 'Ember', kind: 'dragon', trait: 'Fired up for PRs', colors: ['#8B7CFF', '#FF7A6B', '#3DCB8A', '#5AB0FF', '#FFD23F'] },
    mochi: { name: 'Mochi', kind: 'cat', trait: 'Lands every rep', colors: ['#F4A259', '#E8E2D6', '#5B5B5B', '#B8C2CC', '#FFB3C7'] },
    thorg: { name: 'Thorg', kind: 'barbarian', trait: 'Lifts like a legend', human: true, colors: ['#B8C2CC', '#E8E2D6', '#6B8F3A', '#C0392B', '#3A5A8B'] },
    nova: { name: 'Nova', kind: 'girl', trait: 'Sets the pace', human: true, colors: ['#FF5A9E', '#5AB0FF', '#C6F432', '#8B7CFF', '#FF8A3D'] },
  };
  const SKINS = ['#F6D2B5', '#E8B48A', '#C68A5E', '#8D5A3B', '#5C3A26'];
  const STAGES = [
    { name: 'Rookie', at: 0 },
    { name: 'Regular', at: 10 },
    { name: 'Athlete', at: 30 },
    { name: 'Beast', at: 75 },
  ];
  const stageFor = (workouts) => { let s = 0; STAGES.forEach((st, i) => { if (workouts >= st.at) s = i; }); return s; };

  // ---------------------------------------------------------------- face + limbs
  function face(f, mood) {
    const { x, y, dx } = f; const s = f.s || 1; const e = f.eye || '#0E0F12'; const m = f.mouth || e;
    const my = f.mouthY != null ? f.mouthY : y + 22 * s;
    const L = x - dx, R = x + dx;
    let out = '';
    if (mood === 'energetic') {
      out += `<g class="bd-eyes">${[L, R].map((cx) => `${f.whites ? `<ellipse cx="${cx}" cy="${y}" rx="${10 * s}" ry="${11.5 * s}" fill="#fff"/>` : ''}<ellipse cx="${cx}" cy="${y}" rx="${7 * s}" ry="${9.5 * s}" fill="${e}"/><circle cx="${cx + 2.5 * s}" cy="${y - 4 * s}" r="${2.6 * s}" fill="#fff"/>`).join('')}</g>`;
      out += `<path d="M${x - 15 * s} ${my} Q${x} ${my + 17 * s} ${x + 15 * s} ${my} Z" fill="${m}"/>`;
      if (!f.noTongue) out += `<path d="M${x - 7 * s} ${my + 6 * s} Q${x} ${my + 11 * s} ${x + 7 * s} ${my + 6 * s} Q${x} ${my + 3 * s} ${x - 7 * s} ${my + 6 * s} Z" fill="#FF8FA3"/>`;
    } else if (mood === 'content') {
      out += [L, R].map((cx) => `<path d="M${cx - 7 * s} ${y + 2 * s} Q${cx} ${y - 7 * s} ${cx + 7 * s} ${y + 2 * s}" stroke="${e}" stroke-width="${4.5 * s}" fill="none" stroke-linecap="round"/>`).join('');
      out += `<path d="M${x - 10 * s} ${my} Q${x} ${my + 9 * s} ${x + 10 * s} ${my}" stroke="${m}" stroke-width="${4.5 * s}" fill="none" stroke-linecap="round"/>`;
    } else if (mood === 'lazy') {
      out += [L, R].map((cx) => `<path d="M${cx - 8 * s} ${y} Q${cx} ${y + 6 * s} ${cx + 8 * s} ${y}" stroke="${e}" stroke-width="${4.5 * s}" fill="none" stroke-linecap="round"/><path d="M${cx - 10 * s} ${y - 3 * s} H${cx + 10 * s}" stroke="${e}" stroke-opacity=".35" stroke-width="${5 * s}" stroke-linecap="round"/>`).join('');
      out += `<path d="M${x - 10 * s} ${my + 2 * s} Q${x} ${my - 3 * s} ${x + 10 * s} ${my + 3 * s}" stroke="${m}" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>`;
    } else { // couch
      out += [L, R].map((cx) => `<path d="M${cx - 9 * s} ${y + 2 * s} H${cx + 9 * s}" stroke="${e}" stroke-width="${4.5 * s}" stroke-linecap="round"/>`).join('');
      out += `<path d="M${x - 11 * s} ${my + 6 * s} Q${x} ${my - 4 * s} ${x + 11 * s} ${my + 6 * s}" stroke="${m}" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>`;
      out += `<path d="M${R + 18 * s} ${y - 14 * s} q${4 * s} ${8 * s} 0 ${12 * s} q${-4 * s} ${-4 * s} 0 ${-12 * s}z" fill="#5AB0FF"/>`;
    }
    if (f.lash && (mood === 'energetic' || mood === 'content')) {
      out += `<path d="M${L - 8 * s} ${y - 7 * s} l${-5 * s} ${-4 * s} M${R + 8 * s} ${y - 7 * s} l${5 * s} ${-4 * s}" stroke="${e}" stroke-width="${2.5 * s}" stroke-linecap="round"/>`;
    }
    if (!f.noCheeks && mood !== 'couch') {
      out += `<ellipse cx="${L - 15 * s}" cy="${y + 18 * s}" rx="${9 * s}" ry="${5 * s}" fill="#FF8FA3" opacity="${mood === 'lazy' ? 0.35 : 0.7}"/><ellipse cx="${R + 15 * s}" cy="${y + 18 * s}" rx="${9 * s}" ry="${5 * s}" fill="#FF8FA3" opacity="${mood === 'lazy' ? 0.35 : 0.7}"/>`;
    }
    return out;
  }

  function arms(a, pose, stage, wrist) {
    const k = a.k || 1;
    const w = [14, 17, 20, 26][stage] * k;
    const bi = [0, 0, 13, 18][stage] * k;
    let svg = ''; const ends = [];
    [[a.lx, a.ly, -1], [a.rx, a.ry, 1]].forEach(([sx, sy, g]) => {
      let ex, ey, cx, cy;
      if (pose === 'flex') { cx = sx + g * 32 * k; cy = sy - 6 * k; ex = sx + g * 26 * k; ey = sy - 44 * k; }
      else if (pose === 'droop') { cx = sx + g * 14 * k; cy = sy + 14 * k; ex = sx + g * 12 * k; ey = sy + 34 * k; }
      else { cx = sx + g * 24 * k; cy = sy + 6 * k; ex = sx + g * 18 * k; ey = sy + 30 * k; }
      svg += `<path d="M${sx} ${sy} Q${cx} ${cy} ${ex} ${ey}" stroke="${a.color}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
      if (pose === 'flex' && bi) svg += `<circle cx="${sx + g * 29 * k}" cy="${sy - 20 * k}" r="${bi}" fill="${a.bicep || a.color}"/>`;
      svg += `<circle cx="${ex}" cy="${ey}" r="${w * 0.62}" fill="${a.fist || a.color}"/>`;
      if (wrist) svg += `<rect x="${ex - w * 0.7}" y="${ey + (pose === 'flex' ? 4 : -10) * k}" width="${w * 1.4}" height="${6 * k}" rx="${3 * k}" fill="#FF5A6E" transform="rotate(${g * (pose === 'flex' ? 10 : -20)} ${ex} ${ey})"/>`;
      ends.push([ex, ey]);
    });
    return { svg, ends };
  }

  // ---------------------------------------------------------------- bodies
  // Each returns anchors for face, arms and accessories in a 220x220 box (ground at y=200).
  function body(kind, c, stage, skin) {
    const D = shade(c, -0.18), Lt = shade(c, 0.35), DD = shade(c, -0.32);
    switch (kind) {
      case 'robot': return {
        base: `<line x1="110" y1="22" x2="110" y2="46" stroke="#9AA3AF" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="20" r="8" fill="#FFD23F"/>
          <circle cx="46" cy="92" r="10" fill="${D}"/><circle cx="174" cy="92" r="10" fill="${D}"/>
          <rect x="66" y="128" width="88" height="62" rx="20" fill="${D}"/><circle cx="110" cy="158" r="8" fill="#FFD23F"/>
          <rect x="48" y="44" width="124" height="94" rx="30" fill="${c}"/><ellipse cx="80" cy="60" rx="20" ry="8" fill="${Lt}" opacity=".6"/>
          <rect x="62" y="68" width="96" height="52" rx="18" fill="#0E0F12"/>`,
        face: { x: 110, y: 90, dx: 22, s: 0.9, eye: '#C6F432', mouthY: 104, noTongue: true, noCheeks: true },
        arms: { lx: 70, ly: 146, rx: 150, ry: 146, color: D, fist: c },
        hatY: 44, hatHW: 56, bandY: 58, bandHW: 60, beltY: 178, beltHW: 44, eyeY: 90, eyeDX: 22, faceS: 0.9,
      };
      case 'bear': return {
        base: `<circle cx="58" cy="54" r="22" fill="${D}"/><circle cx="58" cy="54" r="11" fill="${Lt}"/><circle cx="162" cy="54" r="22" fill="${D}"/><circle cx="162" cy="54" r="11" fill="${Lt}"/>
          <ellipse cx="110" cy="172" rx="56" ry="30" fill="${D}"/>
          <circle cx="110" cy="106" r="66" fill="${c}"/><ellipse cx="84" cy="70" rx="20" ry="10" fill="${Lt}" opacity=".45"/>
          <ellipse cx="110" cy="130" rx="28" ry="21" fill="${Lt}"/><ellipse cx="110" cy="120" rx="9" ry="6.5" fill="#0E0F12"/>`,
        face: { x: 110, y: 98, dx: 25, s: 0.9, mouthY: 128 },
        arms: { lx: 66, ly: 164, rx: 154, ry: 164, color: D },
        hatY: 44, hatHW: 50, bandY: 66, bandHW: 60, beltY: 186, beltHW: 50, eyeY: 98, eyeDX: 25, faceS: 0.9,
      };
      case 'dragon': return {
        back: `<path d="M44 120 L6 84 L18 140 Z" fill="${DD}"/><path d="M176 120 L214 84 L202 140 Z" fill="${DD}"/><path d="M168 180 Q206 186 204 156" stroke="${D}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M200 150 l8 -6 2 10z" fill="#FFD23F"/>`,
        base: `<path d="M80 52 L86 18 L100 48 Z" fill="#FFD23F"/><path d="M140 52 L134 18 L120 48 Z" fill="#FFD23F"/>
          <path d="M110 40 C160 40 182 85 182 132 C182 176 150 196 110 196 C70 196 38 176 38 132 C38 85 60 40 110 40 Z" fill="${c}"/>
          <ellipse cx="86" cy="70" rx="22" ry="12" fill="${Lt}" opacity=".55"/><ellipse cx="110" cy="160" rx="40" ry="28" fill="${Lt}"/>
          <path d="M100 40 l6 -10 6 10 M112 42 l6 -9 5 11" fill="${D}"/>`,
        face: { x: 110, y: 108, dx: 24, s: 0.95, mouthY: 130 },
        arms: { lx: 48, ly: 132, rx: 172, ry: 132, color: D },
        hatY: 46, hatHW: 42, bandY: 78, bandHW: 56, beltY: 174, beltHW: 66, eyeY: 108, eyeDX: 24, faceS: 0.95,
      };
      case 'cat': return {
        back: `<path d="M164 178 Q214 170 196 116" stroke="${D}" stroke-width="14" fill="none" stroke-linecap="round"/>`,
        base: `<path d="M52 82 L58 26 L100 54 Z" fill="${c}"/><path d="M64 70 L66 40 L88 56 Z" fill="#FFB3C7"/>
          <path d="M168 82 L162 26 L120 54 Z" fill="${c}"/><path d="M156 70 L154 40 L132 56 Z" fill="#FFB3C7"/>
          <path d="M110 44 C160 44 182 88 182 134 C182 176 150 196 110 196 C70 196 38 176 38 134 C38 88 60 44 110 44 Z" fill="${c}"/>
          <ellipse cx="86" cy="74" rx="22" ry="11" fill="${Lt}" opacity=".5"/><ellipse cx="110" cy="164" rx="38" ry="26" fill="${Lt}"/>
          <path d="M104 120 h12 l-6 7z" fill="#FF8FA3"/>`,
        over: `<path d="M60 124 h-26 M60 132 l-24 6 M160 124 h26 M160 132 l24 6" stroke="${DD}" stroke-width="2.5" stroke-linecap="round"/>`,
        face: { x: 110, y: 106, dx: 25, s: 0.9, mouthY: 130, noTongue: true },
        arms: { lx: 50, ly: 136, rx: 170, ry: 136, color: D },
        hatY: 48, hatHW: 46, bandY: 76, bandHW: 58, beltY: 176, beltHW: 66, eyeY: 106, eyeDX: 25, faceS: 0.9,
      };
      case 'barbarian': {
        const tw = [44, 50, 56, 66][stage]; const sk = skin || SKINS[1]; const skD = shade(sk, -0.15); const hair = '#F07A2E'; const hairD = shade(hair, -0.25);
        return {
          back: `<circle cx="80" cy="70" r="22" fill="${hairD}"/><circle cx="140" cy="70" r="22" fill="${hairD}"/><circle cx="74" cy="98" r="18" fill="${hairD}"/><circle cx="146" cy="98" r="18" fill="${hairD}"/><circle cx="110" cy="50" r="26" fill="${hairD}"/>`,
          base: `<rect x="${110 - 20}" y="156" width="17" height="36" rx="7" fill="#5A3A22"/><rect x="${110 + 3}" y="156" width="17" height="36" rx="7" fill="#5A3A22"/>
            <rect x="86" y="186" width="24" height="10" rx="5" fill="#3A2616"/><rect x="110" y="186" width="24" height="10" rx="5" fill="#3A2616"/>
            <rect x="${110 - tw / 2}" y="112" width="${tw}" height="52" rx="16" fill="${sk}"/>
            <path d="M${110 - tw / 2 + 2} 118 Q${110 - tw / 2 + 10} 108 ${110 - 4} 112 L${110 + tw / 2 - 4} 152 L${110 + tw / 2 - 16} 160 Z" fill="${c}"/>
            <path d="M${110 - tw / 2 + 6} 126 l6 -4 M${110 - 2} 128 l6 -4 M${110 + 6} 140 l6 -4" stroke="${shade(c, -0.3)}" stroke-width="2.5" stroke-linecap="round"/>
            <rect x="${110 - tw / 2 - 2}" y="152" width="${tw + 4}" height="11" rx="4" fill="#6E4520"/><rect x="102" y="150" width="16" height="15" rx="3" fill="none" stroke="#C9A227" stroke-width="3"/>
            <circle cx="110" cy="80" r="38" fill="${sk}"/>
            <path d="M72 74 Q76 40 110 40 Q144 40 148 74 Q140 56 110 56 Q80 56 72 74 Z" fill="${hair}"/>
            <path d="M76 88 Q78 126 110 130 Q142 126 144 88 Q136 102 110 104 Q84 102 76 88 Z" fill="${hair}"/>
            <path d="M92 92 Q110 86 128 92 Q118 98 110 96 Q102 98 92 92 Z" fill="${hairD}"/>
            <path d="M90 66 l14 3 M130 66 l-14 3" stroke="${hairD}" stroke-width="5" stroke-linecap="round"/>`,
          face: { x: 110, y: 76, dx: 15, s: 0.72, mouthY: 104, mouth: '#4A1A0C', noTongue: true, noCheeks: true, whites: true },
          arms: { lx: 110 - tw / 2 + 4, ly: 122, rx: 110 + tw / 2 - 4, ry: 122, color: sk, bicep: skD, k: 0.85 },
          hatY: 42, hatHW: 38, bandY: 58, bandHW: 40, beltY: 158, beltHW: tw / 2 + 4, eyeY: 76, eyeDX: 15, faceS: 0.72, human: true,
        };
      }
      case 'girl': {
        const tw = [38, 42, 46, 52][stage]; const sk = skin || SKINS[1]; const skD = shade(sk, -0.15); const hair = '#3A2418'; const hairL = shade(hair, 0.15);
        return {
          back: `<path d="M136 52 Q176 44 172 96 Q166 120 150 128 Q160 96 140 70 Z" fill="${hair}"/><circle cx="138" cy="50" r="8" fill="${c}"/>`,
          base: `<rect x="92" y="150" width="16" height="40" rx="7" fill="#2A2F3A"/><rect x="112" y="150" width="16" height="40" rx="7" fill="#2A2F3A"/>
            <rect x="86" y="186" width="24" height="10" rx="5" fill="#F2F4F7"/><rect x="110" y="186" width="24" height="10" rx="5" fill="#F2F4F7"/>
            <rect x="${110 - tw / 2}" y="112" width="${tw}" height="44" rx="14" fill="${sk}"/>
            <rect x="${110 - tw / 2}" y="112" width="${tw}" height="24" rx="11" fill="${c}"/>
            <rect x="${110 - tw / 2 + 1}" y="146" width="${tw - 2}" height="12" rx="5" fill="#2A2F3A"/>
            <circle cx="110" cy="82" r="38" fill="${sk}"/>
            <path d="M72 84 Q68 42 110 40 Q152 42 148 84 Q142 62 124 58 Q112 70 92 66 Q78 70 72 84 Z" fill="${hair}"/>
            <path d="M92 50 Q104 46 114 50" stroke="${hairL}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
          face: { x: 110, y: 84, dx: 15, s: 0.72, mouthY: 100, lash: true, whites: true },
          arms: { lx: 110 - tw / 2 + 4, ly: 122, rx: 110 + tw / 2 - 4, ry: 122, color: sk, bicep: skD, k: 0.75 },
          hatY: 44, hatHW: 38, bandY: 58, bandHW: 40, beltY: 150, beltHW: tw / 2 + 3, eyeY: 84, eyeDX: 15, faceS: 0.72, human: true,
        };
      }
      default: return { // blob
        base: `<path d="M110 40 C160 40 182 85 182 132 C182 176 150 196 110 196 C70 196 38 176 38 132 C38 85 60 40 110 40 Z" fill="${c}"/><ellipse cx="86" cy="70" rx="22" ry="12" fill="${Lt}" opacity=".6"/>`,
        face: { x: 110, y: 114, dx: 22, s: 1 },
        arms: { lx: 50, ly: 130, rx: 170, ry: 130, color: D },
        hatY: 44, hatHW: 46, bandY: 82, bandHW: 56, beltY: 174, beltHW: 68, eyeY: 114, eyeDX: 22, faceS: 1,
      };
    }
  }

  // ---------------------------------------------------------------- accessories
  function headItem(id, b, mood) {
    const tilt = mood === 'lazy' || mood === 'couch' ? 8 : 0;
    const x = 110, y = b.hatY, w = b.hatHW;
    if (id === 'headband') return `<g transform="rotate(${tilt} 110 ${b.bandY})"><path d="M${x - b.bandHW} ${b.bandY + 6} Q${x} ${b.bandY - 16} ${x + b.bandHW} ${b.bandY + 6}" stroke="#FF5A6E" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M${x + b.bandHW - 2} ${b.bandY + 4} l16 -8 M${x + b.bandHW - 2} ${b.bandY + 8} l14 8" stroke="#FF5A6E" stroke-width="6" stroke-linecap="round"/></g>`;
    if (id === 'cap') return `<g transform="rotate(${tilt - 4} 110 ${y})"><path d="M${x - w} ${y + 16} Q${x - w} ${y - 22} ${x} ${y - 22} Q${x + w} ${y - 22} ${x + w} ${y + 16} Z" fill="#3D7BEA"/><path d="M${x + w - 6} ${y + 12} Q${x + w + 30} ${y + 10} ${x + w + 34} ${y + 20} L${x + w - 6} ${y + 20} Z" fill="#2C5FC0"/><circle cx="${x}" cy="${y - 20}" r="4" fill="#2C5FC0"/><path d="M${x - 14} ${y - 4} h28" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;
    if (id === 'crown') return `<g transform="rotate(${tilt} 110 ${y})"><path d="M${x - 30} ${y + 8} L${x - 34} ${y - 22} L${x - 16} ${y - 6} L${x} ${y - 28} L${x + 16} ${y - 6} L${x + 34} ${y - 22} L${x + 30} ${y + 8} Z" fill="#FFD23F" stroke="#C99A00" stroke-width="3" stroke-linejoin="round"/><circle cx="${x}" cy="${y - 4}" r="5" fill="#FF5A6E"/><circle cx="${x - 18}" cy="${y}" r="3.5" fill="#5AB0FF"/><circle cx="${x + 18}" cy="${y}" r="3.5" fill="#5AB0FF"/></g>`;
    if (id === 'beanie') return `<g transform="rotate(${tilt} 110 ${y})"><path d="M${x - w} ${y + 18} Q${x - w} ${y - 24} ${x} ${y - 24} Q${x + w} ${y - 24} ${x + w} ${y + 18} Z" fill="#8B7CFF"/><rect x="${x - w - 2}" y="${y + 8}" width="${w * 2 + 4}" height="14" rx="7" fill="#6B5BE0"/><circle cx="${x}" cy="${y - 26}" r="9" fill="#F2F4F7"/></g>`;
    return '';
  }
  function faceItem(id, b) {
    if (id !== 'shades') return '';
    const s = b.faceS, y = b.eyeY, dx = b.eyeDX;
    return `<g><rect x="${110 - dx - 13 * s}" y="${y - 9 * s}" width="${26 * s}" height="${17 * s}" rx="${6 * s}" fill="#14161B"/><rect x="${110 + dx - 13 * s}" y="${y - 9 * s}" width="${26 * s}" height="${17 * s}" rx="${6 * s}" fill="#14161B"/><path d="M${110 - dx + 13 * s} ${y - 3 * s} H${110 + dx - 13 * s}" stroke="#14161B" stroke-width="${4 * s}"/><path d="M${110 - dx - 7 * s} ${y - 4 * s} l${6 * s} ${-2 * s}" stroke="#fff" stroke-opacity=".5" stroke-width="${2.5 * s}" stroke-linecap="round"/></g>`;
  }
  function backItem(id) {
    if (id !== 'cape') return '';
    return `<path d="M74 110 Q110 96 146 110 L176 198 Q110 210 44 198 Z" fill="#D63A4E"/><path d="M74 110 Q110 96 146 110 L150 124 Q110 112 70 124 Z" fill="#A82838"/>`;
  }
  function beltItem(b) {
    return `<rect x="${110 - b.beltHW}" y="${b.beltY - 7}" width="${b.beltHW * 2}" height="14" rx="5" fill="#7A4A22"/><rect x="100" y="${b.beltY - 10}" width="20" height="20" rx="4" fill="none" stroke="#FFD23F" stroke-width="4"/>`;
  }

  // ---------------------------------------------------------------- render
  // o: { char, color, skin, stage, mood, outfit:{head,face,back,wrist}, belt, size, label }
  function render(o) {
    const def = CHARS[o.char] || CHARS.bloop;
    const mood = o.mood || 'content';
    const stage = o.stage || 0;
    let c = o.color || def.colors[0];
    let skin = o.skin;
    if (mood === 'lazy') { c = mix(c, '#7A7F87', 0.28); if (skin) skin = mix(skin, '#7A7F87', 0.15); }
    if (mood === 'couch') { c = mix(c, '#7A7F87', 0.45); if (skin) skin = mix(skin, '#7A7F87', 0.25); }
    const b = body(def.kind, c, stage, skin);
    const outfit = o.outfit || {};
    const pose = mood === 'lazy' || mood === 'couch' ? 'droop' : (stage >= 2 && mood === 'energetic') ? 'flex' : 'down';
    const ar = arms(b.arms, pose, stage, !!outfit.wrist);
    const scale = [0.74, 0.84, 0.93, 1][stage];
    const squash = mood === 'lazy' || mood === 'couch' ? `translate(110 200) scale(1.08 0.9) translate(-110 -200)` : '';
    const aura = stage === 3 && mood !== 'couch' && mood !== 'lazy'
      ? `<circle cx="110" cy="120" r="98" fill="${o.color || def.colors[0]}" opacity=".08"/><path d="M18 50 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z M200 36 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#FFD23F"/>` : '';
    const sparkle = mood === 'energetic' && stage < 3 ? `<path d="M22 60 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#FFD23F" class="bd-spark"/><path d="M198 50 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="#FFD23F" class="bd-spark"/>` : '';
    const zzz = mood === 'lazy' || mood === 'couch' ? `<g class="bd-zzz" font-family="Space Grotesk, sans-serif" font-weight="700" fill="#9AA3AF"><text x="150" y="40" font-size="16">z</text><text x="166" y="28" font-size="21">z</text><text x="184" y="14" font-size="26">Z</text></g>` : '';
    const size = o.size || 220;
    const armsFront = pose === 'flex' ? '' : ar.svg;
    const armsBack = pose === 'flex' ? ar.svg : '';
    return `<svg class="buddy mood-${mood}" width="${size}" height="${size}" viewBox="0 0 220 220" role="img" aria-label="${o.label || def.name}">
      ${aura}
      ${mood !== 'couch' && mood !== 'lazy' ? '<ellipse cx="110" cy="202" rx="60" ry="8" fill="#000" opacity=".38"/>' : ''}
      <g transform="translate(110 200) scale(${scale}) translate(-110 -200)">
        <g class="bd-breathe"><g transform="${squash}">
          ${backItem(outfit.back)}${b.back || ''}${armsBack}${b.base}${face(b.face, mood)}${b.over || ''}
          ${o.belt ? beltItem(b) : ''}${armsFront}${headItem(outfit.head, b, mood)}${faceItem(outfit.face, b)}
        </g></g>
      </g>
      ${sparkle}${zzz}
    </svg>`;
  }

  // ---------------------------------------------------------------- room
  function room(owned, mood, trophies) {
    const dim = mood === 'lazy' || mood === 'couch';
    const has = (id) => owned.includes(id);
    let s = `<svg class="room" viewBox="0 0 350 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="350" height="215" fill="${dim ? '#11141B' : '#171C26'}"/><rect y="215" width="350" height="85" fill="${dim ? '#171A22' : '#1F2430'}"/>
      <line x1="0" y1="215" x2="350" y2="215" stroke="#2C3342" stroke-width="2"/>
      <rect x="256" y="30" width="70" height="56" rx="8" fill="${dim ? '#1B2030' : '#22304A'}"/><path d="M291 30 V86 M256 58 H326" stroke="${dim ? '#11141B' : '#171C26'}" stroke-width="4"/>
      ${dim ? '<circle cx="306" cy="48" r="9" fill="#E8E2C8" opacity=".5"/><circle cx="310" cy="45" r="8" fill="#1B2030"/>' : '<circle cx="306" cy="50" r="9" fill="#FFD23F" opacity=".8"/>'}`;
    if (has('poster')) s += `<rect x="30" y="34" width="56" height="72" rx="5" fill="#262D3B"/><rect x="37" y="41" width="42" height="38" rx="3" fill="${dim ? '#4A5A1A' : '#C6F432'}"/><path d="M45 70 L55 56 L63 66 L69 60 L75 70 Z" fill="#171C26"/><rect x="37" y="86" width="28" height="5" rx="2.5" fill="#3A4252"/>`;
    if (has('shelf')) { s += `<rect x="100" y="70" width="80" height="6" rx="3" fill="#6E4A2A"/>`; for (let i = 0; i < Math.min(5, trophies); i++) s += `<path d="M${108 + i * 15} 52 h10 v6 a5 5 0 0 1 -10 0z M${111 + i * 15} 64 h4 v4 h3 v2 h-10 v-2 h3z" fill="#FFD23F"/>`; }
    if (has('bag')) s += `<line x1="40" y1="0" x2="40" y2="118" stroke="#5F6773" stroke-width="3"/><rect x="24" y="118" width="32" height="74" rx="14" fill="#B5363F"/><rect x="24" y="132" width="32" height="6" fill="#8E2A31"/>`;
    if (has('rack')) s += `<rect x="282" y="110" width="7" height="105" rx="3" fill="#3A4252"/><rect x="320" y="110" width="7" height="105" rx="3" fill="#3A4252"/><rect x="270" y="132" width="68" height="6" rx="3" fill="#9AA3AF"/><rect x="264" y="122" width="10" height="26" rx="3" fill="#FF8A3D"/><rect x="334" y="122" width="10" height="26" rx="3" fill="#FF8A3D"/>`;
    if (has('mat')) s += `<rect x="96" y="250" width="158" height="18" rx="6" fill="#5A4BD1" opacity=".75"/>`;
    if (has('plant')) s += `<path d="M300 226 q-12 -26 4 -40 q6 18 -4 40z M306 226 q4 -30 22 -36 q-4 22 -22 36z M302 226 q-20 -12 -24 -30 q16 4 24 30z" fill="#3DCB8A"/><path d="M290 226 h30 l-4 26 h-22z" fill="#C2703D"/>`;
    if (has('dumbbells')) s += `<g transform="translate(46 248)"><rect x="6" y="6" width="22" height="5" rx="2" fill="#9AA3AF"/><rect x="0" y="0" width="8" height="17" rx="3" fill="#3A3F48"/><rect x="26" y="0" width="8" height="17" rx="3" fill="#3A3F48"/></g>`;
    if (has('kettlebell')) s += `<g transform="translate(262 236)"><path d="M8 10 a10 10 0 0 1 20 0" stroke="#3A3F48" stroke-width="5" fill="none"/><circle cx="18" cy="24" r="14" fill="#3A3F48"/></g>`;
    if (dim) {
      s += `<rect x="40" y="150" width="270" height="70" rx="20" fill="#3A3F58"/><rect x="40" y="196" width="270" height="40" rx="14" fill="#4A5070"/><rect x="24" y="170" width="40" height="66" rx="16" fill="#555C80"/><rect x="286" y="170" width="40" height="66" rx="16" fill="#555C80"/>`;
      if (mood === 'couch') s += `<g transform="rotate(-18 262 214)"><rect x="248" y="196" width="28" height="36" rx="5" fill="#FF8A3D"/><rect x="248" y="196" width="28" height="7" rx="3" fill="#D96A20"/><circle cx="262" cy="216" r="6" fill="#FFD23F"/></g><circle cx="236" cy="246" r="3" fill="#FFD23F"/><circle cx="246" cy="252" r="2.5" fill="#FFD23F"/>`;
    }
    return s + '</svg>';
  }

  // ---------------------------------------------------------------- shop
  // type: food (consumable), gear (+strength, permanent), outfit (wearable), room (decor)
  const SHOP = [
    { id: 'banana', type: 'food', name: 'Banana', price: 10, energy: 15, mood: 0, icon: 'banana' },
    { id: 'shake', type: 'food', name: 'Protein shake', price: 20, energy: 30, mood: 5, icon: 'shake' },
    { id: 'chicken', type: 'food', name: 'Chicken & rice', price: 40, energy: 50, mood: 10, icon: 'bowl' },
    { id: 'pizza', type: 'food', name: 'Cheat-day pizza', price: 30, energy: 20, mood: 35, icon: 'pizza' },
    { id: 'salmon', type: 'food', name: 'Salmon bowl', price: 60, energy: 60, mood: 20, icon: 'bowl2', stage: 1 },
    { id: 'wraps', type: 'gear', name: 'Wrist wraps', price: 60, str: 3, icon: 'wraps', wear: 'wrist' },
    { id: 'gloves', type: 'gear', name: 'Lifting gloves', price: 90, str: 4, icon: 'gloves' },
    { id: 'dumbbells', type: 'gear', name: 'Dumbbells', price: 120, str: 5, icon: 'db', roomItem: true },
    { id: 'kettlebell', type: 'gear', name: 'Kettlebell', price: 150, str: 6, icon: 'kb', roomItem: true },
    { id: 'belt', type: 'gear', name: 'Lifting belt', price: 200, str: 8, icon: 'belt', stage: 1 },
    { id: 'headband', type: 'outfit', slot: 'head', name: 'Red headband', price: 50, icon: 'headband' },
    { id: 'cap', type: 'outfit', slot: 'head', name: 'Gym cap', price: 80, icon: 'cap' },
    { id: 'beanie', type: 'outfit', slot: 'head', name: 'Beanie', price: 80, icon: 'beanie' },
    { id: 'shades', type: 'outfit', slot: 'face', name: 'Sunglasses', price: 80, icon: 'shades' },
    { id: 'cape', type: 'outfit', slot: 'back', name: 'Hero cape', price: 250, icon: 'cape', stage: 2 },
    { id: 'crown', type: 'outfit', slot: 'head', name: 'Gold crown', price: 500, icon: 'crown', stage: 3 },
    { id: 'poster', type: 'room', name: 'Motivation poster', price: 40, icon: 'poster' },
    { id: 'plant', type: 'room', name: 'Plant', price: 60, icon: 'plant' },
    { id: 'mat', type: 'room', name: 'Training mat', price: 70, icon: 'mat' },
    { id: 'shelf', type: 'room', name: 'Trophy shelf', price: 150, icon: 'shelf', stage: 1 },
    { id: 'bag', type: 'room', name: 'Punching bag', price: 180, icon: 'bag', stage: 2 },
    { id: 'rack', type: 'room', name: 'Squat rack', price: 300, icon: 'rack', stage: 3 },
  ];
  const ICONS = {
    banana: '<path d="M10 34 Q24 40 38 22 Q40 16 36 12 Q34 26 14 30 Z" fill="#FFD23F"/><path d="M36 12 l2 -4" stroke="#7A5A20" stroke-width="3" stroke-linecap="round"/>',
    shake: '<path d="M30 4 L27 14" stroke="#FF5A6E" stroke-width="3" stroke-linecap="round"/><rect x="13" y="12" width="22" height="6" rx="2" fill="#5AB0FF"/><path d="M15 18 H33 L30 42 H18 Z" fill="#E8EDF5"/><path d="M16 26 H32 L30.5 38 H17.5 Z" fill="#C9A27A"/>',
    bowl: '<path d="M6 24 H42 Q40 40 24 40 Q8 40 6 24 Z" fill="#5AB0FF"/><ellipse cx="18" cy="22" rx="10" ry="6" fill="#F5F0E6"/><path d="M24 14 Q36 12 38 22 Q30 24 24 20 Z" fill="#D9883F"/><circle cx="30" cy="22" r="3" fill="#6BCB5B"/>',
    bowl2: '<path d="M6 24 H42 Q40 40 24 40 Q8 40 6 24 Z" fill="#8B7CFF"/><path d="M12 22 Q20 12 30 18 L26 24 Z" fill="#FF8A6B"/><circle cx="34" cy="20" r="4" fill="#6BCB5B"/><ellipse cx="22" cy="23" rx="8" ry="3" fill="#F5F0E6"/>',
    pizza: '<path d="M8 12 L40 12 L24 42 Z" fill="#FFC85A"/><path d="M8 12 L40 12 L38 8 L10 8 Z" fill="#D9883F"/><circle cx="20" cy="18" r="3" fill="#D63A4E"/><circle cx="28" cy="24" r="3" fill="#D63A4E"/><circle cx="24" cy="32" r="2.5" fill="#D63A4E"/>',
    wraps: '<rect x="8" y="16" width="32" height="16" rx="6" fill="#FF5A6E"/><path d="M14 16 v16 M22 16 v16 M30 16 v16" stroke="#C93A4E" stroke-width="2"/>',
    gloves: '<path d="M12 40 V18 a3 3 0 0 1 6 0 V14 a3 3 0 0 1 6 0 V16 a3 3 0 0 1 6 0 V20 a3 3 0 0 1 6 0 V32 Q36 40 28 40 Z" fill="#3A3F48"/><rect x="12" y="32" width="24" height="8" rx="3" fill="#5AB0FF"/>',
    db: '<rect x="14" y="22" width="20" height="4" rx="2" fill="#9AA3AF"/><rect x="8" y="14" width="7" height="20" rx="2.5" fill="#3A3F48"/><rect x="33" y="14" width="7" height="20" rx="2.5" fill="#3A3F48"/><rect x="3" y="18" width="5" height="12" rx="2" fill="#5F6773"/><rect x="40" y="18" width="5" height="12" rx="2" fill="#5F6773"/>',
    kb: '<path d="M16 16 a8 8 0 0 1 16 0" stroke="#5F6773" stroke-width="5" fill="none"/><circle cx="24" cy="30" r="13" fill="#3A3F48"/>',
    belt: '<rect x="4" y="17" width="40" height="14" rx="4" fill="#8B5A2B"/><rect x="18" y="14" width="12" height="20" rx="3" fill="none" stroke="#FFD23F" stroke-width="3"/>',
    headband: '<path d="M6 22 Q24 12 42 22 L42 28 Q24 18 6 28 Z" fill="#FF5A6E"/><path d="M40 24 L46 20 M40 27 L46 31" stroke="#FF5A6E" stroke-width="3" stroke-linecap="round"/>',
    cap: '<path d="M8 30 Q8 10 24 10 Q40 10 40 30 Z" fill="#3D7BEA"/><path d="M36 28 Q46 28 46 34 H36 Z" fill="#2C5FC0"/>',
    beanie: '<path d="M8 34 Q8 12 24 12 Q40 12 40 34 Z" fill="#8B7CFF"/><rect x="6" y="28" width="36" height="9" rx="4" fill="#6B5BE0"/><circle cx="24" cy="10" r="5" fill="#F2F4F7"/>',
    shades: '<rect x="4" y="18" width="17" height="12" rx="4" fill="#14161B"/><rect x="27" y="18" width="17" height="12" rx="4" fill="#14161B"/><path d="M21 22 H27" stroke="#14161B" stroke-width="3"/><path d="M8 21 l5 -1" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>',
    cape: '<path d="M14 8 Q24 4 34 8 L42 42 Q24 46 6 42 Z" fill="#D63A4E"/>',
    crown: '<path d="M8 36 L6 14 L16 24 L24 10 L32 24 L42 14 L40 36 Z" fill="#FFD23F" stroke="#C99A00" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="28" r="3" fill="#FF5A6E"/>',
    poster: '<rect x="10" y="6" width="28" height="36" rx="3" fill="#262D3B"/><rect x="14" y="10" width="20" height="18" rx="2" fill="#C6F432"/><path d="M17 25 l5 -7 4 5 3 -3 3 5z" fill="#171C26"/>',
    plant: '<path d="M22 28 q-8 -14 2 -22 q4 10 -2 22z M26 28 q2 -16 14 -20 q-2 12 -14 20z M24 28 q-12 -6 -16 -16 q10 2 16 16z" fill="#3DCB8A"/><path d="M14 28 h20 l-3 14 h-14z" fill="#C2703D"/>',
    mat: '<rect x="4" y="22" width="40" height="10" rx="4" fill="#5A4BD1"/><circle cx="8" cy="27" r="5" fill="#6B5BE0"/>',
    shelf: '<rect x="4" y="34" width="40" height="5" rx="2" fill="#6E4A2A"/><path d="M10 16 h10 v6 a5 5 0 0 1 -10 0z M13 28 h4 v6 h-4z M28 18 h10 v6 a5 5 0 0 1 -10 0z M31 30 h4 v4 h-4z" fill="#FFD23F"/>',
    bag: '<line x1="24" y1="2" x2="24" y2="8" stroke="#5F6773" stroke-width="3"/><rect x="14" y="8" width="20" height="36" rx="9" fill="#B5363F"/>',
    rack: '<rect x="8" y="6" width="4" height="38" rx="2" fill="#5F6773"/><rect x="36" y="6" width="4" height="38" rx="2" fill="#5F6773"/><rect x="4" y="16" width="40" height="3" rx="1.5" fill="#9AA3AF"/><rect x="2" y="12" width="5" height="11" rx="2" fill="#FF8A3D"/><rect x="41" y="12" width="5" height="11" rx="2" fill="#FF8A3D"/>',
  };
  const icon = (id, s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">${ICONS[id] || ''}</svg>`;

  // ---------------------------------------------------------------- achievements
  // s = game stats object built by the app
  const ACH = [
    { id: 'first_set', name: 'First rep', desc: 'Log your first set', t: (s) => s.sets >= 1 },
    { id: 'first_workout', name: 'Day one', desc: 'Finish your first workout', t: (s) => s.workouts >= 1 },
    { id: 'w10', name: 'Regular', desc: 'Complete 10 workouts', t: (s) => s.workouts >= 10 },
    { id: 'w25', name: 'Committed', desc: 'Complete 25 workouts', t: (s) => s.workouts >= 25 },
    { id: 'w50', name: 'Half century', desc: 'Complete 50 workouts', t: (s) => s.workouts >= 50 },
    { id: 'w100', name: 'Centurion', desc: 'Complete 100 workouts', t: (s) => s.workouts >= 100 },
    { id: 'pr1', name: 'Record breaker', desc: 'Set your first PR', t: (s) => s.prs >= 1 },
    { id: 'pr10', name: 'PR machine', desc: 'Set 10 PRs', t: (s) => s.prs >= 10 },
    { id: 'pr50', name: 'Unstoppable', desc: 'Set 50 PRs', t: (s) => s.prs >= 50 },
    { id: 'sets100', name: 'Century', desc: 'Log 100 sets', t: (s) => s.sets >= 100 },
    { id: 'sets1000', name: 'Thousand club', desc: 'Log 1,000 sets', t: (s) => s.sets >= 1000 },
    { id: 'streak5', name: 'On fire', desc: 'Reach a 5-workout streak', t: (s) => s.maxStreak >= 5 },
    { id: 'streak15', name: 'Locked in', desc: 'Reach a 15-workout streak', t: (s) => s.maxStreak >= 15 },
    { id: 'perfect_week', name: 'Perfect week', desc: '5 workouts in one week', t: (s) => s.bestWeek >= 5 },
    { id: 'rotation', name: 'Full rotation', desc: 'Train every day of your plan', t: (s) => s.allDays },
    { id: 'protein7', name: 'Protein pro', desc: 'Log protein 7 days in a row', t: (s) => s.proteinStreak >= 7 },
    { id: 'creatine30', name: 'Fully loaded', desc: 'Log creatine 30 days in a row', t: (s) => s.creatineStreak >= 30 },
    { id: 'weigh10', name: 'Scale regular', desc: 'Log 10 weigh-ins', t: (s) => s.weighIns >= 10 },
    { id: 'heavy', name: 'Heavy hauler', desc: 'Lift 100,000 kg in total', t: (s) => s.volume >= 100000 },
    { id: 'planb', name: 'Plan B', desc: 'Swap an exercise when a machine was busy', t: (s) => s.swaps >= 1 },
    { id: 'shopper', name: 'Treat yourself', desc: 'Buy something for your buddy', t: (s) => s.purchases >= 1 },
    { id: 'beast', name: 'Beast mode', desc: 'Grow your buddy to Beast', t: (s) => s.stage >= 3 },
  ];
  const ACH_COINS = 50, ACH_XP = 50;

  // ---------------------------------------------------------------- weekly quests
  // w = this week's stats built by the app
  const QUESTS = [
    { id: 'workouts5', name: 'Complete 5 workouts', goal: 5, p: (w) => w.workouts, coins: 120 },
    { id: 'workouts4', name: 'Complete 4 workouts', goal: 4, p: (w) => w.workouts, coins: 90 },
    { id: 'prs2', name: 'Hit 2 personal records', goal: 2, p: (w) => w.prs, coins: 100 },
    { id: 'protein6', name: 'Log protein 6 days', goal: 6, p: (w) => w.protein, coins: 60 },
    { id: 'creatine7', name: 'Log creatine every day', goal: 7, p: (w) => w.creatine, coins: 70 },
    { id: 'sets60', name: 'Log 60 sets', goal: 60, p: (w) => w.sets, coins: 80 },
    { id: 'weigh3', name: 'Weigh in 3 times', goal: 3, p: (w) => w.weighIns, coins: 50 },
    { id: 'full3', name: 'Finish every exercise in 3 workouts', goal: 3, p: (w) => w.fullWorkouts, coins: 90 },
    { id: 'legs1', name: 'Don’t skip leg day', goal: 1, p: (w) => w.legDays, coins: 60 },
  ];
  // pick 3 quests per week, deterministically from the week's date
  function weeklyQuests(weekKey) {
    let h = 0; for (const ch of weekKey) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const pool = QUESTS.slice(); const out = [];
    // never pair workouts5 and workouts4
    while (out.length < 3 && pool.length) {
      h = (h * 1103515245 + 12345) >>> 0;
      const q = pool.splice(h % pool.length, 1)[0];
      if ((q.id === 'workouts4' && out.some((x) => x.id === 'workouts5')) || (q.id === 'workouts5' && out.some((x) => x.id === 'workouts4'))) continue;
      out.push(q);
    }
    return out;
  }

  // ---------------------------------------------------------------- speech
  function line(ctx) {
    const pick = (arr) => arr[Math.floor((ctx.seed || Math.random() * 1000)) % arr.length];
    if (ctx.mood === 'couch') return pick([`It's been ${ctx.days} days… I've become one with this couch.`, 'Wake me up when it’s gym day. Please?', 'My muscles are filing a missing-person report.']);
    if (ctx.mood === 'lazy') return pick(['Is it gym day? I forgot what weights look like…', `${ctx.next} is waiting for us.`, 'Five more minutes… then the gym. Probably.']);
    if (ctx.prToday) return pick(['That PR today? Huge!', 'New record! I felt that one.', 'We are getting STRONG.']);
    if (ctx.trainedToday) return pick(['Great session today!', 'Feeling the pump. Thanks for training!', `Rest up. ${ctx.next} next.`]);
    if (ctx.mood === 'energetic') return pick([`${ctx.next} next — let’s go!`, 'Ready when you are!', 'I could lift a car today.']);
    if (ctx.first) return pick(['Hi! Let’s train together.', 'Every workout makes me stronger!']);
    return pick(['Rest day is growth day.', `${ctx.next} tomorrow?`, 'Hydrate! Then we lift.']);
  }

  return { CHARS, SKINS, STAGES, stageFor, render, room, SHOP, icon, ACH, ACH_COINS, ACH_XP, QUESTS, weeklyQuests, line, shade, mix };
})();
