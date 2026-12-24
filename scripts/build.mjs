/**
 * Genera los SVG fijos del perfil: la cabecera, las cifras de los proyectos y la línea de tecnologías.
 * Las cifras de actividad cambian cada día y las dibuja scripts/actividad.mjs.
 * Uso: node scripts/build.mjs
 *
 * Todo sigue el diseño de adriancarrillo.dev: fondo oscuro, una sola luz y el dato real en grande.
 * No hay dependencias: solo Node 20 o superior.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { logos } from './logos.mjs';
import { C, ancho, figura, n, panel, texto } from './tipo.mjs';

const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// ---------- 1. Cabecera: el nombre y, flotando al lado, piezas de sus sistemas ----------
/** Una pieza de vidrio: una píldora con un rótulo o, si lleva dato, una tarjeta con el dato en grande. */
function pieza({ x, y, rotulo, dato, tono = '91,140,255', lejos = 0, i }) {
  const sr = 19;
  const wr = ancho(rotulo, sr, -0.01);
  const wd = dato ? ancho(dato, 40, -0.04) : 0;
  const w = Math.max(wr + 46, wd + 36) + 18;
  const h = dato ? 104 : 44;
  const cuerpo =
    `<rect width="${n(w)}" height="${h}" rx="${dato ? 18 : 22}" fill="#141a2c" fill-opacity=".92" stroke="#fff" stroke-opacity=".16"/>` +
    `<circle cx="22" cy="${dato ? 28 : 22}" r="5" fill="rgb(${tono})"/><circle cx="22" cy="${dato ? 28 : 22}" r="9" fill="rgb(${tono})" fill-opacity=".22"/>` +
    texto(rotulo, { x: 38, y: dato ? 35 : 29, size: sr, espaciado: -0.01, fill: dato ? C.ink2 : C.ink }) +
    (dato ? texto(dato, { x: 18, y: 82, size: 40, espaciado: -0.04 }) : '');
  return `<g transform="translate(${x} ${y})" opacity="${1 - lejos}"><g class="p" style="animation-delay:${-i * 1.3}s;animation-duration:${5.5 + (i % 3) * 1.4}s">${cuerpo}</g></g>`;
}

function header() {
  const w = 1200;
  const h = 400;
  const nombre = 'Adrián Carrillo';
  const size = 104;
  const piezas = [
    { x: 760, y: 54, rotulo: 'Mesa 4', dato: '$38.40' },
    { x: 968, y: 96, rotulo: 'Cocina · Listo', tono: '61,220,151', lejos: 0.5 },
    { x: 700, y: 190, rotulo: 'Factura autorizada', tono: '61,220,151' },
    { x: 928, y: 214, rotulo: 'Facturado hoy', dato: '$1,245.30' },
    { x: 724, y: 300, rotulo: 'Reserva preaprobada', tono: '61,220,151', lejos: 0.15 },
  ];
  const style = `
.p{animation:flota 6s ease-in-out infinite alternate}
.e{animation:entra 1s both}
@keyframes flota{from{transform:translateY(-5px)}to{transform:translateY(6px)}}
@keyframes entra{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.p,.e{animation:none}}
`;
  const body = `<g class="e">
${texto(nombre, { x: 50, y: 218, size, espaciado: -0.055 })}
${texto('adriancarrillo.dev', { x: 56, y: 268, size: 24, espaciado: -0.01, fill: C.ink2 })}
</g>
<g class="e" style="animation-delay:.25s">
${piezas.map((p, i) => pieza({ ...p, i })).join('\n')}
</g>`;
  return panel({ w, h, foco: [0.74, 0.5], title: 'Adrián Carrillo', style, body });
}

// ---------- 2. Las tecnologías pasan en una línea ----------
const TECH = [
  'typescript', 'javascript', 'php', 'python', 'csharp', 'kotlin', 'dart', 'cplusplus',
  'react', 'angular', 'vue', 'tailwind', 'flutter', 'electron',
  'node', 'nestjs', 'laravel', 'flask', 'postgresql', 'mysql', 'sqlite', 'firebase',
  'docker', 'linux', 'nginx', 'git', 'azure', 'espressif', 'arduino', 'cisco',
];

function techLine() {
  const w = 1200;
  const h = 120;
  const size = 44;
  const step = 124;
  const total = TECH.length * step;
  const one = TECH.map((key, i) => {
    if (!logos[key]) throw new Error(`Falta el logo «${key}»`);
    const x = i * step + (step - size) / 2;
    // Entre uno y otro, una barra fina.
    return `<path transform="translate(${x} ${(h - size) / 2}) scale(${n(size / 24)})" d="${logos[key]}"/><path d="M${i * step + 4} ${h / 2 - 14}l-8 28" stroke="#fff" stroke-opacity=".2" fill="none"/>`;
  }).join('\n');
  const style = `
.t{animation:pass ${TECH.length * 3}s linear infinite}
@keyframes pass{to{transform:translateX(-${total}px)}}
@media (prefers-reduced-motion:reduce){.t{animation:none}}
`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
<title>Tecnologías con las que trabajo</title>
<defs>
<linearGradient id="fade" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".1" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
<mask id="edges"><rect width="${w}" height="${h}" fill="url(#fade)"/></mask>
<clipPath id="clip"><rect width="${w}" height="${h}" rx="20"/></clipPath>
<g id="set" fill="${C.ink}">
${one}
</g>
</defs>
<style>${style}</style>
<g clip-path="url(#clip)">
<rect width="${w}" height="${h}" fill="${C.bg}"/>
<g mask="url(#edges)"><g class="t"><use href="#set"/><use href="#set" x="${total}"/></g></g>
</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="19.5" fill="none" stroke="#fff" stroke-opacity=".1"/>
</svg>
`;
}

// ---------- Salida ----------
const files = {
  'header.svg': header(),
  // La luz de cada cifra es la de su proyecto en el sitio.
  'cifra-pos.svg': figura({ text: '4 en 1', luz: '38,92,255', w: 1200, nota: 'Mesero, caja, cocina y cliente en la misma app', title: '4 en 1: mesero, caja, cocina y cliente en la misma app' }),
  'cifra-sri.svg': figura({ text: '0', luz: '56,132,255', title: '0 facturas duplicadas' }),
  'cifra-taxibocarchi.svg': figura({ text: '88,3 %', luz: '255,92,80', title: '88,3 % de F1 del modelo' }),
  'cifra-aurum.svg': figura({ text: '3', luz: '214,170,78', title: '3 pasos para reservar con anticipo' }),
  'cifra-tienda.svg': figura({ text: 'Offline', luz: '104,116,255', title: 'Funciona sin internet' }),
  'tecnologias.svg': techLine(),
};
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(new URL(name, OUT), svg);
  console.log(name.padEnd(26), (Buffer.byteLength(svg) / 1024).toFixed(1) + ' KB');
}
