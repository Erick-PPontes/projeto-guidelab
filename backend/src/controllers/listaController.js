const ListaSalva = require('../models/ListaSalva')

const salvar = async (req, res) => {
  const { nome_lista, exames } = req.body
  const usuario_id = req.usuario.id

  if (!Array.isArray(exames) || exames.length === 0) {
    return res.status(400).json({ erro: 'Selecione pelo menos um exame para salvar a lista' })
  }

  try {
    const lista = await ListaSalva.create({
      nome_lista: nome_lista && nome_lista.trim() ? nome_lista.trim() : 'Minha lista',
      exames: JSON.stringify(exames),
      usuario_id
    })
    res.status(201).json({ mensagem: 'Lista salva!', id: lista.id })
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao salvar lista' })
  }
}

const minhasListas = async (req, res) => {
  const usuario_id = req.usuario.id
  try {
    const listas = await ListaSalva.findAll({ where: { usuario_id } })
    const resultado = listas.map((l) => ({
      ...l.toJSON(),
      exames: JSON.parse(l.exames)
    }))
    res.json(resultado)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao buscar listas' })
  }
}

const deletar = async (req, res) => {
  const { id } = req.params
  const usuario_id = req.usuario.id
  try {
    const deletados = await ListaSalva.destroy({ where: { id, usuario_id } })
    if (deletados === 0) {
      return res.status(404).json({ erro: 'Lista não encontrada' })
    }
    res.json({ mensagem: 'Lista deletada!' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao deletar lista' })
  }
}

module.exports = { salvar, minhasListas, deletar }