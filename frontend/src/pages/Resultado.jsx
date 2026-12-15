import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Resultado() {
  const { state } = useLocation()
  const navigate = useNavigate()

  const [examesRecomendados, setExamesRecomendados] = useState([])
  const [todosExames, setTodosExames] = useState([])
  const [listaSelecionada, setListaSelecionada] = useState([])
  const [ficha, setFicha] = useState(null)

  const [buscaExtra, setBuscaExtra] = useState('')
  const [resultadosBuscaExtra, setResultadosBuscaExtra] = useState([])

  const [nomeLista, setNomeLista] = useState('Minha ficha de exames')
  const [salvando, setSalvando] = useState(false)
  const [salvo, setSalvo] = useState(false)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    if (!state) {
      navigate('/')
      return
    }

    const { sexo, idade, categorias = [], examesIniciais = [] } = state

    if (categorias.length === 0) {
      setExamesRecomendados(examesIniciais)
      setTodosExames(examesIniciais)
      setListaSelecionada(examesIniciais)
      setCarregando(false)
      return
    }

    const params = new URLSearchParams()
    if (sexo) params.append('sexo', sexo)
    if (idade) params.append('idade', idade)
    params.append('categorias', categorias.join(','))

    const reqRecomendados = api.get(`/exames/recomendados?${params}`)
    const reqCategorias = Promise.all(
      categorias.map(id => api.get(`/exames/categoria/${id}`))
    )

    Promise.all([reqRecomendados, reqCategorias])
      .then(([resRec, resCats]) => {
        const recomendados = resRec.data
          .map(r => r.exame)
          .filter(e => e !== null && e !== undefined)

        const mapaInicial = new Map()
        examesIniciais.forEach(e => mapaInicial.set(e.id, e))
        recomendados.forEach(e => mapaInicial.set(e.id, e))
        const selecionadosIniciais = Array.from(mapaInicial.values())

        const mapaTodos = new Map()
        resCats.flatMap(r => r.data).forEach(e => mapaTodos.set(e.id, e))
        examesIniciais.forEach(e => mapaTodos.set(e.id, e))

        setExamesRecomendados(recomendados)
        setTodosExames(Array.from(mapaTodos.values()))
        setListaSelecionada(selecionadosIniciais)
        setCarregando(false)
      })
      .catch(err => {
        console.error('Erro ao carregar exames:', err)
        setCarregando(false)
      })
  }, [state, navigate])

  useEffect(() => {
    if (listaSelecionada.length === 0) {
      setFicha(null)
      return
    }

    const exameIds = listaSelecionada.map(e => e.id)
    api.post('/exames/ficha-unificada', { exameIds })
      .then(res => setFicha(res.data))
      .catch(err => console.error('Erro ao calcular ficha unificada:', err))
  }, [listaSelecionada])

  useEffect(() => {
    const termo = buscaExtra.trim()
    if (!termo) {
      setResultadosBuscaExtra([])
      return
    }

    const timer = setTimeout(() => {
      api.get('/exames', { params: { busca: termo } })
        .then(res => setResultadosBuscaExtra(res.data))
        .catch(err => console.error('Erro ao buscar exame adicional:', err))
    }, 250)

    return () => clearTimeout(timer)
  }, [buscaExtra])

  const toggleExame = (exame) => {
    setListaSelecionada(prev =>
      prev.find(e => e.id === exame.id)
        ? prev.filter(e => e.id !== exame.id)
        : [...prev, exame]
    )
    setSalvo(false)
  }

  const handleKeyDown = (e, exame) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggleExame(exame)
    }
  }

  const salvarLista = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }
    if (listaSelecionada.length === 0) {
      alert('Selecione pelo menos um exame para salvar.')
      return
    }

    setSalvando(true)
    try {
      await api.post('/listas', { nome_lista: nomeLista, exames: listaSelecionada })
      setSalvo(true)
    } catch {
      alert('Erro ao salvar lista. Tente novamente.')
    }
    setSalvando(false)
  }

  const formatarPrazo = (exame) => {
    if (exame.tempo_resultado) return exame.tempo_resultado
    const dias = Number(exame.prazo_dias_uteis) || 1
    return `${dias} ${dias === 1 ? 'dia útil' : 'dias úteis'}`
  }

  const renderCardExame = (exame) => {
    const sel = listaSelecionada.find(e => e.id === exame.id)
    const jejumTexto = exame.jejum_horas > 0
      ? `Jejum: ${exame.jejum_horas}h`
      : 'Sem jejum'

    return (
      <div
        key={exame.id}
        onClick={() => toggleExame(exame)}
        onKeyDown={(e) => handleKeyDown(e, exame)}
        tabIndex={0}
        role="button"
        aria-pressed={!!sel}
        style={{ ...styles.card, ...(sel ? styles.cardSel : {}) }}
      >
        <div style={styles.cardTopo}>
          <strong style={styles.nomeExame}>{exame.nome}</strong>
          {sel && <span style={styles.badgeSelecionado}>Na ficha</span>}
        </div>
        <p style={styles.descExame}>{exame.descricao}</p>
        {exame.preparo && (
          <p style={styles.preparoCard}>
            <strong>Preparo:</strong> {exame.preparo}
          </p>
        )}
        <div style={styles.cardTags}>
          <span style={exame.jejum_horas > 0 ? styles.tagJejum : styles.tagSemJejum}>
            {jejumTexto}
          </span>
          <span style={styles.tagTempo}>
            {formatarPrazo(exame)}
          </span>
          {exame.laboratorio_apoio && (
            <span style={styles.tagApoio}>
              Apoio externo
            </span>
          )}
        </div>
      </div>
    )
  }

  const examesExtras = todosExames.filter(
    e => !examesRecomendados.find(r => r.id === e.id)
  )

  if (carregando) {
    return (
      <div style={styles.loading}>
        <div style={styles.loadingSpinner}></div>
        <p style={styles.loadingTexto}>Buscando exames para você...</p>
      </div>
    )
  }

  const dataImpressao = new Date().toLocaleDateString('pt-BR')

  return (
    <div>
      <div style={styles.header} className="no-print">
        <div style={styles.headerContent}>
          <button type="button" onClick={() => navigate('/')} style={styles.voltar}>
            Voltar ao início
          </button>
          <h1 style={styles.titulo}>Exames e Ficha Unificada</h1>
          <p style={styles.subtitulo}>
            Clique nos exames para adicionar ou remover da sua ficha de orientação laboratorial
          </p>
        </div>
      </div>

      <div style={styles.container}>
        <div className="resultado-layout">

          {/* Coluna esquerda: selecao de exames (oculta na impressao) */}
          <div style={styles.colunaExames} className="no-print">

            {/* Busca rapida para acrescentar qualquer exame do catalogo */}
            <div style={styles.secao}>
              <div style={styles.secaoHeader}>
                <div>
                  <h2 style={styles.secaoTitulo}>Adicionar exame por nome ou sigla</h2>
                  <p style={styles.secaoSub}>
                    Pesquise qualquer exame do catálogo para incluir na mesma ficha
                  </p>
                </div>
              </div>
              <input
                type="text"
                value={buscaExtra}
                onChange={e => setBuscaExtra(e.target.value)}
                placeholder="Ex.: Vitamina D, Anti-TPO, AST, Glicose..."
                style={styles.inputNome}
              />
              {resultadosBuscaExtra.length > 0 && (
                <div style={{ ...styles.grid, marginTop: '14px' }}>
                  {resultadosBuscaExtra.map(renderCardExame)}
                </div>
              )}
            </div>

            {examesRecomendados.length > 0 && (
              <div style={styles.secao}>
                <div style={styles.secaoHeader}>
                  <div>
                    <h2 style={styles.secaoTitulo}>Sugeridos para você</h2>
                    <p style={styles.secaoSub}>Baseado no perfil e seleção informados</p>
                  </div>
                </div>
                <div style={styles.grid}>
                  {examesRecomendados.map(renderCardExame)}
                </div>
              </div>
            )}

            {examesExtras.length > 0 && (
              <div style={styles.secao}>
                <div style={styles.secaoHeader}>
                  <div>
                    <h2 style={styles.secaoTitulo}>Outros exames das categorias</h2>
                    <p style={styles.secaoSub}>Disponíveis para complementar sua ficha</p>
                  </div>
                </div>
                <div style={styles.grid}>
                  {examesExtras.map(renderCardExame)}
                </div>
              </div>
            )}
          </div>

          {/* Coluna direita: Ficha Unificada (area impressa) */}
          <div style={styles.colunaResumo}>
            <div style={styles.resumoCard} className="ficha-print-area">

              {/* Cabecalho exclusivo da impressao */}
              <div className="print-only" style={styles.printHeader}>
                <h1 style={styles.printTitulo}>GuidLab - Ficha Unificada de Orientação Laboratorial</h1>
                <p style={styles.printSub}>
                  Lista: <strong>{nomeLista || 'Minha ficha de exames'}</strong> | Emitida em: {dataImpressao}
                </p>
              </div>

              <h2 style={styles.resumoTitulo}>
                Ficha Unificada
                <span style={styles.resumoBadge}>
                  {listaSelecionada.length}
                </span>
              </h2>

              {listaSelecionada.length === 0 ? (
                <p style={styles.listaVazia}>
                  Selecione exames ao lado para calcular automaticamente o jejum, prazos e restrições.
                </p>
              ) : (
                <>
                  {/* Resumo consolidado (US03 + US04) */}
                  {ficha && (
                    <div style={styles.painelConsolidado}>
                      <div style={ficha.exige_jejum ? styles.alertaJejum : styles.alertaSemJejum}>
                        <strong style={styles.alertaTitulo}>
                          {ficha.exige_jejum
                            ? `Jejum máximo exigido: ${ficha.maior_jejum_horas} horas`
                            : 'Jejum não obrigatório'}
                        </strong>
                        <p style={styles.alertaTexto}>{ficha.resumo_jejum}</p>
                      </div>

                      <div style={styles.prazoBox}>
                        <strong>Prazo estimado total:</strong>{' '}
                        até {ficha.maior_prazo_dias_uteis}{' '}
                        {ficha.maior_prazo_dias_uteis === 1 ? 'dia útil' : 'dias úteis'}
                      </div>

                      {ficha.possui_laboratorio_apoio && (
                        <div style={styles.alertaApoio}>
                          <strong style={styles.alertaApoioTitulo}>
                            Atenção: Laboratório de Apoio Externo
                          </strong>
                          <p style={styles.alertaApoioTexto}>
                            Os exames <strong>{ficha.exames_apoio.join(', ')}</strong> são processados por laboratório de apoio, podendo apresentar prazo estendido de liberação.
                          </p>
                        </div>
                      )}

                      {ficha.restricoes_consolidadas.length > 0 && (
                        <div style={styles.restricoesBox}>
                          <strong style={styles.restricoesTitulo}>Restrições importantes:</strong>
                          <ul style={styles.restricoesLista}>
                            {ficha.restricoes_consolidadas.map((item, idx) => (
                              <li key={idx} style={styles.restricaoItem}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Lista detalhada dos exames da ficha */}
                  <ul style={styles.listaExames} className="ficha-lista-exames">
                    {listaSelecionada.map(e => (
                      <li key={e.id} style={styles.itemExame}>
                        <div style={styles.itemHeader}>
                          <strong style={styles.itemNome}>{e.nome}</strong>
                          <button
                            type="button"
                            onClick={() => toggleExame(e)}
                            style={styles.itemRemover}
                            className="no-print"
                            title="Remover exame"
                          >
                            Remover
                          </button>
                        </div>
                        <div style={styles.itemTags}>
                          <span style={e.jejum_horas > 0 ? styles.itemJejum : styles.itemSemJejum}>
                            {e.jejum_horas > 0 ? `Jejum: ${e.jejum_horas}h` : 'Sem jejum'}
                          </span>
                          <span style={styles.itemPrazo}>
                            {formatarPrazo(e)}
                          </span>
                          {e.laboratorio_apoio && (
                            <span style={styles.itemApoio}>Apoio externo</span>
                          )}
                        </div>
                        {e.preparo && (
                          <p style={styles.itemPreparo}>
                            <strong>Preparo:</strong> {e.preparo}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>

                  <p className="print-only" style={styles.printRodape}>
                    Documento informativo gerado pelo GuidLab. Confirme orientações específicas com seu médico ou com o laboratório de coleta.
                  </p>

                  {/* Acoes (ocultas na impressao) */}
                  <div className="no-print">
                    <div style={styles.divisor} />

                    <div style={styles.campo}>
                      <label style={styles.label} htmlFor="nome-ficha">Nome da ficha</label>
                      <input
                        id="nome-ficha"
                        value={nomeLista}
                        onChange={e => {
                          setNomeLista(e.target.value)
                          setSalvo(false)
                        }}
                        style={styles.inputNome}
                        placeholder="Ex: Checkup anual"
                      />
                    </div>

                    {salvo ? (
                      <div style={styles.salvoMsg}>
                        Lista salva com sucesso!
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={salvarLista}
                        style={styles.botaoSalvar}
                        disabled={salvando}
                      >
                        {salvando ? 'Salvando...' : 'Salvar lista'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => window.print()}
                      style={styles.botaoImprimir}
                    >
                      Imprimir ficha unificada
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

const styles = {
  loading: {
    minHeight: '60vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
  },
  loadingSpinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #F3F4F6',
    borderTop: '4px solid #1AB5BB',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingTexto: {
    color: '#6B7280',
    fontSize: '16px',
    fontFamily: "'Inter', sans-serif",
  },
  header: {
    background: 'linear-gradient(135deg, #1AB5BB 0%, #0D8A8F 100%)',
    padding: '32px 24px',
  },
  headerContent: {
    maxWidth: '1120px',
    margin: '0 auto',
  },
  voltar: {
    background: 'rgba(255,255,255,0.2)',
    border: 'none',
    color: '#fff',
    fontSize: '14px',
    fontWeight: '600',
    padding: '8px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '14px',
  },
  titulo: {
    color: '#fff',
    fontSize: '26px',
    fontFamily: "'Sora', sans-serif",
    marginBottom: '6px',
  },
  subtitulo: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: '15px',
  },
  container: {
    maxWidth: '1120px',
    margin: '0 auto',
    padding: '28px 20px 64px',
  },
  colunaExames: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  secao: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '22px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    border: '1px solid #E5E7EB',
  },
  secaoHeader: {
    marginBottom: '16px',
  },
  secaoTitulo: {
    fontSize: '18px',
    color: '#2C3060',
    fontFamily: "'Sora', sans-serif",
  },
  secaoSub: {
    fontSize: '13px',
    color: '#6B7280',
    marginTop: '2px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '12px',
  },
  card: {
    padding: '15px',
    borderRadius: '12px',
    border: '2px solid #E5E7EB',
    cursor: 'pointer',
    backgroundColor: '#F8F9FB',
    transition: 'all 0.2s ease',
    userSelect: 'none',
    outline: 'none',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  cardSel: {
    border: '2px solid #1AB5BB',
    backgroundColor: '#E0F7F8',
    boxShadow: '0 4px 12px rgba(26,181,187,0.14)',
  },
  cardTopo: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '8px',
    marginBottom: '6px',
  },
  badgeSelecionado: {
    fontSize: '10px',
    fontWeight: '700',
    backgroundColor: '#1AB5BB',
    color: '#FFFFFF',
    padding: '2px 7px',
    borderRadius: '10px',
    whiteSpace: 'nowrap',
  },
  nomeExame: {
    fontSize: '14px',
    color: '#2C3060',
    fontWeight: '700',
    lineHeight: '1.3',
    fontFamily: "'Sora', sans-serif",
  },
  descExame: {
    fontSize: '12px',
    color: '#4B5563',
    marginBottom: '8px',
    lineHeight: '1.4',
  },
  preparoCard: {
    fontSize: '12px',
    color: '#374151',
    marginBottom: '10px',
    lineHeight: '1.4',
  },
  cardTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '5px',
    marginTop: 'auto',
  },
  tagJejum: {
    fontSize: '11px',
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    padding: '2px 8px',
    borderRadius: '10px',
    fontWeight: '600',
  },
  tagSemJejum: {
    fontSize: '11px',
    backgroundColor: '#D1FAE5',
    color: '#065F46',
    padding: '2px 8px',
    borderRadius: '10px',
    fontWeight: '600',
  },
  tagTempo: {
    fontSize: '11px',
    backgroundColor: '#E0E7FF',
    color: '#3730A3',
    padding: '2px 8px',
    borderRadius: '10px',
    fontWeight: '600',
  },
  tagApoio: {
    fontSize: '11px',
    backgroundColor: '#FFEDD5',
    color: '#9A3412',
    padding: '2px 8px',
    borderRadius: '10px',
    fontWeight: '700',
  },
  colunaResumo: {
    position: 'sticky',
    top: '88px',
  },
  resumoCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '22px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    border: '1px solid #E5E7EB',
  },
  printHeader: {
    borderBottom: '2px solid #2C3060',
    paddingBottom: '12px',
    marginBottom: '16px',
  },
  printTitulo: {
    fontSize: '20px',
    color: '#2C3060',
    marginBottom: '4px',
  },
  printSub: {
    fontSize: '13px',
    color: '#4B5563',
  },
  printRodape: {
    marginTop: '18px',
    paddingTop: '12px',
    borderTop: '1px solid #D1D5DB',
    fontSize: '12px',
    color: '#4B5563',
  },
  resumoTitulo: {
    fontSize: '18px',
    color: '#2C3060',
    fontFamily: "'Sora', sans-serif",
    marginBottom: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  resumoBadge: {
    backgroundColor: '#C41E2C',
    color: '#fff',
    fontSize: '13px',
    fontWeight: '700',
    padding: '2px 10px',
    borderRadius: '20px',
  },
  painelConsolidado: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '16px',
  },
  alertaJejum: {
    backgroundColor: '#FEF3C7',
    border: '1px solid #F59E0B',
    borderRadius: '10px',
    padding: '12px',
  },
  alertaSemJejum: {
    backgroundColor: '#D1FAE5',
    border: '1px solid #10B981',
    borderRadius: '10px',
    padding: '12px',
  },
  alertaTitulo: {
    display: 'block',
    fontSize: '14px',
    color: '#111827',
    marginBottom: '3px',
  },
  alertaTexto: {
    fontSize: '12px',
    color: '#374151',
    lineHeight: '1.4',
  },
  prazoBox: {
    backgroundColor: '#EEF2FF',
    border: '1px solid #C7D2FE',
    borderRadius: '10px',
    padding: '10px 12px',
    fontSize: '13px',
    color: '#1E1B4B',
  },
  alertaApoio: {
    backgroundColor: '#FFF7ED',
    border: '1px solid #FB923C',
    borderRadius: '10px',
    padding: '11px 12px',
  },
  alertaApoioTitulo: {
    display: 'block',
    fontSize: '13px',
    color: '#9A3412',
    marginBottom: '3px',
  },
  alertaApoioTexto: {
    fontSize: '12px',
    color: '#7C2D12',
    lineHeight: '1.4',
  },
  restricoesBox: {
    backgroundColor: '#F9FAFB',
    border: '1px solid #E5E7EB',
    borderRadius: '10px',
    padding: '10px 12px',
  },
  restricoesTitulo: {
    display: 'block',
    fontSize: '12px',
    color: '#2C3060',
    marginBottom: '6px',
  },
  restricoesLista: {
    paddingLeft: '16px',
    margin: 0,
  },
  restricaoItem: {
    fontSize: '12px',
    color: '#4B5563',
    marginBottom: '4px',
    lineHeight: '1.35',
  },
  listaVazia: {
    color: '#9CA3AF',
    fontSize: '14px',
    textAlign: 'center',
    padding: '24px 0',
    lineHeight: '1.5',
  },
  listaExames: {
    listStyle: 'none',
    padding: 0,
    maxHeight: '280px',
    overflowY: 'auto',
  },
  itemExame: {
    padding: '10px 0',
    borderBottom: '1px solid #F3F4F6',
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '8px',
    marginBottom: '5px',
  },
  itemNome: {
    fontSize: '13px',
    color: '#2C3060',
    fontWeight: '700',
    lineHeight: '1.3',
  },
  itemRemover: {
    background: 'none',
    border: 'none',
    color: '#C41E2C',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    padding: 0,
    flexShrink: 0,
  },
  itemTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
    marginBottom: '5px',
  },
  itemJejum: {
    fontSize: '11px',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    padding: '2px 7px',
    borderRadius: '8px',
    fontWeight: '600',
  },
  itemSemJejum: {
    fontSize: '11px',
    color: '#065F46',
    backgroundColor: '#D1FAE5',
    padding: '2px 7px',
    borderRadius: '8px',
    fontWeight: '600',
  },
  itemPrazo: {
    fontSize: '11px',
    color: '#3730A3',
    backgroundColor: '#E0E7FF',
    padding: '2px 7px',
    borderRadius: '8px',
    fontWeight: '600',
  },
  itemApoio: {
    fontSize: '11px',
    color: '#9A3412',
    backgroundColor: '#FFEDD5',
    padding: '2px 7px',
    borderRadius: '8px',
    fontWeight: '700',
  },
  itemPreparo: {
    fontSize: '12px',
    color: '#4B5563',
    margin: 0,
    lineHeight: '1.4',
  },
  divisor: {
    height: '1px',
    backgroundColor: '#E5E7EB',
    margin: '16px 0',
  },
  campo: {
    marginBottom: '12px',
  },
  label: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#374151',
    display: 'block',
    marginBottom: '6px',
  },
  inputNome: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1.5px solid #D1D5DB',
    fontSize: '14px',
    color: '#111827',
    outline: 'none',
  },
  salvoMsg: {
    backgroundColor: '#D1FAE5',
    color: '#065F46',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: '8px',
  },
  botaoSalvar: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#C41E2C',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    marginBottom: '8px',
    boxShadow: '0 4px 12px rgba(196,30,44,0.22)',
  },
  botaoImprimir: {
    width: '100%',
    padding: '11px',
    backgroundColor: 'transparent',
    color: '#1AB5BB',
    border: '2px solid #1AB5BB',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
  },
}

export default Resultado