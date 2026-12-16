process.env.JWT_SECRET = process.env.JWT_SECRET || 'guidelab_test_secret'

const request = require('supertest')
const bcrypt = require('bcryptjs')
const app = require('../src/app')
const sequelize = require('../src/database/database')
const Usuario = require('../src/models/Usuario')
const Categoria = require('../src/models/Categoria')
const Exame = require('../src/models/Exame')
const ExameRecomendado = require('../src/models/ExameRecomendado')

describe('Testes de Integração - API GuideLab', () => {
  let tokenAdmin
  let tokenPaciente
  let catRins
  let catFigado
  let catVitaminas
  let exameCreatinina
  let exameAcidoUrico
  let exameVitaminaD

  beforeAll(async () => {
    await sequelize.sync({ force: true })

    const senhaAdmin = await bcrypt.hash('admin123', 10)
    await Usuario.create({
      nome: 'Admin Teste',
      email: 'admin@teste.com',
      senha: senhaAdmin,
      role: 'admin'
    })

    catRins = await Categoria.create({ nome: 'Rins', descricao: 'Função renal' })
    catFigado = await Categoria.create({ nome: 'Fígado', descricao: 'Função hepática' })
    catVitaminas = await Categoria.create({ nome: 'Vitaminas', descricao: 'Vitaminas e minerais' })

    exameCreatinina = await Exame.create({
      nome: 'Creatinina',
      sinonimos: 'CREA, Rim',
      descricao: 'Avalia os rins',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório.',
      restricoes: 'Evitar exercício intenso.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: catRins.id
    })

    exameAcidoUrico = await Exame.create({
      nome: 'Ácido Úrico',
      sinonimos: 'AU, Gota',
      descricao: 'Detecta gota',
      jejum: true,
      jejum_horas: 8,
      preparo: 'Jejum obrigatório de 8 horas.',
      restricoes: 'Evitar álcool 24h antes.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: catRins.id
    })

    await Exame.create({
      nome: 'TGO',
      sinonimos: 'AST, Transaminase Oxalacetica',
      descricao: 'Enzima hepática',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório.',
      restricoes: 'Evitar álcool 24h antes.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: catFigado.id
    })

    exameVitaminaD = await Exame.create({
      nome: 'Vitamina D (25-OH)',
      sinonimos: 'VIT D, Calcidiol',
      descricao: 'Avalia vitamina D',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório.',
      restricoes: 'Informar suplementação.',
      tempo_resultado: '3 dias úteis',
      prazo_dias_uteis: 3,
      laboratorio_apoio: true,
      categoria_id: catVitaminas.id
    })

    await ExameRecomendado.bulkCreate([
      { exame_id: exameCreatinina.id, sexo: 'ambos', idade_min: 0, idade_max: 120 },
      { exame_id: exameVitaminaD.id, sexo: 'ambos', idade_min: 18, idade_max: 120 }
    ])
  })

  afterAll(async () => {
    await sequelize.close()
  })

  describe('Saúde da API e Autenticação', () => {
    test('GET / deve confirmar que a API está ativa', async () => {
      const res = await request(app).get('/')
      expect(res.status).toBe(200)
      expect(res.body.mensagem).toContain('GuideLab')
    })

    test('POST /auth/cadastrar deve rejeitar senha curta (< 6 caracteres)', async () => {
      const res = await request(app)
        .post('/auth/cadastrar')
        .send({ nome: 'Paciente', email: 'curta@teste.com', senha: '123' })

      expect(res.status).toBe(400)
      expect(res.body.erro).toContain('6 caracteres')
    })

    test('POST /auth/cadastrar deve criar paciente e impedir cadastro duplicado', async () => {
      const res1 = await request(app)
        .post('/auth/cadastrar')
        .send({ nome: 'João Paciente', email: 'joao@teste.com', senha: 'senha123' })

      expect(res1.status).toBe(201)
      expect(res1.body.id).toBeDefined()

      const res2 = await request(app)
        .post('/auth/cadastrar')
        .send({ nome: 'João Duplicado', email: 'joao@teste.com', senha: 'senha123' })

      expect(res2.status).toBe(400)
      expect(res2.body.erro).toContain('já cadastrado')
    })

    test('POST /auth/login deve autenticar admin e paciente e rejeitar senha incorreta', async () => {
      const resErrado = await request(app)
        .post('/auth/login')
        .send({ email: 'joao@teste.com', senha: 'errada' })
      expect(resErrado.status).toBe(401)

      const resPaciente = await request(app)
        .post('/auth/login')
        .send({ email: 'joao@teste.com', senha: 'senha123' })
      expect(resPaciente.status).toBe(200)
      expect(resPaciente.body.role).toBe('paciente')
      tokenPaciente = resPaciente.body.token

      const resAdmin = await request(app)
        .post('/auth/login')
        .send({ email: 'admin@teste.com', senha: 'admin123' })
      expect(resAdmin.status).toBe(200)
      expect(resAdmin.body.role).toBe('admin')
      tokenAdmin = resAdmin.body.token
    })
  })

  describe('Consultas Públicas de Exames (US01 a US04)', () => {
    test('GET /categorias e GET /exames devem responder sem exigir login', async () => {
      const resCats = await request(app).get('/categorias')
      expect(resCats.status).toBe(200)
      expect(resCats.body.length).toBeGreaterThanOrEqual(3)

      const resExames = await request(app).get('/exames')
      expect(resExames.status).toBe(200)
      expect(resExames.body.length).toBeGreaterThanOrEqual(4)
    })

    test('GET /exames?busca=ast deve localizar TGO pelo sinônimo (US01)', async () => {
      const res = await request(app).get('/exames?busca=ast')
      expect(res.status).toBe(200)
      expect(res.body).toHaveLength(1)
      expect(res.body[0].nome).toBe('TGO')
    })

    test('GET /exames?busca=acido deve localizar Ácido Úrico sem acento (US01)', async () => {
      const res = await request(app).get('/exames?busca=acido')
      expect(res.status).toBe(200)
      expect(res.body).toHaveLength(1)
      expect(res.body[0].nome).toBe('Ácido Úrico')
    })

    test('GET /exames/:id deve retornar detalhes (US02) e 404 para ID inexistente', async () => {
      const resOk = await request(app).get(`/exames/${exameVitaminaD.id}`)
      expect(resOk.status).toBe(200)
      expect(resOk.body.laboratorio_apoio).toBe(true)
      expect(resOk.body.prazo_dias_uteis).toBe(3)

      const res404 = await request(app).get('/exames/9999')
      expect(res404.status).toBe(404)
    })

    test('GET /exames/recomendados deve filtrar por categoria e validar idade', async () => {
      const resRins = await request(app)
        .get(`/exames/recomendados?sexo=M&idade=25&categorias=${catRins.id}`)
      expect(resRins.status).toBe(200)
      expect(resRins.body).toHaveLength(1)
      expect(resRins.body[0].exame.nome).toBe('Creatinina')

      const resIdadeInvalida = await request(app)
        .get('/exames/recomendados?idade=abc')
      expect(resIdadeInvalida.status).toBe(400)
    })

    test('POST /exames/ficha-unificada deve consolidar maior jejum, prazo e apoio (US03/US04)', async () => {
      const res = await request(app)
        .post('/exames/ficha-unificada')
        .send({ exameIds: [exameCreatinina.id, exameAcidoUrico.id, exameVitaminaD.id] })

      expect(res.status).toBe(200)
      expect(res.body.total_exames).toBe(3)
      expect(res.body.exige_jejum).toBe(true)
      expect(res.body.maior_jejum_horas).toBe(8)
      expect(res.body.maior_prazo_dias_uteis).toBe(3)
      expect(res.body.possui_laboratorio_apoio).toBe(true)
      expect(res.body.exames_apoio).toEqual(['Vitamina D (25-OH)'])

      const resVazio = await request(app)
        .post('/exames/ficha-unificada')
        .send({ exameIds: [] })
      expect(resVazio.status).toBe(400)
    })
  })

  describe('Segurança RBAC (Admin vs. Paciente) e Listas Pessoais', () => {
    test('POST /exames deve retornar 401 sem token e 403 para paciente', async () => {
      const resSemToken = await request(app)
        .post('/exames')
        .send({ nome: 'Teste', categoria_id: catRins.id })
      expect(resSemToken.status).toBe(401)

      const resPaciente = await request(app)
        .post('/exames')
        .set('Authorization', `Bearer ${tokenPaciente}`)
        .send({ nome: 'Teste', categoria_id: catRins.id })
      expect(resPaciente.status).toBe(403)
    })

    test('Admin deve conseguir criar, atualizar e deletar um exame', async () => {
      const resCriar = await request(app)
        .post('/exames')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({
          nome: 'Exame Admin',
          categoria_id: catRins.id,
          jejum_horas: 4,
          prazo_dias_uteis: 2,
          laboratorio_apoio: false
        })
      expect(resCriar.status).toBe(201)
      const novoId = resCriar.body.id

      const resAtualizar = await request(app)
        .put(`/exames/${novoId}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ jejum_horas: 10 })
      expect(resAtualizar.status).toBe(200)

      const resDeletar = await request(app)
        .delete(`/exames/${novoId}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
      expect(resDeletar.status).toBe(200)

      const resDeletar404 = await request(app)
        .delete(`/exames/${novoId}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
      expect(resDeletar404.status).toBe(404)
    })

    test('Paciente autenticado deve conseguir salvar, listar e deletar sua própria lista', async () => {
      const resSalvar = await request(app)
        .post('/listas')
        .set('Authorization', `Bearer ${tokenPaciente}`)
        .send({
          nome_lista: 'Checkup 2026',
          exames: [{ id: exameCreatinina.id, nome: 'Creatinina' }]
        })
      expect(resSalvar.status).toBe(201)
      const listaId = resSalvar.body.id

      const resMinhas = await request(app)
        .get('/listas')
        .set('Authorization', `Bearer ${tokenPaciente}`)
      expect(resMinhas.status).toBe(200)
      expect(resMinhas.body).toHaveLength(1)
      expect(resMinhas.body[0].nome_lista).toBe('Checkup 2026')

      const resDeletar = await request(app)
        .delete(`/listas/${listaId}`)
        .set('Authorization', `Bearer ${tokenPaciente}`)
      expect(resDeletar.status).toBe(200)
    })
  })
})