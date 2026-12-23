{
// Los datos viven en data/datos.json. Agregar o concluir un monitoreo no requiere tocar este archivo.
const $ = s => document.querySelector(s), app = $('#app');
const h = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const n = x => Number(x).toLocaleString('es-PE');
const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;
const pt = x => x.toLocaleString('es-PE', { maximumFractionDigits: 1 }) + ' %';
const fecha = s => s ? s.split('-').reverse().join('/') : '';
const limpio = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const dias = s => { const [a, m, d] = s.split('-'), t = new Date(); return Math.round((new Date(a, m - 1, d) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); };
const ICO = {
  nd: '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></svg>',
  si: '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9" fill="currentColor"/><path d="M4.5 9.2l3 3 6-6.2" fill="none" stroke="var(--bg)" stroke-width="2"/></svg>',
  pro: '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 1a8 8 0 010 16z" fill="currentColor"/></svg>',
  no: '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" stroke-width="2"/></svg>' };
const PDF = '<svg class="pdf" viewBox="0 0 32 40" aria-hidden="true"><path d="M2 0h20l10 10v28a2 2 0 01-2 2H2a2 2 0 01-2-2V2a2 2 0 012-2z" fill="var(--azul)"/><path d="M22 0l10 10H22z" fill="#bfe3f6"/><path d="M6 20h20M6 26h20M6 32h13" stroke="#fff" stroke-width="2.5"/></svg>';
const ESTADOS = ['Ejecutado', 'Culminado sin ejecución', 'En ejecución', 'Cierre inconcluso', 'Programado', 'Sin programar'];
const SING = { Docentes: 'docente', Tutores: 'tutor', Asesores: 'asesor', Directivos: 'directivo', Estudiantes: 'estudiante' };
let D, docs, IE, sit = 'activo', cod = null, ocultos = {};
try { ocultos = JSON.parse(localStorage.getItem('mon06-ocultos')) || {}; } catch {}

// Situación de una IE en un monitoreo: si (cumplió), pro (en proceso), no (falta), nd (sin docentes registrados)
const hecho = a => a[3] + a[4], reg = a => a.slice(3).reduce((x, y) => x + y, 0);
const est = a => a[2] + reg(a) === 0 ? 'nd' : hecho(a) >= a[2] ? 'si' : hecho(a) + a[5] + a[6] + a[7] > 0 ? 'pro' : 'no';
const nom = (e, m) => e === 'nd' ? 'Sin datos' : e === 'si' ? 'Cumplió' : m.situacion === 'concluido' ? 'No cumplió' : e === 'pro' ? 'En proceso' : 'Falta';
const chip = (e, m) => { const c = m.situacion === 'concluido' && e === 'pro' ? 'no' : e; return `<span class="est e-${c}">${ICO[c]}${nom(e, m)}</span>`; };
const mon = id => D.monitoreos.find(m => m.id === id);
const filas = id => D.avance.filter(a => a[0] === id);
// Avance de una IE. MundoIE no trae código modular: sus filas usan "L" + código de local + modalidad.
const local = e => `L${e[1]}-${/^Básica Alt/.test(e[3]) ? 'EBA' : /^Básica Esp/.test(e[3]) ? 'EBE' : 'EBR'}`;
const suyas = e => D.avance.filter(a => (a[1] === e[0] || a[1] === local(e)) && mon(a[0]).paraIE);
const total = m => filas(m.id).reduce((x, a) => x + hecho(a), 0);
const uni = m => m.unidad === 'IE' ? 'IE' : m.unidad === 'UGEL' ? 'registro' : m.unidad.toLowerCase();
const cuentas = L => [L.filter(m => m.situacion === 'activo').length, L.filter(m => m.situacion === 'concluido').length];
const seg = (a, b) => `<div class="seg" role="group" aria-label="Situación"><button data-sit="activo" aria-pressed="${sit === 'activo'}">Activos <i>${a}</i></button><button data-sit="concluido" aria-pressed="${sit === 'concluido'}">Concluidos <i>${b}</i></button></div>`;
const anillo = (p, txt, ok) => `<span class="anillo${ok ? ' ok' : ''}"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/>${p > 0 ? `<circle class="v" cx="40" cy="40" r="34" pathLength="100" stroke-dasharray="${Math.min(100, p)} 100" transform="rotate(-90 40 40)"/>` : ''}</svg><b>${txt}</b></span>`;
const buscador = t => `<div class="busca"><label for="q">${t}</label><input id="q" type="search" autocomplete="off" placeholder="Nombre, código modular o de local"><ul class="sug" id="sug"></ul></div>`;
const abierto = m => m.situacion === 'concluido' && m.registroAbierto;
const plazo = m => { if (!m.cierre) return ''; const d = dias(m.cierre); return m.situacion === 'concluido' ? `Cerró el ${fecha(m.cierre)}` : d >= 0 ? `Cierra el ${fecha(m.cierre)}, ${d === 0 ? 'hoy' : d === 1 ? 'falta 1 día' : `faltan ${d} días`}` : `Fecha de cierre: ${fecha(m.cierre)}`; };
// Fachada de una IE con la bandera
const COLE = `<svg class="cole" viewBox="0 0 520 300" aria-hidden="true"><circle cx="410" cy="80" r="46" fill="#e8f6fe"/><path d="M0 220Q70 120 150 165T300 110 520 190V300H0z" fill="var(--cerro1)"/><path d="M0 252Q120 190 250 215T520 215V300H0z" fill="var(--cerro2)"/><path d="M90 146h330v124H90z" fill="#fff"/><path d="M90 146h330v14H90z" fill="#cde5f2"/><path d="M80 132h350v16H80z" fill="#fff"/><path d="M200 104h110v166H200z" fill="#fff"/><path d="M310 160h10v110h-10z" fill="#cde5f2"/><path d="M190 104l65-36 65 36z" fill="#e3f2fa"/><circle cx="255" cy="128" r="13" fill="#0b5c96"/><path d="M255 120v8l6 4" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M233 206h44v64h-44z" fill="#0b5c96"/><path d="M255 206v64" stroke="#06395f" stroke-width="2"/><g fill="#8cc4e2"><path d="M108 176h34v30h-34zM154 176h34v30h-34zM332 176h34v30h-34zM376 176h34v30h-34zM108 222h34v30h-34zM154 222h34v30h-34zM332 222h34v30h-34zM376 222h34v30h-34zM216 152h32v30h-32zM262 152h32v30h-32z"/></g><path d="M255 68V14" stroke="#fff" stroke-width="4"/><path d="M257 16h20v32h-20zM297 16h20v32h-20z" fill="#d9252b"/><path d="M277 16h20v32h-20z" fill="#fff"/><path d="M0 268h520v32H0z" fill="var(--pie)"/><g fill="#1f6f8f"><circle cx="48" cy="236" r="26"/><circle cx="468" cy="238" r="24"/></g><path d="M48 240v30M468 242v28" stroke="#0c3a52" stroke-width="6"/></svg>`;
const hero = (cont, dib = true) => `<section class="hero"><div class="in"><div>${cont}</div>${dib ? COLE : ''}</div></section>`;

function resumen() {
  const L = D.monitoreos.filter(m => m.situacion === sit), c = cuentas(D.monitoreos), I = L.map(m => { const t = total(m); return { m, t, p: pct(t, m.meta), ok: t >= m.meta }; }).sort((a, b) => a.ok - b.ok || b.p - a.p);
  const ok = I.filter(i => i.ok).length;
  app.innerHTML = hero(`<h1>¿Cómo van los monitoreos de la UGEL 06?</h1><p>Mira el avance general o busca tu IE para saber qué le falta.</p>${buscador('Busca tu IE')}`) +
`<section class="zona"><div class="in"><div class="cab">${seg(...c)}<p>${L.length ? `<b>${ok} de ${L.length}</b> ${sit === 'activo' ? 'ya llegaron a su meta' : 'llegaron a su meta'}` : `No hay monitoreos ${sit}s`}</p></div>
<div class="tarjetas">${I.map(({ m, t, p, ok }) => `<button class="tar" data-mon="${h(m.id)}">${anillo(p, pt(p), ok)}<span><b>${h(m.nombre)}</b><span class="cif">${n(t)} de ${n(m.meta)} ${h(uni(m))}</span><small>Registra: ${h(minus(m.registra))}</small>${ok ? '<span class="est e-si">' + ICO.si + 'Meta alcanzada</span>' : `<span class="fal">${sit === 'activo' ? 'Falta' + (m.meta - t > 1 ? 'n' : '') : 'Faltaron'} ${n(m.meta - t)}</span>`}${abierto(m) ? '<span class="abre">Aún permite registro</span>' : ''}</span></button>`).join('')}</div></div></section><dialog id="visor" aria-labelledby="vt"></dialog>`;
}
const minus = s => s.toLowerCase().replace('ugel', 'UGEL');
function verMon(m) {
  const F = filas(m.id), t = total(m), p = pct(t, m.meta), g = Math.max(0, m.meta - t), base = m.pctMeta ? F.length : m.meta;
  const S = (m.estados || ESTADOS).map((e, i) => [e, F.reduce((x, a) => x + a[3 + i], 0)]); S.push([m.sinRegistro || 'Sin registrar', Math.max(0, base - S.reduce((x, s) => x + s[1], 0))]);
  const mx = Math.max(...S.map(s => s[1]), 1);
  $('#visor').innerHTML = `<form method="dialog"><button class="cer" aria-label="Cerrar">×</button></form><div class="dcab">${anillo(p, pt(p), !g)}<div><h2 id="vt">${h(m.nombre)}</h2><p>${n(t)} de ${n(m.meta)} ${h(uni(m))}. ${g ? `${g > 1 ? "Faltan" : "Falta"} ${n(g)} para la meta.` : 'Meta alcanzada.'}</p></div></div>
<h3>Estado de los registros</h3><ul class="estados">${S.filter(s => s[1]).map(s => `<li><span>${s[0]}</span><b>${n(s[1])}</b><i><i style="width:${s[1] / mx * 100}%"></i></i></li>`).join('')}</ul>
<p class="nota">${[m.pctMeta ? `La meta es el ${Math.round(m.pctMeta * 100)} % de las ${F.length} IE` : '', plazo(m), abierto(m) ? 'SIMON aún permite registrar' : '', `${h(m.plan)}, ${h(m.inst)}`, `Datos de ${h(m.fuente || 'SIMON')} al ${fecha(m.corte)}`].filter(Boolean).join('. ')}.</p>${m.desglose ? `<p class="nota">${h(m.desglose)}</p>` : ''}${m.nota ? `<p class="nota">${h(m.nota)}</p>` : ''}${docs.documentos.some(x => x.plan === m.plan) ? `<a class="btn" href="#doc-${m.plan.toLowerCase()}">Ver instructivos y oficios</a>` : ''}`;
  $('#visor').showModal();
}

// Documentos: se agregan en data/documentos.json y los PDF van en la carpeta documentos/
function documentos(plan) {
  const act = p => D.monitoreos.some(m => m.plan === p && m.situacion === 'activo');
  const G = docs.planes.map(([p, t]) => [p, t, docs.documentos.filter(d => d.plan === p)]).filter(g => g[2].length).sort((a, b) => (b[0] === 'general') - (a[0] === 'general') || act(b[0]) - act(a[0]));
  app.innerHTML = hero(`<h1>Instructivos y oficios</h1><p>Abre o descarga en PDF los documentos de cada monitoreo.</p><div class="busca"><label for="qd">Buscar documento o monitoreo</label><input id="qd" type="search" autocomplete="off" placeholder="Ejemplo: tutores, oficio"></div>`) + `<section class="zona"><div class="in"><div class="docs">${G.map(([p, t, L]) => `<section id="g-${p.toLowerCase()}"${plan === p.toLowerCase() ? ' class="foco"' : ''}><h2>${h(t)}</h2><p class="nota">${p === 'general' ? 'Sirven para todos los monitoreos' : h(p) + (act(p) ? ', activo' : ', concluido')}</p><ul>${L.map(d => `<li>${PDF}<div><b>${h(d.titulo)}</b><small>${h(d.tipo)}, PDF</small></div><a class="btn" href="documentos/${encodeURIComponent(d.archivo)}" target="_blank" rel="noopener">Ver</a><a class="btn" href="documentos/${encodeURIComponent(d.archivo)}" download>Descargar</a></li>`).join('')}</ul></section>`).join('')}</div>${G.length ? '' : '<p>Todavía no hay documentos publicados.</p>'}<p id="nada" hidden>No hay documentos con ese texto. Prueba con el nombre del monitoreo.</p></div></section>
`;
  if (plan) document.getElementById('g-' + plan)?.scrollIntoView({ block: 'center' });
}
function falta(a, m) {
  const f = Math.max(0, a[2] - hecho(a)), u = SING[m.unidad], v = m.situacion === 'concluido' ? 'Faltaron' : 'Faltan', v1 = m.situacion === 'concluido' ? 'Faltó' : 'Falta';
  if (est(a) === 'nd') return 'SIMON no tiene docentes registrados de tu IE';
  if (!f) return '';
  if (u) return f > 1 ? `${v} ${f} ${m.unidad.toLowerCase()}` : `${v1} 1 ${u}`;
  const i = [5, 6, 7, 8].find(i => a[i]); return (i ? 'En SIMON figura: ' + ESTADOS[i - 3].toLowerCase() : 'Sin registro en SIMON') + (m.codigoEstricto && (m.situacion === 'activo' || m.registroAbierto) ? `. Regístralo con el código modular ${a[1]}, el de otro nivel no cuenta` : '');
}
function miIE() {
  const e = cod && IE.get(cod);
  app.innerHTML = (e ? hero(`<h1>${h(e[2])}</h1><p>${[e[3], e[4]].filter(Boolean).map(h).join(', ')}. Código modular ${e[0]}${e[1] ? `, código de local ${h(e[1])}` : ''}.</p>${buscador('Buscar otra IE')}`) : hero(`<h1>Busca tu IE</h1><p>Verás qué monitoreos le corresponden, cuáles cumplió y qué le falta.</p>${buscador('Nombre o código')}`)) + (e ? `<section class="zona"><div class="in" id="det">${detalle(e)}</div></section>` : '');
}
function tarIE(a) {
  const m = mon(a[0]), e = est(a), doc = SING[m.unidad];
  return `<li class="t-${e}"><div>${chip(e, m)}${doc && a[2] ? `<span class="cif">${hecho(a)} de ${a[2]} ${m.unidad.toLowerCase()}</span>` : ''}</div><b>${h(m.nombre)}</b>${abierto(m) && e !== 'si' ? '<span class="abre">Todavía puedes registrarlo en SIMON</span>' : ''}<p>${[falta(a, m), plazo(m)].filter(Boolean).join('. ')}</p><small>Registra: ${h(minus(m.registra))}. Datos${m.fuente ? ' de ' + h(m.fuente) : ''} al ${fecha(m.corte)}</small>${m.nota ? `<p class="nota">${h(m.nota)}</p>` : ''}${docs.documentos.some(x => x.plan === m.plan) ? `<a href="#doc-${m.plan.toLowerCase()}">Ver instructivos</a>` : ''}</li>`;
}
function detalle(e) {
  const A = suyas(e), c = cuentas(A.map(a => mon(a[0])));
  const T = A.filter(a => mon(a[0]).situacion === sit), oc = new Set(ocultos[e[0]] || []), V = T.filter(a => !oc.has(a[0]));
  const orden = { no: 0, pro: 1, nd: 2, si: 3 }, act = sit === 'activo', ok = V.filter(a => est(a) === 'si').length, nd = V.filter(a => est(a) === 'nd').length, tot = V.length - nd, q = tot - ok;
  V.sort((a, b) => orden[est(a)] - orden[est(b)] || (mon(a[0]).cierre || '9').localeCompare(mon(b[0]).cierre || '9'));
  const no = D.monitoreos.filter(m => m.situacion === sit && m.paraIE && !T.some(a => a[0] === m.id));
  const otros = [...IE.values()].filter(o => o[1] && o[1] === e[1] && o[0] !== e[0]);
  const s = tot > 1 ? 's' : '';
  const frase = !T.length ? `Tu IE no tiene monitoreos ${sit}s` : !V.length ? 'Ocultaste todos los monitoreos' : !tot ? 'SIMON no tiene datos de tu IE' : act ? (q ? `Te falta${q > 1 ? 'n' : ''} ${q} de ${tot} monitoreo${s}` : 'Tu IE está al día') : `Tu IE cumplió ${ok} de ${tot} monitoreo${s}`;
  const P = V.filter(a => est(a) !== 'si'), C = V.filter(a => est(a) === 'si');
  return `<div class="cab">${seg(...c)}</div><div class="veredicto">${tot ? anillo(pct(ok, tot), `${ok}/${tot}`, !q) : ''}<div><h2>${frase}</h2>${(k => k ? `<p>Todavía puedes registrar ${k === 1 ? '1 pendiente' : k + ' pendientes'} en SIMON.</p>` : '')(V.filter(a => abierto(mon(a[0])) && ['no', 'pro'].includes(est(a))).length)}${T.length > V.length ? `<p class="nota">Hay ${T.length - V.length} oculto${T.length - V.length > 1 ? 's' : ''} por tu elección.</p>` : ''}</div></div>
${P.length ? `<h3>${act ? 'Por completar' : 'No cumplidos'}</h3><ul class="mon">${P.map(tarIE).join('')}</ul>` : ''}${C.length ? `<h3>Cumplidos</h3><ul class="mon">${C.map(tarIE).join('')}</ul>` : ''}
<div class="acc">${V.length ? '<button class="btn pri" id="copiar">Copiar resumen para WhatsApp</button>' : ''}${otros.map(o => `<button class="btn" data-ie="${o[0]}">Ver ${h(o[3])} del mismo local</button>`).join('')}</div>
${T.length > 1 ? `<details class="ver" id="ver"><summary>Elegir qué monitoreos ver</summary>${T.map(a => `<label><input type="checkbox" data-ver="${h(a[0])}" ${oc.has(a[0]) ? '' : 'checked'}>${h(mon(a[0]).nombre)}</label>`).join('')}</details>` : ''}
${no.length ? `<details><summary>${no.length > 1 ? no.length + ' monitoreos no le corresponden' : '1 monitoreo no le corresponde'} a tu IE</summary><ul>${no.map(m => `<li>${h(m.nombre)} (${h(minus(m.registra))})</li>`).join('')}</ul></details>` : ''}`;
}
function sugerir(q) {
  const t = limpio(q), ul = $('#sug'); if (t.length < 2) { ul.innerHTML = ''; return; }
  const P = t.split(' '), R = [...IE.values()].filter(e => { const s = limpio([e[2], e[0], e[1]].join(' ')); return P.every(p => s.includes(p)); }).slice(0, 30);
  ul.innerHTML = R.length ? R.map(e => `<li><button data-ie="${e[0]}">${h(e[2])}, ${h(e[3])}<small>Modular ${e[0]}${e[1] ? `, local ${h(e[1])}` : ''}${e[4] ? `, ${h(e[4])}` : ''}</small></button></li>`).join('') : '<li><p>No encontramos esa IE. Revisa el código o prueba con el nombre.</p></li>';
}
async function copiar(b) {
  const e = IE.get(cod), A = suyas(e).filter(a => mon(a[0]).situacion === sit && !(ocultos[cod] || []).includes(a[0]));
  const t = `${e[2]} (${e[3]})\nMonitoreos ${sit}s:\n` + A.map(a => { const m = mon(a[0]); return `- ${m.nombre}: ${nom(est(a), m)}${falta(a, m) ? '. ' + falta(a, m) : ''}${abierto(m) && est(a) !== 'si' ? '. Todavía se puede registrar' : ''}`; }).join('\n') + (self === top ? '\n' + location.href.split('#')[0] + '#ie-' + cod : '');
  try { await navigator.clipboard.writeText(t); b.textContent = 'Resumen copiado'; } catch { b.textContent = 'No se pudo copiar'; }
}

function ruta(ev) {
  const k = location.hash.slice(1) || 'resumen', ie = k.match(/^ie-(\d{7})$/), dc = k.match(/^doc(?:umentos|-([a-z0-9-]+))$/);
  if (ie && IE.has(ie[1])) { if (cod !== ie[1]) { cod = ie[1]; } miIE(); } else if (k === 'mi-ie') { cod = null; miIE(); } else if (dc) documentos(dc[1]); else resumen();
  for (const [t, si] of [['#t-resumen', k === 'resumen'], ['#t-ie', k === 'mi-ie' || !!ie], ['#t-doc', !!dc]]) si ? $(t).setAttribute('aria-current', 'page') : $(t).removeAttribute('aria-current');
  if (ev && !dc?.[1]) scrollTo(0, 0);
}
app.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.sit) { sit = d.sit; const y = scrollY; ruta(); scrollTo(0, y); $(`[data-sit=${sit}]`)?.focus({ preventScroll: true }); } else if (d.mon) verMon(mon(d.mon));
  else if (d.ie) { location.hash = 'ie-' + d.ie; } else if (b.id === 'copiar') copiar(b);
});
app.addEventListener('click', ev => { if (ev.target.id === 'visor') ev.target.close(); });
app.addEventListener('input', ev => { if (ev.target.id === 'q') sugerir(ev.target.value);
  if (ev.target.id === 'qd') { const t = limpio(ev.target.value).split(' '); let v = 0; for (const s of app.querySelectorAll('.docs section')) { const g = limpio(s.querySelector('h2').textContent + ' ' + s.querySelector('.nota').textContent); let k = 0; for (const li of s.querySelectorAll('li')) { li.hidden = !t.every(p => (g + ' ' + limpio(li.textContent)).includes(p)); k += !li.hidden; } s.hidden = !k; v += k; } $('#nada').hidden = !!v; } });
app.addEventListener('keydown', ev => { if (ev.target.id === 'q' && ev.key === 'Enter') $('#sug button')?.click(); });
app.addEventListener('change', ev => {
  const t = ev.target, d = t.dataset;
  if (d.ver) { const s = new Set(ocultos[cod] || []); t.checked ? s.delete(d.ver) : s.add(d.ver); ocultos[cod] = [...s]; try { localStorage.setItem('mon06-ocultos', JSON.stringify(ocultos)); } catch {} $('#det').innerHTML = detalle(IE.get(cod)); $('#ver').open = true; $(`[data-ver="${d.ver}"]`)?.focus(); }
});
addEventListener('hashchange', ruta);
const baja = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.text(); });
Promise.all([baja('data/datos.json'), baja('data/documentos.json')]).then(([t, x]) => { docs = JSON.parse(x); D = JSON.parse(t); IE = new Map(D.ie.map(e => [e[0], e])); ruta(); }).catch(() => { app.innerHTML = '<p class="in carga">No se pudieron cargar los datos. Vuelve a abrir la página.</p>'; });
}
