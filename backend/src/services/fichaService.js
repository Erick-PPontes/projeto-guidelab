const calcularFichaUnificada = (exames = []) => {
  if (!Array.isArray(exames) || exames.length === 0) {
    return {
      total_exames: 0,
      exige_jejum: false,
      maior_jejum_horas: 0,
      resumo_jejum: 'Nenhum exame selecionado',
      maior_prazo_dias_uteis: 0,
      possui_laboratorio_apoio: false,
      exames_apoio: [],
      restricoes_consolidadas: [],
      exames: []
    }
  }

  let maiorJejumHoras = 0
  let maiorPrazoDiasUteis = 0
  const examesApoio = []
  const restricoesSet = new Set()

  exames.forEach((exame) => {
    const horas = Number(exame.jejum_horas) || 0
    if (horas > maiorJejumHoras) {
      maiorJejumHoras = horas
    }

    const prazo = Number(exame.prazo_dias_uteis) || 1
    if (prazo > maiorPrazoDiasUteis) {
      maiorPrazoDiasUteis = prazo
    }

    if (exame.laboratorio_apoio) {
      examesApoio.push(exame.nome)
    }

    if (exame.restricoes && String(exame.restricoes).trim()) {
      restricoesSet.add(`${exame.nome}: ${String(exame.restricoes).trim()}`)
    }
  })

  const exigeJejum = maiorJejumHoras > 0
  const resumoJejum = exigeJejum
    ? `Jejum obrigatório de ${maiorJejumHoras} horas (referente ao exame de maior exigência da lista). Água é permitida com moderação.`
    : 'Jejum não obrigatório para os exames selecionados.'

  return {
    total_exames: exames.length,
    exige_jejum: exigeJejum,
    maior_jejum_horas: maiorJejumHoras,
    resumo_jejum: resumoJejum,
    maior_prazo_dias_uteis: maiorPrazoDiasUteis,
    possui_laboratorio_apoio: examesApoio.length > 0,
    exames_apoio: examesApoio,
    restricoes_consolidadas: Array.from(restricoesSet),
    exames
  }
}

module.exports = { calcularFichaUnificada }