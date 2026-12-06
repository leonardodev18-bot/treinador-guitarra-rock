const repertorioSalvo = [];

function expandirSequenciaParaDuracao(blocosModelo, totalCompassosAlvo) {
  const resultado = [];
  let num = 1;

  while (resultado.length < totalCompassosAlvo) {
    for (let i = 0; i < blocosModelo.length && resultado.length < totalCompassosAlvo; i++) {
      const modelo = blocosModelo[i];
      const ehInicioCiclo = resultado.length === 0;
      resultado.push({
        numero: num++,
        secao: ehInicioCiclo
          ? modelo.secao || 'Estrofe 1 (Voz)'
          : modelo.secao && resultado.length < blocosModelo.length
          ? modelo.secao
          : '',
        acorde: modelo.acorde,
        palmMute: Boolean(modelo.palmMute),
        passos: modelo.passos.map((p) => ({ ...p }))
      });
    }
  }

  return resultado;
}

class RepertorioModel {
  static formatarDuracao(segundos) {
    const total = Number(segundos) || 0;
    const min = Math.floor(total / 60);
    const seg = String(total % 60).padStart(2, '0');
    return `${min}:${seg}`;
  }

  static async buscarClipesYouTubeDinamico(titulo = '', artista = '') {
    const queryBase = `${artista} ${titulo}`.trim();
    if (!queryBase) return [];

    const idsEncontrados = [];
    const adicionarIds = (lista = []) => {
      for (const id of lista) {
        if (typeof id === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(id) && !idsEncontrados.includes(id)) {
          idsEncontrados.push(id);
        }
      }
    };

    const apiKey = process.env.YOUTUBE_API_KEY;
    if (apiKey) {
      try {
        const urlApi = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=5&q=${encodeURIComponent(
          `${queryBase} official audio`
        )}&key=${encodeURIComponent(apiKey)}`;
        const resp = await fetch(urlApi);
        if (resp.ok) {
          const json = await resp.json();
          adicionarIds((json.items || []).map((item) => item?.id?.videoId));
        }
      } catch (_) {}
    }

    if (idsEncontrados.length < 4) {
      const consultas = [
        `${queryBase} official audio`,
        `${queryBase} topic`,
        `${queryBase} lyrics`
      ];
      for (const q of consultas) {
        if (idsEncontrados.length >= 6) break;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        try {
          const urlYt = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
          const resp = await fetch(urlYt, {
            signal: controller.signal,
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
              'Accept-Language': 'en-US,en;q=0.9'
            }
          });
          clearTimeout(timer);
          if (resp.ok) {
            const html = await resp.text();
            const matches = [...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map((m) => m[1]);
            adicionarIds(matches);
          }
        } catch (_) {
          clearTimeout(timer);
        }
      }
    }

    if (idsEncontrados.length === 0) {
      const endpointsAlternativos = [
        `https://pipedapi.kavin.rocks/search?q=${encodeURIComponent(`${queryBase} audio`)}&filter=videos`,
        `https://vid.puffyan.us/api/v1/search?q=${encodeURIComponent(`${queryBase} audio`)}&type=video`
      ];

      for (const endpoint of endpointsAlternativos) {
        if (idsEncontrados.length > 0) break;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3000);
        try {
          const resp = await fetch(endpoint, { signal: controller.signal });
          clearTimeout(timer);
          if (resp.ok) {
            const data = await resp.json();
            const itens = Array.isArray(data) ? data : data.items || [];
            const ids = itens.map((item) => {
              if (item.videoId) return item.videoId;
              if (typeof item.url === 'string') {
                const m = item.url.match(/v=([a-zA-Z0-9_-]{11})/);
                return m ? m[1] : null;
              }
              return null;
            });
            adicionarIds(ids);
          }
        } catch (_) {
          clearTimeout(timer);
        }
      }
    }

    return idsEncontrados.slice(0, 6);
  }

  static async rastrearInicioPelaVoz(titulo = '', artista = '') {
    if (!titulo) return { vocalStartSec: null, linhas: [] };

    const parsearLrc = (syncedLyrics = '') => {
      const linhas = [];
      const regex = /\[(\d{2}):(\d{2}(?:\.\d{1,3})?)\](.*)/;

      syncedLyrics.split('\n').forEach((linha) => {
        const m = linha.match(regex);
        if (m) {
          const seg = Number(m[1]) * 60 + Number(m[2]);
          const texto = m[3].trim();
          if (texto && !/^[\[(♪♫\-–—.\s]+[\])♪♫\-–—.\s]*$/.test(texto)) {
            linhas.push({ tempoSeg: seg, texto });
          }
        }
      });

      return linhas;
    };

    const consultar = async (url) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      try {
        const resp = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (!resp.ok) return null;
        return await resp.json();
      } catch (_) {
        clearTimeout(timer);
        return null;
      }
    };

    const direto = await consultar(
      `https://lrclib.net/api/get?track_name=${encodeURIComponent(titulo)}&artist_name=${encodeURIComponent(artista)}`
    );

    if (direto && direto.syncedLyrics) {
      const linhas = parsearLrc(direto.syncedLyrics);
      if (linhas.length > 0) {
        return { vocalStartSec: linhas[0].tempoSeg, linhas };
      }
    }

    const busca = await consultar(
      `https://lrclib.net/api/search?q=${encodeURIComponent(`${artista} ${titulo}`.trim())}`
    );

    if (Array.isArray(busca)) {
      const comSync = busca.find((item) => item && item.syncedLyrics);
      if (comSync) {
        const linhas = parsearLrc(comSync.syncedLyrics);
        if (linhas.length > 0) {
          return { vocalStartSec: linhas[0].tempoSeg, linhas };
        }
      }
    }

    return { vocalStartSec: null, linhas: [] };
  }

  static async gerarTablaturaCompletaDinamica(titulo = '', artista = '', bpm = 120, duracaoSeg = 210) {
    const andamento = Number(bpm) || 120;
    const duracaoTotal = Math.max(60, Number(duracaoSeg) || 210);
    const segPorCompasso = (60 / andamento) * 4;

    const [{ vocalStartSec, linhas: letrasLrc }, youtubeIds] = await Promise.all([
      this.rastrearInicioPelaVoz(titulo, artista),
      this.buscarClipesYouTubeDinamico(titulo, artista)
    ]);

    const inicioVozSeg = vocalStartSec !== null ? vocalStartSec : 0;
    const duracaoRestante = Math.max(30, duracaoTotal - inicioVozSeg);
    const totalCompassos = Math.max(16, Math.ceil(duracaoRestante / segPorCompasso));

    const progressao = [
      { acorde: 'Em', cordas: [0, 0, 0, 2, 2, 0] },
      { acorde: 'C', cordas: [0, 1, 0, 2, 3, null] },
      { acorde: 'G', cordas: [3, 0, 0, 0, 2, 3] },
      { acorde: 'D', cordas: [2, 3, 2, 0, null, null] }
    ];

    const base = [];
    for (let i = 0; i < totalCompassos; i++) {
      const itemAcorde = progressao[i % progressao.length];
      let palavras = [];

      if (letrasLrc.length > 0) {
        const tempoNoAudio = inicioVozSeg + i * segPorCompasso;
        const linhaEncontrada = letrasLrc.find(
          (l) =>
            l.tempoSeg >= tempoNoAudio - segPorCompasso * 0.45 &&
            l.tempoSeg < tempoNoAudio + segPorCompasso * 0.55
        );
        if (linhaEncontrada) {
          palavras = linhaEncontrada.texto.split(/\s+/).slice(0, 4);
        }
      }

      let secao = '';
      if (i === 0) secao = 'Estrofe 1 (Início na Voz)';
      else if (i === Math.floor(totalCompassos * 0.35)) secao = 'Refrão';
      else if (i === Math.floor(totalCompassos * 0.65)) secao = 'Solo / Ponte';
      else if (i === Math.floor(totalCompassos * 0.85)) secao = 'Outro';

      base.push({
        numero: i + 1,
        secao,
        acorde: itemAcorde.acorde,
        passos: [0, 1, 2, 3].map((beatIdx) => ({
          cordas: itemAcorde.cordas,
          duracao: 1,
          letra: palavras[beatIdx] || ''
        }))
      });
    }

    const soloModelo = [
      {
        secao: 'Solo (Pentatônica Em)',
        acorde: 'Em',
        passos: [
          { cordas: [12, null, null, null, null, null], duracao: 1, letra: '(Solo)' },
          { cordas: [15, null, null, null, null, null], duracao: 1 },
          { cordas: [null, 12, null, null, null, null], duracao: 1 },
          { cordas: [null, 15, null, null, null, null], duracao: 1 }
        ]
      },
      {
        acorde: 'G -> D',
        passos: [
          { cordas: [null, null, 12, null, null, null], duracao: 1 },
          { cordas: [null, null, 14, null, null, null], duracao: 1 },
          { cordas: [null, null, null, 14, null, null], duracao: 2 }
        ]
      }
    ];

    return {
      origemGuia: 'api-dinamica',
      bpm: andamento,
      afinacao: 'E A D G B E (Padrão)',
      youtubeId: youtubeIds[0] || null,
      youtubeCandidates: youtubeIds,
      videoStartOffset: Number(inicioVozSeg.toFixed(2)),
      vocalStartSec,
      firstVocalBeat: 0,
      acordes: ['Em', 'C', 'G', 'D'],
      ritmo: ['D', 'D', 'U', 'U', 'D', 'U'],
      trilhas: {
        base,
        solo: expandirSequenciaParaDuracao(soloModelo, totalCompassos)
      }
    };
  }

  static async buscarMusicas(termo = 'Smells Like Teen Spirit Nirvana') {
    const queryLimpa = termo.trim() || 'Smells Like Teen Spirit Nirvana';

    try {
      const url = `https://api.deezer.com/search?q=${encodeURIComponent(queryLimpa)}&limit=12`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('Falha na API do Deezer');

      const json = await resp.json();
      if (json.data && json.data.length > 0) {
        return json.data.map((item) => ({
          id: String(item.id),
          fonte: 'deezer',
          titulo: item.title,
          artista: item.artist?.name || 'Desconhecido',
          album: item.album?.title || '',
          capa: item.album?.cover_medium || '',
          duracao: this.formatarDuracao(item.duration),
          duracaoSegundos: Number(item.duration) || 210,
          previewUrl: item.preview || ''
        }));
      }
    } catch (_) {}

    const urlItunes = `https://itunes.apple.com/search?term=${encodeURIComponent(queryLimpa)}&media=music&entity=song&limit=12`;
    const respItunes = await fetch(urlItunes);
    const jsonItunes = await respItunes.json();

    return (jsonItunes.results || []).map((item) => {
      const segs = Math.round((item.trackTimeMillis || 0) / 1000) || 210;
      return {
        id: String(item.trackId),
        fonte: 'itunes',
        titulo: item.trackName,
        artista: item.artistName,
        album: item.collectionName || '',
        capa: item.artworkUrl100 ? item.artworkUrl100.replace('100x100', '300x300') : '',
        duracao: this.formatarDuracao(segs),
        duracaoSegundos: segs,
        previewUrl: item.previewUrl || ''
      };
    });
  }

  static async obterDetalhesFaixa(id, fonte = 'deezer', titulo = '', artista = '', duracaoSeg = 210) {
    let bpmApi = null;
    let duracaoReal = Number(duracaoSeg) || 210;

    if (fonte === 'deezer') {
      try {
        const resp = await fetch(`https://api.deezer.com/track/${encodeURIComponent(id)}`);
        if (resp.ok) {
          const track = await resp.json();
          if (!track.error) {
            bpmApi = track.bpm && track.bpm > 0 ? Math.round(track.bpm) : null;
            titulo = titulo || track.title;
            artista = artista || track.artist?.name || '';
            if (track.duration) duracaoReal = Number(track.duration);
          }
        }
      } catch (_) {}
    }

    const tab = await this.gerarTablaturaCompletaDinamica(titulo, artista, bpmApi, duracaoReal);

    return {
      id,
      fonte,
      ...tab
    };
  }

  static listarRepertorio() {
    return repertorioSalvo;
  }

  static salvarMusica(musica) {
    const existente = repertorioSalvo.find((m) => m.id === String(musica.id));
    if (existente) return repertorioSalvo;

    repertorioSalvo.unshift({
      id: String(musica.id),
      fonte: musica.fonte || 'deezer',
      titulo: musica.titulo,
      artista: musica.artista,
      bpm: musica.bpm || null,
      acordes: Array.isArray(musica.acordes) ? musica.acordes : [],
      status: 'Estudando'
    });

    return repertorioSalvo;
  }

  static alternarStatus(id) {
    const item = repertorioSalvo.find((m) => m.id === String(id));
    if (item) {
      item.status = item.status === 'Estudando' ? 'Dominada' : 'Estudando';
    }
    return repertorioSalvo;
  }

  static removerMusica(id) {
    const idx = repertorioSalvo.findIndex((m) => m.id === String(id));
    if (idx !== -1) {
      repertorioSalvo.splice(idx, 1);
    }
    return repertorioSalvo;
  }
}

module.exports = RepertorioModel;
