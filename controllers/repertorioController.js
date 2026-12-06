const RepertorioModel = require('../models/repertorioModel');

class RepertorioController {
  static exibirPagina(req, res) {
    const repertorio = RepertorioModel.listarRepertorio();
    res.render('repertorio', { repertorio });
  }

  static async buscar(req, res) {
    try {
      const termo = req.query.q || 'Smells Like Teen Spirit Nirvana';
      const resultados = await RepertorioModel.buscarMusicas(termo);
      res.json(resultados);
    } catch (erro) {
      res.status(500).json({ erro: 'Erro ao buscar musicas na API.' });
    }
  }

  static async detalhes(req, res) {
    try {
      const { id } = req.params;
      const { fonte, titulo, artista, duracaoSeg } = req.query;
      const detalhes = await RepertorioModel.obterDetalhesFaixa(
        id,
        fonte || 'deezer',
        titulo || '',
        artista || '',
        Number(duracaoSeg) || 210
      );
      res.json(detalhes);
    } catch (erro) {
      res.status(500).json({ erro: 'Erro ao gerar detalhes e tablatura da faixa.' });
    }
  }

  static salvar(req, res) {
    const listaAtualizada = RepertorioModel.salvarMusica(req.body);
    res.json(listaAtualizada);
  }

  static alternarStatus(req, res) {
    const listaAtualizada = RepertorioModel.alternarStatus(req.params.id);
    res.json(listaAtualizada);
  }

  static remover(req, res) {
    const listaAtualizada = RepertorioModel.removerMusica(req.params.id);
    res.json(listaAtualizada);
  }
}

module.exports = RepertorioController;
