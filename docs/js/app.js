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
const PDF = '<svg class="pdf" viewBox="0 0 32 40" aria-hidden="true"><path d="M2 0h20l10 10v28a2 2 0 01-2 2H2a2 2 0 01-2-2V2a2 2 0 012-2z" fill="var(--rojo)"/><path d="M22 0l10 10H22z" fill="#ffc9c2"/><path d="M6 20h20M6 26h20M6 32h13" stroke="#fff" stroke-width="2.5"/></svg>';
const ESTADOS = ['Ejecutado', 'Culminado sin ejecución', 'En ejecución', 'Cierre inconcluso', 'Programado', 'Sin programar'];
const SING = { Docentes: 'docente', Tutores: 'tutor' };
let D, docs, original, IE, sit = 'activo', cod = null, ocultos = {};
try { ocultos = JSON.parse(localStorage.getItem('mon06-ocultos')) || {}; } catch {}

// Situación de una IE en un monitoreo: si (cumplió), pro (en proceso), no (falta), nd (sin docentes registrados)
const hecho = a => a[3] + a[4], reg = a => a.slice(3).reduce((x, y) => x + y, 0);
const est = a => a[2] + reg(a) === 0 ? 'nd' : hecho(a) >= a[2] ? 'si' : hecho(a) + a[5] + a[6] + a[7] > 0 ? 'pro' : 'no';
const nom = (e, m) => e === 'nd' ? 'Sin datos' : e === 'si' ? 'Cumplió' : m.situacion === 'concluido' ? 'No cumplió' : e === 'pro' ? 'En proceso' : 'Falta';
const chip = (e, m) => { const c = m.situacion === 'concluido' && e === 'pro' ? 'no' : e; return `<span class="est e-${c}">${ICO[c]}${nom(e, m)}</span>`; };
const mon = id => D.monitoreos.find(m => m.id === id);
const filas = id => D.avance.filter(a => a[0] === id);
const total = m => filas(m.id).reduce((x, a) => x + hecho(a), 0);
const uni = m => m.unidad === 'IE' ? 'IE' : m.unidad === 'UGEL' ? 'registro' : m.unidad.toLowerCase();
const cuentas = L => [L.filter(m => m.situacion === 'activo').length, L.filter(m => m.situacion === 'concluido').length];
const seg = (a, b) => `<div class="seg" role="group" aria-label="Situación"><button data-sit="activo" aria-pressed="${sit === 'activo'}">Activos <i>${a}</i></button><button data-sit="concluido" aria-pressed="${sit === 'concluido'}">Concluidos <i>${b}</i></button></div>`;
const anillo = (p, txt, ok) => `<span class="anillo${ok ? ' ok' : ''}"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/>${p > 0 ? `<circle class="v" cx="40" cy="40" r="34" pathLength="100" stroke-dasharray="${Math.min(100, p)} 100" transform="rotate(-90 40 40)"/>` : ''}</svg><b>${txt}</b></span>`;
const buscador = t => `<div class="busca"><label for="q">${t}</label><input id="q" type="search" autocomplete="off" placeholder="Nombre, código modular o de local"><ul class="sug" id="sug"></ul></div>`;
const abierto = m => m.situacion === 'concluido' && m.registroAbierto;
const plazo = m => { if (!m.cierre) return ''; const d = dias(m.cierre); return m.situacion === 'concluido' ? `Cerró el ${fecha(m.cierre)}` : d >= 0 ? `Cierra el ${fecha(m.cierre)}, ${d === 0 ? 'hoy' : d === 1 ? 'falta 1 día' : `faltan ${d} días`}` : `Fecha de cierre: ${fecha(m.cierre)}`; };
// Fachada de una IE con la bandera
const COLE = `<svg class="cole" viewBox="0 0 520 300" aria-hidden="true"><circle cx="410" cy="80" r="46" fill="#ffd9d4"/><path d="M0 220Q70 120 150 165T300 110 520 190V300H0z" fill="#b81b21"/><path d="M0 252Q120 190 250 215T520 215V300H0z" fill="#981319"/><path d="M90 146h330v124H90z" fill="#fff"/><path d="M90 146h330v14H90z" fill="#f3c9c5"/><path d="M80 132h350v16H80z" fill="#fff"/><path d="M200 104h110v166H200z" fill="#fff"/><path d="M310 160h10v110h-10z" fill="#f3c9c5"/><path d="M190 104l65-36 65 36z" fill="#ffe9e6"/><circle cx="255" cy="128" r="13" fill="#d9252b"/><path d="M255 120v8l6 4" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M233 206h44v64h-44z" fill="#d9252b"/><path d="M255 206v64" stroke="#981319" stroke-width="2"/><g fill="#e9a6a0"><path d="M108 176h34v30h-34zM154 176h34v30h-34zM332 176h34v30h-34zM376 176h34v30h-34zM108 222h34v30h-34zM154 222h34v30h-34zM332 222h34v30h-34zM376 222h34v30h-34zM216 152h32v30h-32zM262 152h32v30h-32z"/></g><path d="M255 68V14" stroke="#fff" stroke-width="4"/><path d="M257 16h20v32h-20zM297 16h20v32h-20z" fill="#ff5a4d"/><path d="M277 16h20v32h-20z" fill="#fff"/><path d="M0 268h520v32H0z" fill="#5f5e64"/><g fill="#7a1a1f"><circle cx="48" cy="236" r="26"/><circle cx="468" cy="238" r="24"/></g><path d="M48 240v30M468 242v28" stroke="#4d0410" stroke-width="6"/></svg>`;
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
  const S = ESTADOS.map((e, i) => [e, F.reduce((x, a) => x + a[3 + i], 0)]); S.push(['Sin registrar', Math.max(0, base - S.reduce((x, s) => x + s[1], 0))]);
  const mx = Math.max(...S.map(s => s[1]), 1);
  $('#visor').innerHTML = `<form method="dialog"><button class="cer" aria-label="Cerrar">×</button></form><div class="dcab">${anillo(p, pt(p), !g)}<div><h2 id="vt">${h(m.nombre)}</h2><p>${n(t)} de ${n(m.meta)} ${h(uni(m))}. ${g ? `${g > 1 ? "Faltan" : "Falta"} ${n(g)} para la meta.` : 'Meta alcanzada.'}</p></div></div>
<h3>Estado de los registros</h3><ul class="estados">${S.filter(s => s[1]).map(s => `<li><span>${s[0]}</span><b>${n(s[1])}</b><i><i style="width:${s[1] / mx * 100}%"></i></i></li>`).join('')}</ul>
<p class="nota">${[m.pctMeta ? `La meta es el ${Math.round(m.pctMeta * 100)} % de las ${F.length} IE` : '', plazo(m), abierto(m) ? 'SIMON aún permite registrar' : '', `${h(m.plan)}, ${h(m.inst)}`, 'Datos de SIMON al ' + fecha(m.corte)].filter(Boolean).join('. ')}.</p>${docs.documentos.some(x => x.plan === m.plan) ? `<a class="btn" href="#doc-${m.plan.toLowerCase()}">Ver instructivos y oficios</a>` : ''}`;
  $('#visor').showModal();
}

// Documentos: se agregan en data/documentos.json y los PDF van en la carpeta documentos/
function documentos(plan) {
  const act = p => D.monitoreos.some(m => m.plan === p && m.situacion === 'activo');
  const G = docs.planes.map(([p, t]) => [p, t, docs.documentos.filter(d => d.plan === p)]).filter(g => g[2].length).sort((a, b) => (b[0] === 'general') - (a[0] === 'general') || act(b[0]) - act(a[0]));
  app.innerHTML = hero(`<h1>Instructivos y oficios</h1><p>Abre o descarga en PDF los documentos de cada monitoreo.</p><div class="busca"><label for="qd">Buscar documento o monitoreo</label><input id="qd" type="search" autocomplete="off" placeholder="Ejemplo: tutores, oficio"></div>`) + `<section class="zona"><div class="in"><div class="docs">${G.map(([p, t, L]) => `<section id="g-${p.toLowerCase()}"${plan === p.toLowerCase() ? ' class="foco"' : ''}><h2>${h(t)}</h2><p class="nota">${p === 'general' ? 'Sirven para todos los monitoreos' : h(p) + (act(p) ? ', activo' : ', concluido')}</p><ul>${L.map(d => `<li>${PDF}<div><b>${h(d.titulo)}</b><small>${h(d.tipo)}${d.ejemplo ? '. Archivo de ejemplo' : ', PDF'}</small></div>${d.ejemplo || (pdfs[d.archivo] && self !== top) ? `<button class="btn" data-doc="${docs.documentos.indexOf(d)}">Ver</button>` : pdfs[d.archivo] ? `<a class="btn" href="${URL.createObjectURL(pdfs[d.archivo])}" target="_blank">Ver</a>` : `<a class="btn" href="documentos/${encodeURIComponent(d.archivo)}" target="_blank" rel="noopener">Ver</a><a class="btn" href="documentos/${encodeURIComponent(d.archivo)}" download>Descargar</a>`}</li>`).join('')}</ul></section>`).join('')}</div>${G.length ? '' : '<p>Todavía no hay documentos publicados.</p>'}<p id="nada" hidden>No hay documentos con ese texto. Prueba con el nombre del monitoreo.</p></div></section>
<dialog id="visor" aria-labelledby="vt"><h2 id="vt"></h2><p>En la página real, este botón abre el PDF y al lado aparece otro para descargarlo.</p><form method="dialog"><button class="btn">Cerrar</button></form></dialog>`;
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
  app.innerHTML = (e ? hero(`<h1>${h(e[2])}</h1><p>${h(e[3])}, ${h(e[4])}. Código modular ${e[0]}, código de local ${h(e[1])}.</p>${buscador('Buscar otra IE')}`) : hero(`<h1>Busca tu IE</h1><p>Verás qué monitoreos le corresponden, cuáles cumplió y qué le falta.</p>${buscador('Nombre o código')}`)) + (e ? `<section class="zona"><div class="in" id="det">${detalle(e)}</div></section>` : '');
}
function tarIE(a) {
  const m = mon(a[0]), e = est(a), doc = SING[m.unidad];
  return `<li class="t-${e}"><div>${chip(e, m)}${doc && a[2] ? `<span class="cif">${hecho(a)} de ${a[2]} ${m.unidad.toLowerCase()}</span>` : ''}</div><b>${h(m.nombre)}</b>${abierto(m) && e !== 'si' ? '<span class="abre">Todavía puedes registrarlo en SIMON</span>' : ''}<p>${[falta(a, m), plazo(m)].filter(Boolean).join('. ')}</p><small>Registra: ${h(minus(m.registra))}. Datos al ${fecha(m.corte)}</small>${docs.documentos.some(x => x.plan === m.plan) ? `<a href="#doc-${m.plan.toLowerCase()}">Ver instructivos</a>` : ''}</li>`;
}
function detalle(e) {
  const A = D.avance.filter(a => a[1] === e[0] && mon(a[0]).paraIE), c = cuentas(A.map(a => mon(a[0])));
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
  ul.innerHTML = R.length ? R.map(e => `<li><button data-ie="${e[0]}">${h(e[2])}, ${h(e[3])}<small>Modular ${e[0]}, local ${h(e[1])}, ${h(e[4])}</small></button></li>`).join('') : '<li><p>No encontramos esa IE. Revisa el código o prueba con el nombre.</p></li>';
}
async function copiar(b) {
  const e = IE.get(cod), A = D.avance.filter(a => a[1] === cod && mon(a[0]).paraIE && mon(a[0]).situacion === sit && !(ocultos[cod] || []).includes(a[0]));
  const t = `${e[2]} (${e[3]})\nMonitoreos ${sit}s:\n` + A.map(a => { const m = mon(a[0]); return `- ${m.nombre}: ${nom(est(a), m)}${falta(a, m) ? '. ' + falta(a, m) : ''}${abierto(m) && est(a) !== 'si' ? '. Todavía se puede registrar' : ''}`; }).join('\n') + (self === top ? '\n' + location.href.split('#')[0] + '#ie-' + cod : '');
  try { await navigator.clipboard.writeText(t); b.textContent = 'Resumen copiado'; } catch { b.textContent = 'No se pudo copiar'; }
}

// Actualización: los archivos se leen en este navegador y no se envían a ningún lado.
let espera = {}, pdfs = {}, plegado = {}, cambios = false;
const op = (L, v) => L.map(x => `<option${x === v ? ' selected' : ''}>${h(x)}</option>`).join('');
const TIPOS = ['Instructivo', 'Oficio múltiple', 'Protocolo', 'Otro'];
// Enlace para subir archivos a la carpeta del repositorio, cuando la página está en GitHub Pages
const enGit = c => { const u = location.hostname.match(/^(.+)\.github\.io$/), r = location.pathname.split('/')[1]; return u && r ? `<a href="https://github.com/${h(u[1])}/${h(r)}/upload/main/${c}" target="_blank" rel="noopener">${c}</a>` : c; };
function actualizar(msg = '', nuevo = {}) {
  const abierto = (id, t, cont) => `<details class="blo" id="${id}"${plegado[id] ? ' open' : ''}><summary>${t}</summary>${cont}</details>`;
  const campo = (id, t, x) => `<label for="${id}">${t}${x}</label>`;
  app.innerHTML = `<section class="hero"><div class="in"><div><h1>Actualizar datos</h1><p>Los archivos se leen solo en tu navegador. De SIMON se toman únicamente códigos y estados: los DNI y los nombres no pasan a la página.</p></div></div></section><section class="zona"><div class="in"><h2>Adjuntar reportes de SIMON</h2><div class="adj"><label for="xls">Uno o varios archivos .xlsx. El monitoreo se reconoce por el código de instrumento. Si es nuevo, podrás agregarlo aquí mismo.</label><br><input id="xls" type="file" accept=".xlsx" multiple></div><div id="res" aria-live="polite">${msg}</div>
${abierto('b-mon', `Monitoreos (${D.monitoreos.length})`, `<p class="nota">Cambia el nombre, la situación, la meta o la fecha de cierre.</p><ul class="adm">${D.monitoreos.map(m => `<li><div>${campo('t-' + m.id, 'Nombre', `<input id="t-${h(m.id)}" data-campo="nombre" data-id="${h(m.id)}" value="${h(m.nombre)}">`)}<small class="nota">${h(m.plan)}, ${h(m.inst)}, ${h(minus(m.registra))}. Datos al ${fecha(m.corte)}</small></div>${campo('s-' + m.id, 'Situación', `<select id="s-${h(m.id)}" data-campo="situacion" data-id="${h(m.id)}"><option value="activo"${m.situacion === 'activo' ? ' selected' : ''}>Activo</option><option value="concluido"${m.situacion === 'concluido' ? ' selected' : ''}>Concluido</option></select>`)}${campo('m-' + m.id, `Meta (${h(uni(m))})`, `<input id="m-${h(m.id)}" type="number" min="1" data-campo="meta" data-id="${h(m.id)}" value="${m.meta}">`)}${campo('c-' + m.id, 'Fecha de cierre', `<input id="c-${h(m.id)}" type="date" data-campo="cierre" data-id="${h(m.id)}" value="${h(m.cierre)}">`)}<div class="pie"><label class="ab"><input type="checkbox" id="r-${h(m.id)}" data-campo="registroAbierto" data-id="${h(m.id)}"${m.registroAbierto ? ' checked' : ''}>Aún permite registro</label><button class="lnk" data-quitar="${h(m.id)}">Quitar</button></div></li>`).join('')}</ul>`)}
${abierto('b-nue', 'Agregar un monitoreo', `<form id="f-mon" class="ficha">${campo('n-nombre', 'Nombre que verán los directores', `<input id="n-nombre" required value="${h(nuevo.nombre)}">`)}
${campo('n-plan', 'Plan', `<input id="n-plan" required pattern="PM-\\d+" placeholder="PM-000" value="${h(nuevo.plan)}">`)}${campo('n-inst', 'Instrumento', `<input id="n-inst" required pattern="INST-\\d+" placeholder="INST-000" value="${h(nuevo.inst)}">`)}
${campo('n-reg', 'Quién registra', `<select id="n-reg">${op(['Director', 'Directivo o especialista', 'Docente tutor', 'Especialista UGEL'])}</select>`)}${campo('n-uni', 'Qué se cuenta', `<select id="n-uni">${op(['IE', 'Docentes', 'Tutores'])}</select>`)}
${campo('n-meta', 'Meta (si la dejas vacía, son todas las IE de la lista)', '<input id="n-meta" type="number" min="1">')}${campo('n-pct', 'O un % de las IE de la lista', '<input id="n-pct" type="number" min="1" max="100" placeholder="Ejemplo: 53">')}${campo('n-cierre', 'Fecha de cierre', '<input id="n-cierre" type="date">')}
<fieldset><legend>IE a las que les corresponde</legend><label class="ab"><input type="radio" name="alc" id="n-todas" value="todas"${nuevo.cods ? '' : ' checked'}>Todas las IE de la página (${IE.size})</label><label class="ab"><input type="radio" name="alc" id="n-lista" value="lista"${nuevo.cods ? ' checked' : ''}>Solo estas (focalizado)</label><textarea id="n-cods" rows="4" aria-label="Códigos modulares" placeholder="Pega aquí los códigos modulares">${nuevo.cods ? h(nuevo.cods.join('\n')) : ''}</textarea><label for="n-xls">O toma los códigos de un Excel con la columna CÓDIGO MODULAR</label><input id="n-xls" type="file" accept=".xlsx"><p class="nota" id="n-info">${nuevo.cods ? `${nuevo.cods.length} IE de la UGEL 06 encontradas en la hoja Meta de tu archivo.` : ''}</p></fieldset>
<p class="err" id="n-err" role="alert"></p><button class="btn pri">Agregar monitoreo</button></form>`)}
${abierto('b-doc', `Documentos (${docs.documentos.length})`, `<form id="f-doc" class="ficha">${campo('d-pdf', 'Archivo PDF', '<input id="d-pdf" type="file" accept="application/pdf,.pdf" required>')}${campo('d-tit', 'Título', '<input id="d-tit" required>')}${campo('d-tipo', 'Tipo', `<select id="d-tipo">${op(TIPOS)}</select>`)}${campo('d-plan', 'Monitoreo', `<select id="d-plan">${docs.planes.map(x => `<option value="${h(x[0])}">${h(x[1])}${x[0] === 'general' ? '' : ' (' + h(x[0]) + ')'}</option>`).join('')}</select>`)}<p class="err" id="d-err" role="alert"></p><button class="btn pri">Agregar documento</button></form>
<ul class="lisdoc">${docs.documentos.map((d, i) => `<li><div><b>${h(d.titulo)}</b><small class="nota">${h(d.tipo)}, ${h(docs.planes.find(x => x[0] === d.plan)?.[1])}${d.ejemplo ? '. Ejemplo' : '. ' + h(d.archivo)}</small></div><button class="lnk" data-quitadoc="${i}">Quitar</button></li>`).join('')}</ul>${docs.documentos.some(d => d.ejemplo) ? '<button class="btn" id="sinejemplos">Quitar todos los ejemplos</button>' : ''}`)}
<h2 style="margin-top:34px">Guardar los cambios</h2>${self === top ? `<p class="nota">Descarga los archivos y súbelos a tu repositorio de GitHub. La página se actualiza en unos minutos.</p><ul><li>datos.json y documentos.json van en ${enGit('docs/data')}.</li>${Object.keys(pdfs).length ? `<li>En ${enGit('docs/documentos')} van: ${h(Object.keys(pdfs).join(', '))}.</li>` : ''}</ul>` : '<p class="nota">En este prototipo puedes probar todo y ver el resultado en las otras pestañas, pero los cambios se pierden al recargar. En la página real podrás guardarlos.</p>'}<div class="acc">${self === top ? '<button class="btn pri" id="bajar">Descargar archivos</button>' : ''}<button class="btn" id="deshacer">Descartar cambios</button></div></div></section>`;
}
const cargarXLSX = () => self.XLSX ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = ok; s.onerror = () => no(Error('No se pudo cargar el lector de Excel. Revisa tu conexión.')); document.head.append(s); });
const COD = ['CÓDIGO MODULAR', 'COD_MOD', 'CODIGO MODULAR'];
const hoja = (wb, n) => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '', raw: false, range: 0 });
const cod7 = x => { const t = String(x).trim(); return /^\d{5,7}$/.test(t) ? t.padStart(7, '0') : t; };
// Códigos de la UGEL 06 en una hoja de metas (no toma padrones ni reportes)
function codigos(wb, soloMeta) {
  for (const n of [...wb.SheetNames].sort((a, b) => /meta/i.test(b) - /meta/i.test(a))) {
    if (soloMeta && !/meta/i.test(n)) continue;
    const R = hoja(wb, n), i = R.slice(0, 15).findIndex(r => r.some(c => COD.includes(String(c).trim().toUpperCase()))); if (i < 0) continue;
    const c = R[i].findIndex(x => COD.includes(String(x).trim().toUpperCase())), T = [...new Set(R.slice(i + 1).map(r => cod7(r[c])).filter(x => /^\d{7}$/.test(x)))], L = T.filter(x => IE.has(x));
    if (L.length) return L;
  }
  return null;
}
function aplicar(m, N, corte, vistos, unico) {
  for (const a of filas(m.id)) {
    let v = N.get(a[1]) || [0, 0, 0, 0, 0, 0];
    if (!SING[m.unidad]) { const i = v.findIndex(x => x); v = v.map((_, j) => +(j === i)); }
    a.splice(3, 6, ...v); if (m.unidad === 'Docentes' || m.metaRegistrados) a[2] = v.reduce((x, y) => x + y, 0);
  }
  m.corte = corte; if (unico) m.fuera = [...N].filter(([c]) => !vistos.has(c)).reduce((x, [, v]) => x + v.reduce((p, q) => p + q, 0), 0);
}
async function leer(files) {
  const out = []; let nuevo; $('#res').innerHTML = '<p>Leyendo…</p>';
  try { await cargarXLSX(); } catch (e) { $('#res').innerHTML = `<p>${h(e.message)}</p>`; return; }
  for (const f of files) {
    let hallado = 0;
    try {
      const wb = XLSX.read(await f.arrayBuffer()), corte = new Date(f.lastModified - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      for (const s of wb.SheetNames) {
        const R = hoja(wb, s), hi = R.slice(0, 15).findIndex(r => r.includes('CÓDIGO DE INSTITUCIÓN') && r.includes('ESTADO')); if (hi < 0) continue;
        hallado++;
        const enc = R.slice(0, hi).map(r => r.join(' ')).join('\n'), inst = (enc.match(/INST-\d+/) || [])[0], ms = D.monitoreos.filter(m => m.inst === inst);
        const ic = R[hi].indexOf('CÓDIGO DE INSTITUCIÓN'), ie = R[hi].indexOf('ESTADO'), F = R.slice(hi + 1).filter(r => r[ic]);
        const raros = [...new Set(F.map(r => String(r[ie]).trim()).filter(x => !ESTADOS.includes(x)))];
        if (raros.length) { out.push(`<p><b>${h(inst || s)}</b>: no se actualizó. Tiene estados que no reconozco: ${h(raros.join(', '))}.</p>`); continue; }
        const sede = ms.length && !ms[0].paraIE, N = new Map();
        for (const r of F) { const c = sede ? String(r[ic]).trim() : cod7(r[ic]); (N.get(c) || N.set(c, [0, 0, 0, 0, 0, 0]).get(c))[ESTADOS.indexOf(String(r[ie]).trim())]++; }
        if (!ms.length) {
          if (!inst) { out.push(`<p><b>${h(f.name)}</b>: la hoja ${h(s)} no indica el código de instrumento.</p>`); continue; }
          const pl = enc.match(/(PM-\d+)\s*-\s*(.+)/) || []; espera[inst] = { N, corte };
          nuevo ??= { inst, plan: pl[1] || '', nombre: (pl[2] || '').trim(), cods: codigos(wb, true) };
          out.push(`<p><b>${h(inst)}</b> es un monitoreo nuevo. ${nuevo.inst === inst ? 'Completa su ficha en "Agregar un monitoreo" y se cargará con este reporte.' : 'Su reporte ya está leído: agrega su ficha con ese código de instrumento.'}</p>`); continue;
        }
        const vistos = new Set(ms.flatMap(m => filas(m.id).map(a => a[1])));
        for (const m of ms) { const antes = total(m); aplicar(m, N, corte, vistos, ms.length === 1); cambios = true; out.push(`<p><b>${h(m.nombre)}</b> (${h(m.inst)}): ${n(antes)} completados antes, ${n(total(m))} ahora.</p>`); }
      }
      if (!hallado) out.push(`<p><b>${h(f.name)}</b>: no encontré una hoja con el formato de SIMON.</p>`);
    } catch { out.push(`<p><b>${h(f.name)}</b>: no se pudo leer el archivo.</p>`); }
  }
  if (nuevo) plegado['b-nue'] = true;
  actualizar(out.join(''), nuevo);
  if (nuevo) $('#b-nue').scrollIntoView({ block: 'start' });
}
async function leerLista(f) {
  const i = $('#n-info'); i.textContent = 'Leyendo…';
  try { await cargarXLSX(); const L = codigos(XLSX.read(await f.arrayBuffer())); if (!L) { i.textContent = 'No encontré códigos de la UGEL 06 en ese archivo.'; return; } $('#n-cods').value = L.join('\n'); $('#n-lista').checked = true; i.textContent = `${L.length} IE de la UGEL 06 encontradas.`; } catch { i.textContent = 'No se pudo leer el archivo.'; }
}
function agregarMon() {
  const v = i => $('#n-' + i).value.trim(), err = t => { $('#n-err').textContent = t; }, plan = v('plan'), inst = v('inst'), unidad = v('uni'), id = plan.slice(3) + '-' + inst.slice(5);
  if (D.monitoreos.some(m => m.inst === inst)) return err(`El instrumento ${inst} ya está en la página.`);
  const sede = v('reg') === 'Especialista UGEL', lista = $('#n-lista').checked, C = lista ? [...new Set($('#n-cods').value.split(/[\s,;]+/).filter(Boolean).map(cod7))] : [...IE.keys()], mal = C.filter(c => !IE.has(c));
  if (!C.length) return err('Pega los códigos modulares o elige todas las IE.');
  if (mal.length) return err(`Estos códigos no están entre las IE de la página: ${mal.slice(0, 8).join(', ')}${mal.length > 8 ? ' y ' + (mal.length - 8) + ' más' : ''}.`);
  const pc = +v('pct') || null, doc = !!SING[unidad]; if (doc && !+v('meta')) return err(`Escribe la meta en número de ${unidad.toLowerCase()}.`);
  const m = { id, plan, inst, nombre: v('nombre'), registra: v('reg'), unidad, meta: +v('meta') || (pc ? Math.ceil(C.length * pc / 100) : C.length), pctMeta: !+v('meta') && pc && pc < 100 ? pc / 100 : null, cierre: v('cierre'), corte: '', situacion: 'activo', paraIE: !sede, fuera: 0, ...(doc ? { metaRegistrados: true } : {}) };
  D.monitoreos.push(m); for (const c of C) D.avance.push([id, c, doc ? 0 : 1, 0, 0, 0, 0, 0, 0]);
  if (!docs.planes.some(x => x[0] === plan)) docs.planes.splice(-1, 0, [plan, m.nombre]);
  const e = espera[inst]; if (e) { aplicar(m, e.N, e.corte, new Set(C), true); delete espera[inst]; } else m.corte = new Date().toLocaleDateString('sv');
  cambios = true; plegado['b-nue'] = false;
  actualizar(`<p><b>${h(m.nombre)}</b> se agregó como activo, con ${n(C.length)} IE y una meta de ${n(m.meta)}. ${e ? `Lleva ${n(total(m))} completados.` : 'Adjunta su reporte de SIMON para cargar el avance.'}</p>`); $('#res').scrollIntoView({ block: 'center' });
}
function agregarDoc() {
  const f = $('#d-pdf').files[0], err = t => { $('#d-err').textContent = t; };
  if (!f || !/\.pdf$/i.test(f.name)) return err('Elige un archivo PDF.');
  if (f.size > 25 * 1048576) return err('El PDF pesa más de 25 MB, el máximo que GitHub acepta desde su página. Redúcelo y vuelve a intentar.');
  let b = limpio(f.name.replace(/\.pdf$/i, '')).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'documento', a = b + '.pdf', k = 2; while (docs.documentos.some(d => d.archivo === a)) a = `${b}-${k++}.pdf`;
  pdfs[a] = f; docs.documentos.push({ plan: $('#d-plan').value, tipo: $('#d-tipo').value, titulo: $('#d-tit').value.trim(), archivo: a }); cambios = true;
  actualizar(`<p><b>${h($('#d-tit').value)}</b> se agregó a Documentos.</p>`); $('#res').scrollIntoView({ block: 'center' });
}
function bajar() {
  const L = X => '[\n' + X.map(x => JSON.stringify(x)).join(',\n') + '\n]';
  const A = [['datos.json', new Blob([`{"monitoreos":${L(D.monitoreos)},\n"ie":${L(D.ie)},\n"avance":${L(D.avance)}}\n`])], ['documentos.json', new Blob([`{"planes":${L(docs.planes)},\n"documentos":${L(docs.documentos)}}\n`])], ...Object.entries(pdfs)];
  A.forEach(([nombre, b], i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }, i * 400)); cambios = false;
}

function ruta(ev) {
  const k = location.hash.slice(1) || 'resumen', ie = k.match(/^ie-(\d{7})$/), dc = k.match(/^doc(?:umentos|-([a-z0-9-]+))$/);
  if (ie && IE.has(ie[1])) { if (cod !== ie[1]) { cod = ie[1]; } miIE(); } else if (k === 'mi-ie') { cod = null; miIE(); } else if (k === 'actualizar') actualizar(); else if (dc) documentos(dc[1]); else resumen();
  for (const [t, si] of [['#t-resumen', k === 'resumen'], ['#t-ie', k === 'mi-ie' || !!ie], ['#t-doc', !!dc]]) si ? $(t).setAttribute('aria-current', 'page') : $(t).removeAttribute('aria-current');
  if (ev && !dc?.[1]) scrollTo(0, 0);
}
app.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.sit) { sit = d.sit; const y = scrollY; ruta(); scrollTo(0, y); $(`[data-sit=${sit}]`)?.focus({ preventScroll: true }); } else if (d.mon) verMon(mon(d.mon));
  else if (d.ie) { location.hash = 'ie-' + d.ie; } else if (d.doc) { $('#vt').textContent = docs.documentos[d.doc].titulo; $('#visor').showModal(); } else if (b.id === 'copiar') copiar(b); else if (b.id === 'bajar') bajar();
  else if (b.id === 'deshacer') { [D, docs] = original.map(t => JSON.parse(t)); IE = new Map(D.ie.map(e => [e[0], e])); espera = {}; pdfs = {}; cambios = false; actualizar('<p>Se descartaron los cambios.</p>'); }
  else if (d.quitar) { const m = mon(d.quitar); if (b.dataset.ok) { D.monitoreos = D.monitoreos.filter(x => x !== m); D.avance = D.avance.filter(a => a[0] !== m.id); cambios = true; actualizar(`<p><b>${h(m.nombre)}</b> se quitó de la página.</p>`); } else { b.dataset.ok = 1; b.textContent = '¿Quitarlo? Toca de nuevo'; } }
  else if (d.quitadoc) { const [x] = docs.documentos.splice(d.quitadoc, 1); delete pdfs[x.archivo]; cambios = true; actualizar(`<p><b>${h(x.titulo)}</b> se quitó de Documentos.</p>`); }
  else if (b.id === 'sinejemplos') { docs.documentos = docs.documentos.filter(x => !x.ejemplo); cambios = true; actualizar('<p>Se quitaron los documentos de ejemplo.</p>'); }
});
app.addEventListener('click', ev => { if (ev.target.id === 'visor') ev.target.close(); });
app.addEventListener('input', ev => { if (ev.target.id === 'q') sugerir(ev.target.value);
  if (ev.target.id === 'qd') { const t = limpio(ev.target.value).split(' '); let v = 0; for (const s of app.querySelectorAll('.docs section')) { const g = limpio(s.querySelector('h2').textContent + ' ' + s.querySelector('.nota').textContent); let k = 0; for (const li of s.querySelectorAll('li')) { li.hidden = !t.every(p => (g + ' ' + limpio(li.textContent)).includes(p)); k += !li.hidden; } s.hidden = !k; v += k; } $('#nada').hidden = !!v; } });
app.addEventListener('submit', ev => { if (ev.target.id === 'f-mon') { ev.preventDefault(); agregarMon(); } else if (ev.target.id === 'f-doc') { ev.preventDefault(); agregarDoc(); } });
app.addEventListener('toggle', ev => { if (ev.target.classList.contains('blo')) plegado[ev.target.id] = ev.target.open; }, true);
addEventListener('beforeunload', ev => { if (cambios && self === top) ev.preventDefault(); });
app.addEventListener('keydown', ev => { if (ev.target.id === 'q' && ev.key === 'Enter') $('#sug button')?.click(); });
app.addEventListener('change', ev => {
  const t = ev.target, d = t.dataset;
  if (t.id === 'xls') leer([...t.files]);
  else if (d.campo) { const m = mon(d.id); if (d.campo === 'meta') { if (+t.value > 0) { m.meta = +t.value; m.pctMeta = null; } } else if (d.campo === 'nombre') { if (t.value.trim()) m.nombre = t.value.trim(); else t.value = m.nombre; } else m[d.campo] = t.type === 'checkbox' ? t.checked : t.value; cambios = true; }
  else if (t.id === 'd-pdf') { if (t.files[0] && !$('#d-tit').value) $('#d-tit').value = t.files[0].name.replace(/\.pdf$/i, ''); }
  else if (t.id === 'n-xls' && t.files[0]) leerLista(t.files[0]);
  else if (d.ver) { const s = new Set(ocultos[cod] || []); t.checked ? s.delete(d.ver) : s.add(d.ver); ocultos[cod] = [...s]; try { localStorage.setItem('mon06-ocultos', JSON.stringify(ocultos)); } catch {} $('#det').innerHTML = detalle(IE.get(cod)); $('#ver').open = true; $(`[data-ver="${d.ver}"]`)?.focus(); }
});
addEventListener('hashchange', ruta);
const baja = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.text(); });
Promise.all([baja('data/datos.json'), baja('data/documentos.json')]).then(([t, x]) => { docs = JSON.parse(x); original = [t, x]; D = JSON.parse(t); IE = new Map(D.ie.map(e => [e[0], e])); ruta(); }).catch(() => { app.innerHTML = '<p class="in carga">No se pudieron cargar los datos. Vuelve a abrir la página.</p>'; });
}
