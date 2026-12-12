const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')
require('dotenv').config()

const login = async (req, res) => {
  const { email, senha } = req.body

  if (!email || !senha) {
    return res.status(400).json({ erro: 'Email e senha são obrigatórios' })
  }

  try {
    const emailNormalizado = email.trim().toLowerCase()
    const usuario = await Usuario.findOne({ where: { email: emailNormalizado } })

    if (!usuario) {
      return res.status(401).json({ erro: 'Email ou senha incorretos' })
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha)

    if (!senhaValida) {
      return res.status(401).json({ erro: 'Email ou senha incorretos' })
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, role: usuario.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    )

    res.json({ token, nome: usuario.nome, role: usuario.role })
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro interno no servidor' })
  }
}

const cadastrar = async (req, res) => {
  const { nome, email, senha } = req.body

  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: 'Nome, email e senha são obrigatórios' })
  }

  if (senha.length < 6) {
    return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres' })
  }

  try {
    const emailNormalizado = email.trim().toLowerCase()
    const existe = await Usuario.findOne({ where: { email: emailNormalizado } })

    if (existe) {
      return res.status(400).json({ erro: 'Email já cadastrado' })
    }

    const senhaCriptografada = await bcrypt.hash(senha, 10)
    const usuario = await Usuario.create({
      nome: nome.trim(),
      email: emailNormalizado,
      senha: senhaCriptografada,
      role: 'paciente'
    })

    res.status(201).json({ mensagem: 'Usuário criado!', id: usuario.id })
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: 'Erro ao criar usuário' })
  }
}

module.exports = { login, cadastrar }