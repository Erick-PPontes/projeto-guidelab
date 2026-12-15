const express = require('express')
const router = express.Router()
const { autenticar, isAdmin } = require('../middlewares/auth')

const authController = require('../controllers/authController')
const categoriaController = require('../controllers/CategoriaController')
const exameController = require('../controllers/ExameController')
const listaController = require('../controllers/listaController')

// Autenticação
router.post('/auth/login', authController.login)
router.post('/auth/cadastrar', authController.cadastrar)

// Categorias (consulta pública; alterações restritas ao admin)
router.get('/categorias', categoriaController.listar)
router.post('/categorias', autenticar, isAdmin, categoriaController.criar)
router.put('/categorias/:id', autenticar, isAdmin, categoriaController.atualizar)
router.delete('/categorias/:id', autenticar, isAdmin, categoriaController.deletar)

// Exames (consulta pública; alterações restritas ao admin)
router.get('/exames', exameController.listar)
router.get('/exames/recomendados', exameController.recomendados)
router.post('/exames/ficha-unificada', exameController.gerarFichaUnificada)
router.get('/exames/categoria/:categoria_id', exameController.listarPorCategoria)
router.get('/exames/:id', exameController.buscarPorId)
router.post('/exames', autenticar, isAdmin, exameController.criar)
router.put('/exames/:id', autenticar, isAdmin, exameController.atualizar)
router.delete('/exames/:id', autenticar, isAdmin, exameController.deletar)

// Listas pessoais (qualquer usuário autenticado)
router.post('/listas', autenticar, listaController.salvar)
router.get('/listas', autenticar, listaController.minhasListas)
router.delete('/listas/:id', autenticar, listaController.deletar)

module.exports = router