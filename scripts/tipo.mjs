/**
 * Lo que comparten los scripts del perfil: colores, el texto dibujado con contornos y el panel.
 * Es el mismo lenguaje de adriancarrillo.dev: un fondo oscuro, una sola luz y una cifra o un nombre en grande.
 */
import { EM, LETRAS } from './letras.mjs';

// ---------- Colores (los mismos del sitio) ----------
export const C = {
  bg: '#07080B',
  ink: '#F3F4F6',
  ink2: '#A5ABB6',
  line: '#262A31',
  line2: '#3A3F48',
  verde: '#3DDC97',
  /** La luz del escenario: el azul del producto, como «R,G,B». */
  luz: '38,92,255',
};

export const n = (v) => +v.toFixed(2);

/** Cuánto mide un texto, en píxeles, a un tamaño dado. `espaciado` va en fracciones del tamaño. */
export function ancho(str, size, espaciado = -0.045) {
  let w = 0;
  for (const ch of str) {
    const l = LETRAS[ch];
    if (!l) throw new Error(`Falta el contorno de «${ch}»: añádelo a scripts/letras.mjs`);
    w += (l[0] / EM) * size + espaciado * size;
  }
  return w - espaciado * size;
}

/** Dibuja un texto con contornos. (x, y) es el inicio de la línea base. */
export function texto(str, { x = 0, y = 0, size, espaciado = -0.045, fill = C.ink, extra = '' }) {
  const k = size / EM;
  let cx = x;
  const partes = [];
  for (const ch of str) {
    const [avance, d] = LETRAS[ch] ?? [];
    if (avance === undefined) throw new Error(`Falta el contorno de «${ch}»: añádelo a scripts/letras.mjs`);
    if (d) partes.push(`<path transform="translate(${n(cx)} ${n(y)}) scale(${+k.toFixed(4)})" d="${d}"/>`);
    cx += avance * k + espaciado * size;
  }
  return `<g fill="${fill}"${extra ? ' ' + extra : ''}>${partes.join('')}</g>`;
}

/** El panel: el fondo oscuro con su luz (un resplandor detrás y otro en el piso) y un borde fino. */
export function panel({ w, h, luz = C.luz, foco = [0.3, 0.45], title, style = '', defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
<title>${title}</title>
<defs>
<radialGradient id="a" cx="${foco[0]}" cy="${foco[1]}" r=".62"><stop offset="0" stop-color="rgb(${luz})" stop-opacity=".42"/><stop offset="1" stop-color="rgb(${luz})" stop-opacity="0"/></radialGradient>
<radialGradient id="b" cx=".5" cy="1.1" r=".6"><stop offset="0" stop-color="rgb(${luz})" stop-opacity=".3"/><stop offset="1" stop-color="rgb(${luz})" stop-opacity="0"/></radialGradient>
<clipPath id="clip"><rect width="${w}" height="${h}" rx="20"/></clipPath>${defs}
</defs>${style ? `\n<style>${style}</style>` : ''}
<g clip-path="url(#clip)">
<rect width="${w}" height="${h}" fill="${C.bg}"/>
<rect width="${w}" height="${h}" fill="url(#a)"/>
<rect width="${w}" height="${h}" fill="url(#b)"/>
${body}
</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="19.5" fill="none" stroke="#fff" stroke-opacity=".1"/>
</svg>
`;
}

/**
 * Una cifra en grande, con la luz de su proyecto. El tamaño se ajusta para que quepa.
 * `nota` es una línea pequeña debajo (opcional).
 */
export function figura({ text, luz = C.luz, title, w = 600, h = 240, nota }) {
  const margen = 44;
  const base = nota ? 150 : 170;
  const size = Math.min(base, (w - margen * 2) / (ancho(text, 1000, -0.055) / 1000));
  // La línea base se coloca para que la cifra quede centrada en lo alto (las mayúsculas miden 0,7 del tamaño).
  const y = h / 2 + size * 0.35 - (nota ? 16 : 0);
  const cuerpo = texto(text, { x: margen - size * 0.04, y, size, espaciado: -0.055 }) + (nota ? '\n' + texto(nota, { x: margen, y: h - 34, size: 24, espaciado: -0.01, fill: C.ink2 }) : '');
  return panel({ w, h, luz, title, body: cuerpo });
}
