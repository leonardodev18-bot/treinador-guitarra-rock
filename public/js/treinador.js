const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const MIDI_CORDAS = [64, 59, 55, 50, 45, 40];
const NOMES_CORDAS = ['e', 'B', 'G', 'D', 'A', 'E'];

// Ordem padrão em todos os modos: C (0) -> D/Ré (1) -> E (2) -> F (3) -> G (4) -> A (5) -> B (6)
const CATALOGO_TREINO = [
  // Maiores (C - D - E - F - G - A - B)
  { nome: 'C', notaOrdem: 0, categoria: 'maior', desc: 'Acorde Aberto', cordas: [0, 1, 0, 2, 3, null] },
  { nome: 'D', notaOrdem: 1, categoria: 'maior', desc: 'Acorde Aberto', cordas: [2, 3, 2, 0, null, null] },
  { nome: 'E', notaOrdem: 2, categoria: 'maior', desc: 'Acorde Aberto', cordas: [0, 0, 1, 2, 2, 0] },
  {
    nome: 'F',
    notaOrdem: 3,
    categoria: 'maior',
    desc: 'Pestana • Casa 1',
    cordas: [1, 1, 2, 3, 3, 1],
    pestana: { casa: 1, de: 0, ate: 5 }
  },
  { nome: 'G', notaOrdem: 4, categoria: 'maior', desc: 'Acorde Aberto', cordas: [3, 0, 0, 0, 2, 3] },
  { nome: 'A', notaOrdem: 5, categoria: 'maior', desc: 'Acorde Aberto', cordas: [0, 2, 2, 2, 0, null] },
  {
    nome: 'B',
    notaOrdem: 6,
    categoria: 'maior',
    desc: 'Pestana • Casa 2',
    cordas: [2, 4, 4, 4, 2, null],
    pestana: { casa: 2, de: 0, ate: 4 }
  },

  // Menores (Cm - Dm - Em - Fm - Gm - Am - Bm)
  {
    nome: 'Cm',
    notaOrdem: 0,
    categoria: 'menor',
    desc: 'Pestana • Casa 3',
    cordas: [3, 4, 5, 5, 3, null],
    pestana: { casa: 3, de: 0, ate: 4 }
  },
  { nome: 'Dm', notaOrdem: 1, categoria: 'menor', desc: 'Acorde Aberto', cordas: [1, 3, 2, 0, null, null] },
  { nome: 'Em', notaOrdem: 2, categoria: 'menor', desc: 'Acorde Aberto', cordas: [0, 0, 0, 2, 2, 0] },
  {
    nome: 'Fm',
    notaOrdem: 3,
    categoria: 'menor',
    desc: 'Pestana • Casa 1',
    cordas: [1, 1, 1, 3, 3, 1],
    pestana: { casa: 1, de: 0, ate: 5 }
  },
  {
    nome: 'Gm',
    notaOrdem: 4,
    categoria: 'menor',
    desc: 'Pestana • Casa 3',
    cordas: [3, 3, 3, 5, 5, 3],
    pestana: { casa: 3, de: 0, ate: 5 }
  },
  { nome: 'Am', notaOrdem: 5, categoria: 'menor', desc: 'Acorde Aberto', cordas: [0, 1, 2, 2, 0, null] },
  {
    nome: 'Bm',
    notaOrdem: 6,
    categoria: 'menor',
    desc: 'Pestana • Casa 2',
    cordas: [2, 3, 4, 4, 2, null],
    pestana: { casa: 2, de: 0, ate: 4 }
  },

  // Power Chords (C5 - D5 - E5 - F5 - G5 - A5 - B5)
  { nome: 'C5', notaOrdem: 0, categoria: 'power', desc: 'Casa 3 • 5ª corda', cordas: [null, null, 5, 5, 3, null] },
  { nome: 'D5', notaOrdem: 1, categoria: 'power', desc: 'Casa 5 • 5ª corda', cordas: [null, null, 7, 7, 5, null] },
  { nome: 'E5', notaOrdem: 2, categoria: 'power', desc: 'Tônica na 6ª corda', cordas: [null, null, null, 2, 2, 0] },
  { nome: 'F5', notaOrdem: 3, categoria: 'power', desc: 'Casa 1 • 6ª corda', cordas: [null, null, null, 3, 3, 1] },
  { nome: 'G5', notaOrdem: 4, categoria: 'power', desc: 'Casa 3 • 6ª corda', cordas: [null, null, null, 5, 5, 3] },
  { nome: 'A5', notaOrdem: 5, categoria: 'power', desc: 'Casa 5 • 6ª corda', cordas: [null, null, null, 7, 7, 5] },
  { nome: 'B5', notaOrdem: 6, categoria: 'power', desc: 'Casa 2 • 5ª corda', cordas: [null, null, 4, 4, 2, null] },

  // Pentatônicas Maiores (C - D - E - F - G - A - B)
  {
    nome: 'Pentatônica C',
    notaOrdem: 0,
    categoria: 'pentatonica-maior',
    desc: 'Casas 5 e 8 • Tônica na casa 8',
    escala: [
      [5, 8],
      [5, 8],
      [5, 7],
      [5, 7],
      [5, 7],
      [5, 8]
    ]
  },
  {
    nome: 'Pentatônica D',
    notaOrdem: 1,
    categoria: 'pentatonica-maior',
    desc: 'Casas 7 e 10 • Tônica na casa 10',
    escala: [
      [7, 10],
      [7, 10],
      [7, 9],
      [7, 9],
      [7, 9],
      [7, 10]
    ]
  },
  {
    nome: 'Pentatônica E',
    notaOrdem: 2,
    categoria: 'pentatonica-maior',
    desc: 'Casas 9 e 12 • Tônica na casa 12',
    escala: [
      [9, 12],
      [9, 12],
      [9, 11],
      [9, 11],
      [9, 11],
      [9, 12]
    ]
  },
  {
    nome: 'Pentatônica F',
    notaOrdem: 3,
    categoria: 'pentatonica-maior',
    desc: 'Casas 10 e 13 • Tônica na casa 13',
    escala: [
      [10, 13],
      [10, 13],
      [10, 12],
      [10, 12],
      [10, 12],
      [10, 13]
    ]
  },
  {
    nome: 'Pentatônica G',
    notaOrdem: 4,
    categoria: 'pentatonica-maior',
    desc: 'Casas 12 e 15 • Tônica na casa 15',
    escala: [
      [12, 15],
      [12, 15],
      [12, 14],
      [12, 14],
      [12, 14],
      [12, 15]
    ]
  },
  {
    nome: 'Pentatônica A',
    notaOrdem: 5,
    categoria: 'pentatonica-maior',
    desc: 'Casas 2 e 5 • Tônica na casa 5',
    escala: [
      [2, 5],
      [2, 5],
      [2, 4],
      [2, 4],
      [2, 4],
      [2, 5]
    ]
  },
  {
    nome: 'Pentatônica B',
    notaOrdem: 6,
    categoria: 'pentatonica-maior',
    desc: 'Casas 4 e 7 • Tônica na casa 7',
    escala: [
      [4, 7],
      [4, 7],
      [4, 6],
      [4, 6],
      [4, 6],
      [4, 7]
    ]
  },

  // Pentatônicas Menores (Cm - Dm - Em - Fm - Gm - Am - Bm)
  {
    nome: 'Pentatônica Cm',
    notaOrdem: 0,
    categoria: 'pentatonica-menor',
    desc: 'Casas 8 e 11 • Tônica na casa 8',
    escala: [
      [8, 11],
      [8, 11],
      [8, 10],
      [8, 10],
      [8, 10],
      [8, 11]
    ]
  },
  {
    nome: 'Pentatônica Dm',
    notaOrdem: 1,
    categoria: 'pentatonica-menor',
    desc: 'Casas 10 e 13 • Tônica na casa 10',
    escala: [
      [10, 13],
      [10, 13],
      [10, 12],
      [10, 12],
      [10, 12],
      [10, 13]
    ]
  },
  {
    nome: 'Pentatônica Em',
    notaOrdem: 2,
    categoria: 'pentatonica-menor',
    desc: 'Casas 12 e 15 • Tônica na casa 12',
    escala: [
      [12, 15],
      [12, 15],
      [12, 14],
      [12, 14],
      [12, 14],
      [12, 15]
    ]
  },
  {
    nome: 'Pentatônica Fm',
    notaOrdem: 3,
    categoria: 'pentatonica-menor',
    desc: 'Casas 1 e 4 • Tônica na casa 1',
    escala: [
      [1, 4],
      [1, 4],
      [1, 3],
      [1, 3],
      [1, 3],
      [1, 4]
    ]
  },
  {
    nome: 'Pentatônica Gm',
    notaOrdem: 4,
    categoria: 'pentatonica-menor',
    desc: 'Casas 3 e 6 • Tônica na casa 3',
    escala: [
      [3, 6],
      [3, 6],
      [3, 5],
      [3, 5],
      [3, 5],
      [3, 6]
    ]
  },
  {
    nome: 'Pentatônica Am',
    notaOrdem: 5,
    categoria: 'pentatonica-menor',
    desc: 'Casas 5 e 8 • Tônica na casa 5',
    escala: [
      [5, 8],
      [5, 8],
      [5, 7],
      [5, 7],
      [5, 7],
      [5, 8]
    ]
  },
  {
    nome: 'Pentatônica Bm',
    notaOrdem: 6,
    categoria: 'pentatonica-menor',
    desc: 'Casas 7 e 10 • Tônica na casa 7',
    escala: [
      [7, 10],
      [7, 10],
      [7, 9],
      [7, 9],
      [7, 9],
      [7, 10]
    ]
  }
];

function obterListaPorCategoria(categoria) {
  const base =
    categoria === 'todos'
      ? CATALOGO_TREINO.filter((item) => item.categoria === 'maior' || item.categoria === 'menor')
      : CATALOGO_TREINO.filter((item) => item.categoria === categoria);

  return base.sort((a, b) => a.notaOrdem - b.notaOrdem);
}

function obterPestana(item) {
  if (!item || !item.cordas) return null;
  if (item.pestana) return item.pestana;

  if (!/pestana/i.test(item.desc || '')) return null;

  const casasValidas = item.cordas.filter((v) => typeof v === 'number' && v > 0);
  if (casasValidas.length < 2) return null;

  const casaBase = Math.min(...casasValidas);
  const indicesPestana = [];
  item.cordas.forEach((v, idx) => {
    if (v === casaBase) indicesPestana.push(idx);
  });

  if (indicesPestana.length < 2) return null;
  return {
    casa: casaBase,
    de: Math.min(...indicesPestana),
    ate: Math.max(...indicesPestana)
  };
}

let categoriaAtiva = 'todos';
let itensFiltrados = obterListaPorCategoria('todos');
let indiceAtual = 0;
let timerId = null;
let segundosRestantes = 5;
let somAtivo = true;
let modoAleatorio = false;
let diagramaOculto = false;

const itemNome = document.getElementById('item-nome');
const itemSubtitulo = document.getElementById('item-subtitulo');
const fretboardDiagram = document.getElementById('fretboard-diagram');
const fretboardOcultoAviso = document.getElementById('fretboard-oculto-aviso');
const acordeGiganteCifra = document.getElementById('acorde-gigante-cifra');
const acordeGiganteNome = document.getElementById('acorde-gigante-nome');
const gradeItens = document.getElementById('grade-itens');
const inputIntervalo = document.getElementById('input-intervalo');
const timerDisplay = document.getElementById('timer-display');
const btnTimerToggle = document.getElementById('btn-timer-toggle');
const btnSom = document.getElementById('btn-som');
const btnAleatorio = document.getElementById('btn-aleatorio');
const btnAjuda = document.getElementById('btn-ajuda');

function obterTempoManualSegundos() {
  const valor = Math.floor(Number(inputIntervalo.value));
  if (!Number.isFinite(valor) || valor < 1) return 5;
  return Math.min(300, valor);
}

function alternarSom() {
  somAtivo = !somAtivo;
  btnSom.textContent = somAtivo ? '🔊 Som: ON (M)' : '🔇 Som: OFF (M)';
  btnSom.classList.toggle('toggle-ativo', somAtivo);
  btnSom.classList.toggle('toggle-desativado', !somAtivo);

  if (somAtivo) {
    tocarAcordeOuEscala(itensFiltrados[indiceAtual]);
  }
}

function alternarModoAleatorio() {
  modoAleatorio = !modoAleatorio;
  btnAleatorio.textContent = modoAleatorio ? '🎲 Aleatório: ON (R)' : '🎲 Aleatório: OFF (R)';
  btnAleatorio.classList.toggle('toggle-ativo', modoAleatorio);
  btnAleatorio.classList.toggle('toggle-desativado', !modoAleatorio);
}

function alternarAjuda() {
  diagramaOculto = !diagramaOculto;
  fretboardDiagram.classList.toggle('oculto', diagramaOculto);
  fretboardOcultoAviso.classList.toggle('oculto', !diagramaOculto);
  btnAjuda.textContent = diagramaOculto ? '👁️ Mostrar Ajuda (H)' : '🙈 Esconder Ajuda (H)';
  btnAjuda.classList.toggle('ajuda-oculta', diagramaOculto);
  renderizarBraco();
}

function tocarAcordeOuEscala(item) {
  if (!item || !somAtivo) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const notas = [];
  if (item.cordas) {
    for (let c = 5; c >= 0; c--) {
      const casa = item.cordas[c];
      if (casa !== null && casa !== undefined) {
        notas.push(MIDI_CORDAS[c] + casa);
      }
    }
  } else if (item.escala) {
    for (let c = 5; c >= 0; c--) {
      for (const casa of item.escala[c]) {
        notas.push(MIDI_CORDAS[c] + casa);
      }
    }
  }

  const passoTempo = item.escala ? 0.14 : 0.04;
  notas.forEach((midi, idx) => {
    const inicio = audioCtx.currentTime + idx * passoTempo;
    const dur = item.escala ? 0.35 : 1.1;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = item.categoria === 'power' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, inicio);

    gain.gain.setValueAtTime(0.18, inicio);
    gain.gain.exponentialRampToValueAtTime(0.001, inicio + dur);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(inicio);
    osc.stop(inicio + dur);
  });
}

function renderizarBraco() {
  const item = itensFiltrados[indiceAtual];
  if (!item) return;

  itemNome.textContent = item.nome;
  if (diagramaOculto) {
    itemSubtitulo.textContent = 'Diagrama oculto';
  } else if (item.cordas) {
    const cifras = item.cordas.slice().reverse().map((v) => (v === null ? 'X' : v)).join(' ');
    itemSubtitulo.textContent = `${item.desc} • ${cifras}`;
  } else {
    itemSubtitulo.textContent = item.desc;
  }

  acordeGiganteCifra.textContent = item.nome;
  acordeGiganteCifra.classList.toggle('texto-longo', item.nome.length > 8);
  acordeGiganteNome.textContent = diagramaOculto ? '' : item.desc;
  acordeGiganteNome.classList.toggle('oculto', diagramaOculto);

  const pestana = obterPestana(item);
  const casasMarcadas = [3, 5, 7, 9, 12, 15];
  let html = '<div class="fb-grid">';

  for (let c = 0; c < 6; c++) {
    const casaAcorde = item.cordas ? item.cordas[c] : undefined;
    const casasEscala = item.escala ? item.escala[c] : [];
    const statusSolta = casaAcorde === null ? 'X' : casaAcorde === 0 ? 'O' : '';

    html += `<div class="fb-string-row">`;
    html += `<div class="fb-nut-cell"><span>${NOMES_CORDAS[c]}</span><small>${statusSolta}</small></div>`;

    for (let casa = 1; casa <= 15; casa++) {
      const naPestana = pestana && casa === pestana.casa && c >= pestana.de && c <= pestana.ate;
      const inicioPestana = naPestana && c === pestana.de;
      const alturaPestana = inicioPestana ? (pestana.ate - pestana.de) * 32 + 22 : 0;
      const ativo = !naPestana && (casaAcorde === casa || casasEscala.includes(casa));
      const inlay = c === 2 && casasMarcadas.includes(casa) ? '<span class="fb-inlay"></span>' : '';

      html += `
        <div class="fb-fret-cell">
          ${inlay}
          ${inicioPestana ? `<span class="fb-barre" style="height: ${alturaPestana}px;" title="Pestana na casa ${pestana.casa}">${pestana.casa}</span>` : ''}
          ${ativo ? `<span class="fb-dot">${casa}</span>` : ''}
        </div>
      `;
    }
    html += `</div>`;
  }

  html += '<div class="fb-fret-numbers"><span></span>';
  for (let casa = 1; casa <= 15; casa++) {
    html += `<span>${casa}</span>`;
  }
  html += '</div></div>';
  fretboardDiagram.innerHTML = html;

  gradeItens.innerHTML = itensFiltrados
    .map(
      (el, idx) => `
      <button type="button" class="item-chip ${idx === indiceAtual ? 'ativo' : ''}" onclick="selecionarItem(${idx})">
        <strong>${el.nome}</strong>
        ${diagramaOculto ? '' : `<small>${el.desc}</small>`}
      </button>
    `
    )
    .join('');
}

function selecionarItem(idx) {
  indiceAtual = idx;
  renderizarBraco();
  tocarAcordeOuEscala(itensFiltrados[indiceAtual]);
}

function proximoItemTreino() {
  if (itensFiltrados.length === 0) return;

  if (modoAleatorio) {
    if (itensFiltrados.length === 1) {
      indiceAtual = 0;
    } else {
      let novoIndice = indiceAtual;
      while (novoIndice === indiceAtual) {
        novoIndice = Math.floor(Math.random() * itensFiltrados.length);
      }
      indiceAtual = novoIndice;
    }
  } else {
    indiceAtual = (indiceAtual + 1) % itensFiltrados.length;
  }

  renderizarBraco();
  tocarAcordeOuEscala(itensFiltrados[indiceAtual]);
}

function alternarTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    btnTimerToggle.textContent = '▶ Iniciar Treino (Espaço)';
    return;
  }

  const tempoConfigurado = obterTempoManualSegundos();
  inputIntervalo.value = tempoConfigurado;
  segundosRestantes = tempoConfigurado;
  timerDisplay.textContent = `${segundosRestantes}s`;
  btnTimerToggle.textContent = '❚❚ Pausar Treino (Espaço)';

  if (modoAleatorio) {
    proximoItemTreino();
  } else {
    tocarAcordeOuEscala(itensFiltrados[indiceAtual]);
  }

  timerId = setInterval(() => {
    segundosRestantes--;
    if (segundosRestantes <= 0) {
      proximoItemTreino();
      segundosRestantes = obterTempoManualSegundos();
    }
    timerDisplay.textContent = `${segundosRestantes}s`;
  }, 1000);
}

document.querySelectorAll('.filtro-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filtro-btn').forEach((b) => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    categoriaAtiva = btn.dataset.cat;
    itensFiltrados = obterListaPorCategoria(categoriaAtiva);
    indiceAtual = 0;
    renderizarBraco();
  });
});

fretboardDiagram.addEventListener('click', () => tocarAcordeOuEscala(itensFiltrados[indiceAtual]));
btnSom.addEventListener('click', alternarSom);
btnAleatorio.addEventListener('click', alternarModoAleatorio);
btnAjuda.addEventListener('click', alternarAjuda);
btnTimerToggle.addEventListener('click', alternarTimer);

inputIntervalo.addEventListener('input', () => {
  if (inputIntervalo.value === '') return;
  const tempo = obterTempoManualSegundos();
  if (!timerId) {
    segundosRestantes = tempo;
    timerDisplay.textContent = `${segundosRestantes}s`;
  }
});

inputIntervalo.addEventListener('change', () => {
  const tempo = obterTempoManualSegundos();
  inputIntervalo.value = tempo;
  if (!timerId) {
    segundosRestantes = tempo;
    timerDisplay.textContent = `${segundosRestantes}s`;
  }
});

document.addEventListener('keydown', (e) => {
  if (document.activeElement === inputIntervalo) return;

  if (e.code === 'Space') {
    e.preventDefault();
    alternarTimer();
  } else if (e.key === 'h' || e.key === 'H') {
    alternarAjuda();
  } else if (e.key === 'm' || e.key === 'M') {
    alternarSom();
  } else if (e.key === 'r' || e.key === 'R') {
    alternarModoAleatorio();
  } else if (e.key >= '1' && e.key <= '9') {
    const idx = Number(e.key) - 1;
    if (itensFiltrados[idx]) selecionarItem(idx);
  }
});

renderizarBraco();