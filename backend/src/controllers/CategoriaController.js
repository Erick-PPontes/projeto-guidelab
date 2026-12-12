const Categoria = require('../models/Categoria')

const listar = async (req, res) => {
  try {
    const categorias = await Categoria.findAll()
    res.json(categorias)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao buscar categorias' })
  }
}

const criar = async (req, res) => {
  const { nome, descricao } = req.body

  if (!nome || !nome.trim()) {
    return res.status(400).json({ erro: 'Nome da categoria é obrigatório' })
  }

  try {
    const categoria = await Categoria.create({ nome: nome.trim(), descricao })
    res.status(201).json(categoria)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao criar categoria' })
  }
}

const atualizar = async (req, res) => {
  const { id } = req.params
  const { nome, descricao } = req.body

  const dados = {}
  if (nome !== undefined) dados.nome = nome.trim()
  if (descricao !== undefined) dados.descricao = descricao

  if (Object.keys(dados).length === 0) {
    return res.status(400).json({ erro: 'Nenhum campo válido informado para atualização' })
  }

  try {
    const [atualizados] = await Categoria.update(dados, { where: { id } })
    if (atualizados === 0) {
      return res.status(404).json({ erro: 'Categoria não encontrada' })
    }
    res.json({ mensagem: 'Categoria atualizada!' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao atualizar categoria' })
  }
}

const deletar = async (req, res) => {
  const { id } = req.params
  try {
    const deletados = await Categoria.destroy({ where: { id } })
    if (deletados === 0) {
      return res.status(404).json({ erro: 'Categoria não encontrada' })
    }
    res.json({ mensagem: 'Categoria deletada!' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao deletar categoria' })
  }
}

module.exports = { listar, criar, atualizar, deletar }