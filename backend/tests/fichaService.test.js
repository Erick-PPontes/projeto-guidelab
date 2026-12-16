const { calcularFichaUnificada } = require('../src/services/fichaService')

describe('Testes Unitários - fichaService (US03 e US04)', () => {
  test('deve retornar valores zerados quando nenhum exame for informado', () => {
    const resultado = calcularFichaUnificada([])

    expect(resultado.total_exames).toBe(0)
    expect(resultado.exige_jejum).toBe(false)
    expect(resultado.maior_jejum_horas).toBe(0)
    expect(resultado.maior_prazo_dias_uteis).toBe(0)
    expect(resultado.possui_laboratorio_apoio).toBe(false)
    expect(resultado.exames_apoio).toEqual([])
    expect(resultado.restricoes_consolidadas).toEqual([])
  })

  test('deve indicar jejum não obrigatório quando todos os exames tiverem jejum 0h', () => {
    const exames = [
      {
        id: 1,
        nome: 'Creatinina',
        jejum_horas: 0,
        prazo_dias_uteis: 1,
        laboratorio_apoio: false,
        restricoes: 'Evitar exercício físico intenso 24h antes.'
      },
      {
        id: 2,
        nome: 'Ureia',
        jejum_horas: 0,
        prazo_dias_uteis: 1,
        laboratorio_apoio: false,
        restricoes: ''
      }
    ]

    const resultado = calcularFichaUnificada(exames)

    expect(resultado.total_exames).toBe(2)
    expect(resultado.exige_jejum).toBe(false)
    expect(resultado.maior_jejum_horas).toBe(0)
    expect(resultado.resumo_jejum).toContain('Jejum não obrigatório')
    expect(resultado.maior_prazo_dias_uteis).toBe(1)
    expect(resultado.possui_laboratorio_apoio).toBe(false)
    expect(resultado.restricoes_consolidadas).toHaveLength(1)
  })

  test('deve prevalecer o maior jejum, maior prazo e identificar laboratório de apoio', () => {
    const exames = [
      {
        id: 1,
        nome: 'Creatinina',
        jejum_horas: 0,
        prazo_dias_uteis: 1,
        laboratorio_apoio: false,
        restricoes: 'Evitar exercício intenso.'
      },
      {
        id: 3,
        nome: 'Ácido Úrico',
        jejum_horas: 8,
        prazo_dias_uteis: 1,
        laboratorio_apoio: false,
        restricoes: 'Evitar álcool 24h antes.'
      },
      {
        id: 10,
        nome: 'Triglicerídeos',
        jejum_horas: 12,
        prazo_dias_uteis: 1,
        laboratorio_apoio: false,
        restricoes: 'Evitar álcool 72h antes.'
      },
      {
        id: 11,
        nome: 'Vitamina D (25-OH)',
        jejum_horas: 0,
        prazo_dias_uteis: 3,
        laboratorio_apoio: true,
        restricoes: 'Informar suplementação.'
      }
    ]

    const resultado = calcularFichaUnificada(exames)

    expect(resultado.total_exames).toBe(4)
    expect(resultado.exige_jejum).toBe(true)
    expect(resultado.maior_jejum_horas).toBe(12)
    expect(resultado.resumo_jejum).toContain('12 horas')
    expect(resultado.maior_prazo_dias_uteis).toBe(3)
    expect(resultado.possui_laboratorio_apoio).toBe(true)
    expect(resultado.exames_apoio).toEqual(['Vitamina D (25-OH)'])
    expect(resultado.restricoes_consolidadas).toHaveLength(4)
  })
})