document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'rock_repertorio_songsterr_v1';

  const formBusca = document.getElementById('form-busca');
  const inputBusca = document.getElementById('input-busca');
  const linkSongsterrDireto = document.getElementById('link-songsterr-direto');
  const blocoResultados = document.getElementById('bloco-resultados');
  const tituloResultados = document.getElementById('titulo-resultados');
  const linkBannerSongsterr = document.getElementById('link-banner-songsterr');
  const gridResultados = document.getElementById('grid-resultados');
  const listaSalva = document.getElementById('lista-salva');
  const contadorSalvas = document.getElementById('contador-salvas');

  let filtroStatus = 'todos';
  let repertorioSalvo = carregarRepertorio();

  function escaparHtml(texto) {
    return String(texto || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function gerarUrlSongsterr(termo) {
    const limpo = String(termo || '').trim();
    if (!limpo) return 'https://www.songsterr.com/';
    return `https://www.songsterr.com/?pattern=${encodeURIComponent(limpo)}`;
  }

  function carregarRepertorio() {
    try {
      const bruto = localStorage.getItem(STORAGE_KEY);
      const dados = bruto ? JSON.parse(bruto) : [];
      return Array.isArray(dados) ? dados : [];
    } catch {
      return [];
    }
  }

  function salvarRepertorio() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(repertorioSalvo));
    renderizarRepertorioSalvo();
  }

  function adicionarAoRepertorio(item) {
    const jaExiste = repertorioSalvo.some(
      (m) => m.titulo.toLowerCase() === item.titulo.toLowerCase() && m.artista.toLowerCase() === item.artista.toLowerCase()
    );

    if (jaExiste) return;

    repertorioSalvo.unshift({
      id: item.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      titulo: item.titulo,
      artista: item.artista,
      capa: item.capa || '',
      songsterrUrl: item.songsterrUrl || gerarUrlSongsterr(`${item.artista} ${item.titulo}`),
      status: 'Praticando'
    });

    salvarRepertorio();
  }

  function alternarStatusMusica(id) {
    repertorioSalvo = repertorioSalvo.map((m) =>
      m.id === id ? { ...m, status: m.status === 'Dominada' ? 'Praticando' : 'Dominada' } : m
    );
    salvarRepertorio();
  }

  function editarLinkSongsterr(id) {
    const musica = repertorioSalvo.find((m) => m.id === id);
    if (!musica) return;

    const novoLink = window.prompt(
      `Cole o link direto da tablatura no Songsterr para "${musica.titulo}":`,
      musica.songsterrUrl
    );

    if (novoLink && novoLink.trim()) {
      musica.songsterrUrl = novoLink.trim();
      salvarRepertorio();
    }
  }

  function removerDoRepertorio(id) {
    repertorioSalvo = repertorioSalvo.filter((m) => m.id !== id);
    salvarRepertorio();
  }

  function renderizarRepertorioSalvo() {
    const filtradas =
      filtroStatus === 'todos'
        ? repertorioSalvo
        : repertorioSalvo.filter((m) => m.status === filtroStatus);

    contadorSalvas.textContent = `${repertorioSalvo.length} ${repertorioSalvo.length === 1 ? 'música' : 'músicas'}`;

    if (filtradas.length === 0) {
      listaSalva.innerHTML = `
        <p class="subtitulo">
          ${repertorioSalvo.length === 0
          ? 'Nenhuma música salva ainda. Busque uma faixa acima para abrir no Songsterr e salvar aqui.'
          : 'Nenhuma música encontrada neste filtro.'
        }
        </p>
      `;
      return;
    }

    listaSalva.innerHTML = filtradas
      .map(
        (m) => `
        <div class="item-salvo">
          <div class="musica-cabecalho">
            ${m.capa ? `<img src="${escaparHtml(m.capa)}" alt="${escaparHtml(m.titulo)}" />` : ''}
            <div class="musica-dados">
              <h3>${escaparHtml(m.titulo)}</h3>
              <p>${escaparHtml(m.artista)}</p>
            </div>
          </div>

          <div class="item-salvo-acoes">
            <button
              type="button"
              class="status-tag ${m.status === 'Dominada' ? 'dominada' : ''}"
              data-action="status"
              data-id="${escaparHtml(m.id)}"
              title="Clique para alternar entre Praticando e Dominada"
            >
              ${escaparHtml(m.status)}
            </button>

            <a
              href="${escaparHtml(m.songsterrUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-primario btn-compacto"
            >
              🎸 Abrir no Songsterr ↗
            </a>

            <button
              type="button"
              class="btn-secundario btn-compacto"
              data-action="editar-link"
              data-id="${escaparHtml(m.id)}"
              title="Fixar link exato da tablatura no Songsterr"
            >
              🔗 Link
            </button>

            <button
              type="button"
              class="btn-secundario btn-mini"
              data-action="remover"
              data-id="${escaparHtml(m.id)}"
              title="Remover do repertório"
            >
              ✕
            </button>
          </div>
        </div>
      `
      )
      .join('');
  }

  async function buscarMusicas(termo) {
    const query = termo.trim();
    if (!query) return;

    const urlBuscaSongsterr = gerarUrlSongsterr(query);
    linkSongsterrDireto.href = urlBuscaSongsterr;
    linkBannerSongsterr.href = urlBuscaSongsterr;
    linkBannerSongsterr.textContent = `🎸 Abrir "${query}" no Songsterr ↗`;
    tituloResultados.textContent = `Resultados para "${query}"`;

    blocoResultados.classList.remove('oculto');
    gridResultados.innerHTML = '<p class="subtitulo">Buscando músicas...</p>';

    try {
      const resposta = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=12`
      );
      if (!resposta.ok) throw new Error('Falha na busca');

      const dados = await resposta.json();
      const resultados = Array.isArray(dados.results) ? dados.results : [];

      if (resultados.length === 0) {
        gridResultados.innerHTML = `
          <div class="musica-card">
            <div class="musica-dados">
              <h3>${escaparHtml(query)}</h3>
              <p>Clique abaixo para pesquisar diretamente no Songsterr</p>
            </div>
            <div class="musica-acoes">
              <a href="${escaparHtml(urlBuscaSongsterr)}" target="_blank" rel="noopener noreferrer" class="btn-primario">
                🎸 Abrir no Songsterr ↗
              </a>
            </div>
          </div>
        `;
        return;
      }

      gridResultados.innerHTML = resultados
        .map((faixa) => {
          const titulo = faixa.trackName || query;
          const artista = faixa.artistName || 'Artista';
          const capa = (faixa.artworkUrl100 || '').replace('100x100bb', '200x200bb');
          const songsterrUrl = gerarUrlSongsterr(`${artista} ${titulo}`);
          const jaSalva = repertorioSalvo.some(
            (m) => m.titulo.toLowerCase() === titulo.toLowerCase() && m.artista.toLowerCase() === artista.toLowerCase()
          );

          return `
            <article class="musica-card">
              <div class="musica-cabecalho">
                ${capa ? `<img src="${escaparHtml(capa)}" alt="${escaparHtml(titulo)}" loading="lazy" />` : ''}
                <div class="musica-dados">
                  <h3 title="${escaparHtml(titulo)}">${escaparHtml(titulo)}</h3>
                  <p title="${escaparHtml(artista)}">${escaparHtml(artista)}</p>
                </div>
              </div>

              <div class="musica-acoes">
                <a
                  href="${escaparHtml(songsterrUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-primario btn-compacto"
                >
                  🎸 Abrir no Songsterr ↗
                </a>

                <button
                  type="button"
                  class="btn-secundario btn-compacto btn-salvar-card"
                  data-id="${escaparHtml(faixa.trackId || '')}"
                  data-titulo="${escaparHtml(titulo)}"
                  data-artista="${escaparHtml(artista)}"
                  data-capa="${escaparHtml(capa)}"
                  data-url="${escaparHtml(songsterrUrl)}"
                  ${jaSalva ? 'disabled' : ''}
                >
                  ${jaSalva ? '✓ Salva' : '+ Salvar'}
                </button>
              </div>
            </article>
          `;
        })
        .join('');
    } catch {
      gridResultados.innerHTML = `
        <div class="musica-card">
          <div class="musica-dados">
            <h3>${escaparHtml(query)}</h3>
            <p>Não foi possível carregar capas agora, mas você pode abrir direto no Songsterr:</p>
          </div>
          <div class="musica-acoes">
            <a href="${escaparHtml(urlBuscaSongsterr)}" target="_blank" rel="noopener noreferrer" class="btn-primario">
              🎸 Abrir no Songsterr ↗
            </a>
          </div>
        </div>
      `;
    }
  }

  inputBusca.addEventListener('input', () => {
    linkSongsterrDireto.href = gerarUrlSongsterr(inputBusca.value);
  });

  formBusca.addEventListener('submit', (e) => {
    e.preventDefault();
    buscarMusicas(inputBusca.value);
  });

  gridResultados.addEventListener('click', (e) => {
    const btnSalvar = e.target.closest('.btn-salvar-card');
    if (!btnSalvar) return;

    adicionarAoRepertorio({
      id: btnSalvar.dataset.id,
      titulo: btnSalvar.dataset.titulo,
      artista: btnSalvar.dataset.artista,
      capa: btnSalvar.dataset.capa,
      songsterrUrl: btnSalvar.dataset.url
    });

    btnSalvar.textContent = '✓ Salva';
    btnSalvar.disabled = true;
  });

  listaSalva.addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-action]');
    if (!alvo) return;

    const { action, id } = alvo.dataset;
    if (action === 'status') alternarStatusMusica(id);
    else if (action === 'editar-link') editarLinkSongsterr(id);
    else if (action === 'remover') removerDoRepertorio(id);
  });

  document.querySelectorAll('#filtros-repertorio .filtro-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#filtros-repertorio .filtro-btn').forEach((b) => b.classList.remove('ativo'));
      btn.classList.add('ativo');
      filtroStatus = btn.dataset.status;
      renderizarRepertorioSalvo();
    });
  });

  renderizarRepertorioSalvo();
});