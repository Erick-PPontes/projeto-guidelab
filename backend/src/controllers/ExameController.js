const Exame = require('../models/Exame')
const ExameRecomendado = require('../models/ExameRecomendado')
const Categoria = require('../models/Categoria')
const { Op } = require('sequelize')
const { calcularFichaUnificada } = require('../services/fichaService')

const normalizarTexto = (texto = '') =>
  String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const listar = async (req, res) => {
  const { busca } = req.query
  try {
    const exames = await Exame.findAll({
      include: [{ model: Categoria, as: 'categoria' }],
      order: [['nome', 'ASC']]
    })

    if (busca && String(busca).trim()) {
      const termo = normalizarTexto(busca)
      const filtrados = exames.filter((exame) => {
        const campos = [
          exame.nome,
          exame.sinonimos,
          exame.descricao,
          exame.categoria ? exame.categoria.nome : ''
        ]
        return campos.some((campo) => normalizarTexto(campo).includes(termo))
      })
      return res.json(filtrados)
    }

    res.json(exames)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao buscar exames' })
  }
}

const buscarPorId = async (req, res) => {
  const { id } = req.params
  try {
    const exame = await Exame.findByPk(id, {
      include: [{ model: Categoria, as: 'categoria' }]
    })
    if (!exame) {
      return res.status(404).json({ erro: 'Exame não encontrado' })
    }
    res.json(exame)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao buscar exame' })
  }
}

const listarPorCategoria = async (req, res) => {
  const { categoria_id } = req.params
  try {
    const exames = await Exame.findAll({
      where: { categoria_id },
      include: [{ model: Categoria, as: 'categoria' }]
    })
    res.json(exames)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao buscar exames da categoria' })
  }
}

const recomendados = async (req, res) => {
  const { sexo, idade, categoria_id, categorias } = req.query
  try {
    const where = {}
    if (sexo) {
      where.sexo = [sexo, 'ambos']
    }

    if (idade !== undefined && idade !== '') {
      const idadeNum = Number(idade)
      if (Number.isNaN(idadeNum) || idadeNum < 0 || idadeNum > 120) {
        return res.status(400).json({ erro: 'Idade inválida' })
      }
      where.idade_min = { [Op.lte]: idadeNum }
      where.idade_max = { [Op.gte]: idadeNum }
    }

    const whereExame = {}
    if (categorias) {
      const ids = String(categorias)
        .split(',')
        .map(Number)
        .filter((n) => !Number.isNaN(n))
      if (ids.length > 0) {
        whereExame.categoria_id = { [Op.in]: ids }
      }
    } else if (categoria_id) {
      const catId = Number(categoria_id)
      if (!Number.isNaN(catId)) {
        whereExame.categoria_id = catId
      }
    }

    const temFiltroExame = Object.keys(whereExame).length > 0

    const recomendacoes = await ExameRecomendado.findAll({
      where,
      include: [{
        model: Exame,
        as: 'exame',
        required: temFiltroExame,
        where: temFiltroExame ? whereExame : undefined,
        include: [{ model: Categoria, as: 'categoria' }]
      }]
    })

    res.json(recomendacoes)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao buscar recomendações' })
  }
}

const gerarFichaUnificada = async (req, res) => {
  const { exameIds } = req.body

  if (!Array.isArray(exameIds) || exameIds.length === 0) {
    return res.status(400).json({ erro: 'Informe ao menos um exame para gerar a ficha unificada' })
  }

  const ids = exameIds.map(Number).filter((n) => !Number.isNaN(n))
  if (ids.length === 0) {
    return res.status(400).json({ erro: 'IDs de exames inválidos' })
  }

  try {
    const exames = await Exame.findAll({
      where: { id: { [Op.in]: ids } },
      include: [{ model: Categoria, as: 'categoria' }]
    })

    if (exames.length === 0) {
      return res.status(404).json({ erro: 'Nenhum exame encontrado para os IDs informados' })
    }

    const ficha = calcularFichaUnificada(exames.map((e) => e.toJSON()))
    res.json(ficha)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao gerar ficha unificada' })
  }
}

const criar = async (req, res) => {
  const {
    nome,
    sinonimos,
    descricao,
    jejum,
    jejum_horas,
    preparo,
    restricoes,
    tempo_resultado,
    prazo_dias_uteis,
    laboratorio_apoio,
    categoria_id
  } = req.body

  if (!nome || !categoria_id) {
    return res.status(400).json({ erro: 'Nome e categoria_id são obrigatórios' })
  }

  const horasJejum = jejum_horas !== undefined ? Number(jejum_horas) : (jejum ? 8 : 0)
  if (Number.isNaN(horasJejum) || horasJejum < 0) {
    return res.status(400).json({ erro: 'jejum_horas deve ser um número igual ou maior que zero' })
  }

  const prazoDias = prazo_dias_uteis !== undefined ? Number(prazo_dias_uteis) : 1
  if (Number.isNaN(prazoDias) || prazoDias < 1) {
    return res.status(400).json({ erro: 'prazo_dias_uteis deve ser um número maior que zero' })
  }

  try {
    const exame = await Exame.create({
      nome: nome.trim(),
      sinonimos: sinonimos || '',
      descricao,
      jejum: horasJejum > 0 || Boolean(jejum),
      jejum_horas: horasJejum,
      preparo,
      restricoes,
      tempo_resultado: tempo_resultado || `${prazoDias} ${prazoDias === 1 ? 'dia útil' : 'dias úteis'}`,
      prazo_dias_uteis: prazoDias,
      laboratorio_apoio: Boolean(laboratorio_apoio),
      categoria_id
    })
    res.status(201).json(exame)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao criar exame' })
  }
}

const atualizar = async (req, res) => {
  const { id } = req.params
  const {
    nome,
    sinonimos,
    descricao,
    jejum,
    jejum_horas,
    preparo,
    restricoes,
    tempo_resultado,
    prazo_dias_uteis,
    laboratorio_apoio,
    categoria_id
  } = req.body

  const dadosAtualizacao = {}
  if (nome !== undefined) dadosAtualizacao.nome = nome.trim()
  if (sinonimos !== undefined) dadosAtualizacao.sinonimos = sinonimos
  if (descricao !== undefined) dadosAtualizacao.descricao = descricao
  if (jejum !== undefined) dadosAtualizacao.jejum = Boolean(jejum)
  if (jejum_horas !== undefined) {
    const horas = Number(jejum_horas)
    if (Number.isNaN(horas) || horas < 0) {
      return res.status(400).json({ erro: 'jejum_horas inválido' })
    }
    dadosAtualizacao.jejum_horas = horas
    dadosAtualizacao.jejum = horas > 0
  }
  if (preparo !== undefined) dadosAtualizacao.preparo = preparo
  if (restricoes !== undefined) dadosAtualizacao.restricoes = restricoes
  if (tempo_resultado !== undefined) dadosAtualizacao.tempo_resultado = tempo_resultado
  if (prazo_dias_uteis !== undefined) {
    const prazo = Number(prazo_dias_uteis)
    if (Number.isNaN(prazo) || prazo < 1) {
      return res.status(400).json({ erro: 'prazo_dias_uteis inválido' })
    }
    dadosAtualizacao.prazo_dias_uteis = prazo
  }
  if (laboratorio_apoio !== undefined) dadosAtualizacao.laboratorio_apoio = Boolean(laboratorio_apoio)
  if (categoria_id !== undefined) dadosAtualizacao.categoria_id = categoria_id

  if (Object.keys(dadosAtualizacao).length === 0) {
    return res.status(400).json({ erro: 'Nenhum campo válido informado para atualização' })
  }

  try {
    const [atualizados] = await Exame.update(dadosAtualizacao, { where: { id } })
    if (atualizados === 0) {
      return res.status(404).json({ erro: 'Exame não encontrado' })
    }
    res.json({ mensagem: 'Exame atualizado!' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao atualizar exame' })
  }
}

const deletar = async (req, res) => {
  const { id } = req.params
  try {
    const deletados = await Exame.destroy({ where: { id } })
    if (deletados === 0) {
      return res.status(404).json({ erro: 'Exame não encontrado' })
    }
    res.json({ mensagem: 'Exame deletado!' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao deletar exame' })
  }
}

module.exports = {
  listar,
  buscarPorId,
  listarPorCategoria,
  recomendados,
  gerarFichaUnificada,
  criar,
  atualizar,
  deletar
}