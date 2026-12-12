const Exame = require('../models/Exame')
const ExameRecomendado = require('../models/ExameRecomendado')
const Categoria = require('../models/Categoria')
const { Op } = require('sequelize')

const listar = async (req, res) => {
  try {
    const exames = await Exame.findAll({
      include: [{ model: Categoria, as: 'categoria' }]
    })
    res.json(exames)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao buscar exames' })
  }
}

const listarPorCategoria = async (req, res) => {
  const { categoria_id } = req.params
  try {
    const exames = await Exame.findAll({ where: { categoria_id } })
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

const criar = async (req, res) => {
  const { nome, descricao, jejum, preparo, tempo_resultado, categoria_id } = req.body

  if (!nome || !categoria_id) {
    return res.status(400).json({ erro: 'Nome e categoria_id são obrigatórios' })
  }

  try {
    const exame = await Exame.create({
      nome: nome.trim(),
      descricao,
      jejum: Boolean(jejum),
      preparo,
      tempo_resultado,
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
  const { nome, descricao, jejum, preparo, tempo_resultado, categoria_id } = req.body

  const dadosAtualizacao = {}
  if (nome !== undefined) dadosAtualizacao.nome = nome.trim()
  if (descricao !== undefined) dadosAtualizacao.descricao = descricao
  if (jejum !== undefined) dadosAtualizacao.jejum = Boolean(jejum)
  if (preparo !== undefined) dadosAtualizacao.preparo = preparo
  if (tempo_resultado !== undefined) dadosAtualizacao.tempo_resultado = tempo_resultado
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

module.exports = { listar, listarPorCategoria, recomendados, criar, atualizar, deletar }