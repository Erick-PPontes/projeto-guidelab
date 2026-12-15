const bcrypt = require('bcryptjs')
const sequelize = require('./database')
const Usuario = require('../models/Usuario')
const Categoria = require('../models/Categoria')
const Exame = require('../models/Exame')
const ExameRecomendado = require('../models/ExameRecomendado')
require('../models/ListaSalva')

const seed = async () => {
  try {
    await sequelize.sync({ force: true })

    const senha = await bcrypt.hash('admin123', 10)
    await Usuario.create({
      nome: 'Admin Lab',
      email: 'admin@lab.com',
      senha,
      role: 'admin'
    })

    const rins = await Categoria.create({ nome: 'Rins', descricao: 'Avalia a função renal' })
    const figado = await Categoria.create({ nome: 'Fígado', descricao: 'Avalia a função hepática' })
    const colesterol = await Categoria.create({ nome: 'Colesterol', descricao: 'Avalia o perfil lipídico' })
    const vitaminas = await Categoria.create({ nome: 'Vitaminas', descricao: 'Verifica níveis de vitaminas e ferro' })
    const diabetes = await Categoria.create({ nome: 'Diabetes', descricao: 'Avalia o controle glicêmico' })
    const tireoide = await Categoria.create({ nome: 'Tireoide', descricao: 'Avalia hormônios tireoidianos' })

    const creatinina = await Exame.create({
      nome: 'Creatinina',
      sinonimos: 'CREA, Funcao Renal, Rim',
      descricao: 'Avalia a capacidade de filtração dos rins',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório. Recomenda-se evitar excesso de proteína animal na refeição anterior.',
      restricoes: 'Evitar exercícios físicos intensos nas 24 horas anteriores à coleta.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: rins.id
    })

    const ureia = await Exame.create({
      nome: 'Ureia',
      sinonimos: 'URE, Funcao Renal, Rim',
      descricao: 'Mede o nível de ureia no sangue para avaliação renal',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório. Manter hidratação habitual.',
      restricoes: 'Informar ao laboratório o uso de diuréticos ou corticoides.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: rins.id
    })

    await Exame.create({
      nome: 'Ácido Úrico',
      sinonimos: 'AU, Uricemia, Gota',
      descricao: 'Detecta alterações ligadas a gota e cálculos renais',
      jejum: true,
      jejum_horas: 8,
      preparo: 'Jejum obrigatório de 8 horas. Água é permitida.',
      restricoes: 'Evitar bebidas alcoólicas e carnes vermelhas em excesso 24 horas antes.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: rins.id
    })

    const tgo = await Exame.create({
      nome: 'TGO',
      sinonimos: 'AST, Transaminase Oxalacetica, Figado',
      descricao: 'Enzima hepática que auxilia na avaliação do fígado e músculos',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório (recomendado 4 horas se associado a outros exames).',
      restricoes: 'Evitar bebida alcoólica 24 horas antes e esforço físico intenso na véspera.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: figado.id
    })

    const tgp = await Exame.create({
      nome: 'TGP',
      sinonimos: 'ALT, Transaminase Piruvica, Figado',
      descricao: 'Enzima hepática mais específica para avaliar lesões no fígado',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório (recomendado 4 horas se associado a outros exames).',
      restricoes: 'Evitar bebida alcoólica nas 24 horas anteriores à coleta.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: figado.id
    })

    await Exame.create({
      nome: 'GGT',
      sinonimos: 'Gama GT, Gama Glutamil Transferase, Vias Biliares',
      descricao: 'Avalia vias biliares, saúde hepática e impacto do consumo de álcool',
      jejum: true,
      jejum_horas: 8,
      preparo: 'Jejum de 8 horas recomendado.',
      restricoes: 'Não ingerir bebidas alcoólicas nas 24 horas que antecedem o exame.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: figado.id
    })

    const colesterolTotal = await Exame.create({
      nome: 'Colesterol Total',
      sinonimos: 'CT, Lipidograma, Perfil Lipidico, Gordura',
      descricao: 'Mede a concentração total de colesterol no sangue',
      jejum: true,
      jejum_horas: 12,
      preparo: 'Jejum de 12 horas recomendado quando solicitado junto aos triglicerídeos.',
      restricoes: 'Manter dieta habitual nos 3 dias anteriores e evitar álcool 72 horas antes.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: colesterol.id
    })

    const hdl = await Exame.create({
      nome: 'HDL',
      sinonimos: 'Colesterol Bom, Lipidograma, Perfil Lipidico',
      descricao: 'Avalia a fração protetora do colesterol (colesterol bom)',
      jejum: true,
      jejum_horas: 12,
      preparo: 'Jejum de 12 horas recomendado quando associado ao perfil lipídico completo.',
      restricoes: 'Evitar bebidas alcoólicas nas 72 horas anteriores à coleta.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: colesterol.id
    })

    const ldl = await Exame.create({
      nome: 'LDL',
      sinonimos: 'Colesterol Ruim, Lipidograma, Perfil Lipidico',
      descricao: 'Avalia o risco cardiovascular associado ao colesterol LDL',
      jejum: true,
      jejum_horas: 12,
      preparo: 'Jejum de 12 horas recomendado para maior precisão do cálculo.',
      restricoes: 'Evitar refeições muito gordurosas na véspera e álcool por 72 horas.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: colesterol.id
    })

    const triglicerideos = await Exame.create({
      nome: 'Triglicerídeos',
      sinonimos: 'TG, TRIG, Gordura no Sangue, Lipidograma',
      descricao: 'Mede o nível de gorduras circulantes ligadas à alimentação e metabolismo',
      jejum: true,
      jejum_horas: 12,
      preparo: 'Jejum obrigatório de 12 horas (não ultrapassar 14 horas).',
      restricoes: 'Não consumir álcool nas 72 horas anteriores e evitar atividade física vigorosa 24 horas antes.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: colesterol.id
    })

    const vitaminaD = await Exame.create({
      nome: 'Vitamina D (25-OH)',
      sinonimos: '25 Hidroxivitamina D, VIT D, Calcidiol',
      descricao: 'Avalia os estoques de vitamina D essenciais para ossos e imunidade',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório.',
      restricoes: 'Informar ao recepcionista caso utilize suplementação de vitamina D.',
      tempo_resultado: '3 dias úteis',
      prazo_dias_uteis: 3,
      laboratorio_apoio: true,
      categoria_id: vitaminas.id
    })

    const vitaminaB12 = await Exame.create({
      nome: 'Vitamina B12',
      sinonimos: 'Cobalamina, VIT B12, Cianocobalamina',
      descricao: 'Verifica níveis de vitamina B12 ligados ao sistema nervoso e sangue',
      jejum: true,
      jejum_horas: 4,
      preparo: 'Jejum desejável de 4 horas.',
      restricoes: 'Informar uso recente de suplementos vitamínicos ou biotina.',
      tempo_resultado: '3 dias úteis',
      prazo_dias_uteis: 3,
      laboratorio_apoio: true,
      categoria_id: vitaminas.id
    })

    await Exame.create({
      nome: 'Ferro Sérico',
      sinonimos: 'FE, Ferro, Anemia',
      descricao: 'Avalia a quantidade de ferro circulante no organismo',
      jejum: true,
      jejum_horas: 8,
      preparo: 'Jejum obrigatório de 8 horas. Coletar preferencialmente pela manhã.',
      restricoes: 'Suspender suplementos de ferro 48 horas antes somente com autorização médica.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: vitaminas.id
    })

    const glicose = await Exame.create({
      nome: 'Glicose em Jejum',
      sinonimos: 'Glicemia, Acucar no Sangue, GLI, Diabetes',
      descricao: 'Mede o nível de açúcar no sangue no momento da coleta',
      jejum: true,
      jejum_horas: 8,
      preparo: 'Jejum obrigatório de 8 a 12 horas. Beber água pura é permitido.',
      restricoes: 'Não mascar chicletes, não tomar café (mesmo sem açúcar) e não fumar antes da coleta.',
      tempo_resultado: '1 dia útil',
      prazo_dias_uteis: 1,
      laboratorio_apoio: false,
      categoria_id: diabetes.id
    })

    const hba1c = await Exame.create({
      nome: 'Hemoglobina Glicada (HbA1c)',
      sinonimos: 'A1C, Glicada, Hemoglobina Glicosilada, Diabetes',
      descricao: 'Mostra a média do controle glicêmico nos últimos 3 meses',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório. Pode ser coletado em qualquer horário.',
      restricoes: 'Nenhuma restrição alimentar específica.',
      tempo_resultado: '2 dias úteis',
      prazo_dias_uteis: 2,
      laboratorio_apoio: false,
      categoria_id: diabetes.id
    })

    const tsh = await Exame.create({
      nome: 'TSH Ultrassensível',
      sinonimos: 'Hormonio Tireoestimulante, Tireoide, Hipotireoidismo',
      descricao: 'Principal exame de triagem para avaliar o funcionamento da tireoide',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório. Se usar levotiroxina (Puran/Euthyrox), coletar antes da dose da manhã.',
      restricoes: 'Informar uso de medicamentos para tireoide e suplementos com biotina.',
      tempo_resultado: '2 dias úteis',
      prazo_dias_uteis: 2,
      laboratorio_apoio: false,
      categoria_id: tireoide.id
    })

    const t4Livre = await Exame.create({
      nome: 'T4 Livre',
      sinonimos: 'Tiroxina Livre, T4L, Tireoide',
      descricao: 'Avalia a fração ativa do hormônio tireoidiano no sangue',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório. Coletar preferencialmente antes da medicação matinal de tireoide.',
      restricoes: 'Informar horário da última dose de levotiroxina e uso de biotina.',
      tempo_resultado: '2 dias úteis',
      prazo_dias_uteis: 2,
      laboratorio_apoio: false,
      categoria_id: tireoide.id
    })

    await Exame.create({
      nome: 'Anti-TPO',
      sinonimos: 'Anticorpo Antiperoxidase, Hashimoto, Tireoide',
      descricao: 'Investiga doenças autoimunes da tireoide, como tireoidite de Hashimoto',
      jejum: false,
      jejum_horas: 0,
      preparo: 'Jejum não obrigatório.',
      restricoes: 'Suspender suplementos de biotina 48 horas antes, salvo orientação médica contrária.',
      tempo_resultado: '5 dias úteis',
      prazo_dias_uteis: 5,
      laboratorio_apoio: true,
      categoria_id: tireoide.id
    })

    await ExameRecomendado.bulkCreate([
      { exame_id: creatinina.id, sexo: 'ambos', idade_min: 0, idade_max: 120 },
      { exame_id: ureia.id, sexo: 'ambos', idade_min: 0, idade_max: 120 },
      { exame_id: tgo.id, sexo: 'ambos', idade_min: 18, idade_max: 120 },
      { exame_id: tgp.id, sexo: 'ambos', idade_min: 18, idade_max: 120 },
      { exame_id: colesterolTotal.id, sexo: 'ambos', idade_min: 20, idade_max: 120 },
      { exame_id: hdl.id, sexo: 'ambos', idade_min: 20, idade_max: 120 },
      { exame_id: ldl.id, sexo: 'ambos', idade_min: 20, idade_max: 120 },
      { exame_id: triglicerideos.id, sexo: 'ambos', idade_min: 20, idade_max: 120 },
      { exame_id: vitaminaD.id, sexo: 'ambos', idade_min: 0, idade_max: 120 },
      { exame_id: vitaminaB12.id, sexo: 'ambos', idade_min: 18, idade_max: 120 },
      { exame_id: glicose.id, sexo: 'ambos', idade_min: 18, idade_max: 120 },
      { exame_id: hba1c.id, sexo: 'ambos', idade_min: 35, idade_max: 120 },
      { exame_id: tsh.id, sexo: 'ambos', idade_min: 18, idade_max: 120 },
      { exame_id: t4Livre.id, sexo: 'ambos', idade_min: 18, idade_max: 120 }
    ])

    console.log('Banco populado com sucesso!')
    process.exit(0)
  } catch (error) {
    console.error('Erro ao popular banco:', error)
    process.exit(1)
  }
}

seed()