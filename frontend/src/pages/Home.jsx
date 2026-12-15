import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function Home() {
  const [categorias, setCategorias] = useState([])
  const [selecionadas, setSelecionadas] = useState([])
  const [sexo, setSexo] = useState('')
  const [idade, setIdade] = useState('')

  const [termoBusca, setTermoBusca] = useState('')
  const [resultadosBusca, setResultadosBusca] = useState([])
  const [buscando, setBuscando] = useState(false)
  const [examesAvulsos, setExamesAvulsos] = useState([])

  const navigate = useNavigate()

  useEffect(() => {
    api.get('/categorias')
      .then(res => setCategorias(res.data))
      .catch(err => console.error('Erro ao carregar categorias:', err))
  }, [])

  useEffect(() => {
    const termo = termoBusca.trim()
    if (!termo) {
      setResultadosBusca([])
      setBuscando(false)
      return
    }

    setBuscando(true)
    const timer = setTimeout(() => {
      api.get('/exames', { params: { busca: termo } })
        .then(res => {
          setResultadosBusca(res.data)
          setBuscando(false)
        })
        .catch(err => {
          console.error('Erro ao buscar exames:', err)
          setBuscando(false)
        })
    }, 250)

    return () => clearTimeout(timer)
  }, [termoBusca])

  const toggleCategoria = (id) => {
    setSelecionadas(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  const toggleExameAvulso = (exame) => {
    setExamesAvulsos(prev =>
      prev.some(e => e.id === exame.id)
        ? prev.filter(e => e.id !== exame.id)
        : [...prev, exame]
    )
  }

  const handleKeyDown = (e, id) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggleCategoria(id)
    }
  }

  const podeAvancar = selecionadas.length > 0 || examesAvulsos.length > 0

  const buscar = () => {
    if (!podeAvancar) {
      alert('Selecione ao menos uma categoria ou adicione um exame pela busca.')
      return
    }
    navigate('/resultado', {
      state: {
        categorias: selecionadas,
        examesIniciais: examesAvulsos,
        sexo,
        idade
      }
    })
  }

  return (
    <div>
      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.heroContent}>
          <span style={styles.heroBadge}>Guia de Exames Laboratoriais</span>
          <h1 style={styles.heroTitulo}>
            Descubra quais exames<br />você deve fazer
          </h1>
          <p style={styles.heroSub}>
            Pesquise diretamente pelo nome ou sigla do exame, ou selecione as categorias
            para montar sua ficha unificada de preparo e jejum.
          </p>

          <div style={styles.perfilRow}>
            <div style={styles.campo}>
              <label style={styles.labelBranca} htmlFor="select-sexo">Sexo</label>
              <select
                id="select-sexo"
                value={sexo}
                onChange={e => setSexo(e.target.value)}
                style={styles.selectHero}
              >
                <option value="" style={{ backgroundColor: '#fff', color: '#111827' }}>
                  Não informar
                </option>
                <option value="M" style={{ backgroundColor: '#fff', color: '#111827' }}>
                  Masculino
                </option>
                <option value="F" style={{ backgroundColor: '#fff', color: '#111827' }}>
                  Feminino
                </option>
              </select>
            </div>
            <div style={styles.campo}>
              <label style={styles.labelBranca} htmlFor="input-idade">Idade</label>
              <input
                id="input-idade"
                type="number"
                placeholder="Ex: 35"
                value={idade}
                onChange={e => setIdade(e.target.value)}
                onKeyDown={e => (e.key === 'e' || e.key === 'E' || e.key === '+' || e.key === '-') && e.preventDefault()}
                style={{ ...styles.selectHero, width: '110px' }}
                min="1"
                max="120"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Conteudo */}
      <div style={styles.container}>

        {/* US01 - Busca rapida por nome, sigla ou sinonimo */}
        <section style={styles.buscaBox}>
          <div style={styles.buscaHeader}>
            <div>
              <h2 style={styles.secaoTitulo}>Buscar exame específico</h2>
              <p style={styles.secaoSub}>
                Consulte preparo, jejum e prazo digitando o nome, sigla ou sinônimo (ex.: AST, glicemia, acido urico, TSH)
              </p>
            </div>
            {examesAvulsos.length > 0 && (
              <span style={styles.contadorTeal}>
                {examesAvulsos.length} exame{examesAvulsos.length > 1 ? 's' : ''} na ficha
              </span>
            )}
          </div>

          <div style={styles.buscaInputRow}>
            <input
              type="text"
              value={termoBusca}
              onChange={e => setTermoBusca(e.target.value)}
              placeholder="Digite o nome, sigla ou sinônimo do exame..."
              style={styles.buscaInput}
              aria-label="Buscar exame por nome, sigla ou sinônimo"
            />
            {termoBusca && (
              <button
                type="button"
                onClick={() => setTermoBusca('')}
                style={styles.botaoLimpar}
              >
                Limpar
              </button>
            )}
          </div>

          {buscando && (
            <p style={styles.statusBusca}>Buscando exames...</p>
          )}

          {!buscando && termoBusca.trim() && resultadosBusca.length === 0 && (
            <p style={styles.statusBusca}>
              Nenhum exame encontrado para "{termoBusca}". Tente outra sigla ou selecione uma categoria abaixo.
            </p>
          )}

          {!buscando && resultadosBusca.length > 0 && (
            <div style={styles.listaResultados}>
              {resultadosBusca.map(exame => {
                const adicionado = examesAvulsos.some(e => e.id === exame.id)
                const jejumTexto = exame.jejum_horas > 0
                  ? `Jejum obrigatório: ${exame.jejum_horas}h`
                  : 'Jejum não obrigatório'
                const prazoTexto = exame.tempo_resultado ||
                  `${exame.prazo_dias_uteis || 1} ${(exame.prazo_dias_uteis || 1) === 1 ? 'dia útil' : 'dias úteis'}`

                return (
                  <div
                    key={exame.id}
                    style={{
                      ...styles.resultadoCard,
                      ...(adicionado ? styles.resultadoCardSel : {})
                    }}
                  >
                    <div style={styles.resultadoTopo}>
                      <div>
                        <strong style={styles.resultadoNome}>{exame.nome}</strong>
                        {exame.categoria && (
                          <span style={styles.tagCategoria}>{exame.categoria.nome}</span>
                        )}
                        {exame.sinonimos && (
                          <p style={styles.resultadoSinonimos}>
                            Siglas / Sinônimos: {exame.sinonimos}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleExameAvulso(exame)}
                        style={adicionado ? styles.botaoAdicionado : styles.botaoAdicionar}
                      >
                        {adicionado ? 'Na ficha (Remover)' : 'Adicionar à ficha'}
                      </button>
                    </div>

                    <p style={styles.resultadoDesc}>{exame.descricao}</p>

                    <div style={styles.tagsRow}>
                      <span style={exame.jejum_horas > 0 ? styles.tagJejum : styles.tagSemJejum}>
                        {jejumTexto}
                      </span>
                      <span style={styles.tagPrazo}>
                        Prazo: {prazoTexto}
                      </span>
                      {exame.laboratorio_apoio && (
                        <span style={styles.tagApoio}>
                          Laboratório de apoio externo
                        </span>
                      )}
                    </div>

                    {exame.preparo && (
                      <p style={styles.resultadoDetalhe}>
                        <strong>Preparo:</strong> {exame.preparo}
                      </p>
                    )}
                    {exame.restricoes && (
                      <p style={styles.resultadoDetalhe}>
                        <strong>Restrições:</strong> {exame.restricoes}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {examesAvulsos.length > 0 && (
            <div style={styles.barraAvulsos}>
              <div style={styles.avulsosTexto}>
                <strong>Selecionados na busca:</strong>{' '}
                {examesAvulsos.map(e => e.nome).join(', ')}
              </div>
              <button type="button" onClick={buscar} style={styles.botaoIrFicha}>
                Abrir ficha unificada
              </button>
            </div>
          )}
        </section>

        {/* Selecao por categorias */}
        <div style={styles.secaoHeader}>
          <div>
            <h2 style={styles.secaoTitulo}>Ou escolha por categorias</h2>
            <p style={styles.secaoSub}>
              Clique nas categorias para receber sugestões de acordo com seu perfil
            </p>
          </div>
          {selecionadas.length > 0 && (
            <span style={styles.contadorBadge}>
              {selecionadas.length} selecionada{selecionadas.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div style={styles.grid}>
          {categorias.map(cat => {
            const sel = selecionadas.includes(cat.id)
            return (
              <div
                key={cat.id}
                onClick={() => toggleCategoria(cat.id)}
                onKeyDown={(e) => handleKeyDown(e, cat.id)}
                tabIndex={0}
                role="button"
                aria-pressed={sel}
                style={{ ...styles.card, ...(sel ? styles.cardSel : {}) }}
              >
                {sel && <div style={styles.check}>Selecionada</div>}
                <strong style={styles.nomeCategoria}>{cat.nome}</strong>
                <p style={styles.descCategoria}>{cat.descricao}</p>
              </div>
            )
          })}
        </div>

        <button
          type="button"
          onClick={buscar}
          disabled={!podeAvancar}
          style={{
            ...styles.botao,
            ...(!podeAvancar ? styles.botaoOff : {})
          }}
        >
          Ver exames e gerar ficha unificada
        </button>

        <p style={styles.aviso}>
          Este site é um guia informativo e não substitui a orientação médica.
        </p>

      </div>
    </div>
  )
}

const styles = {
  hero: {
    background: 'linear-gradient(135deg, #1AB5BB 0%, #0D8A8F 100%)',
    padding: '56px 24px',
    display: 'flex',
    justifyContent: 'center',
  },
  heroContent: {
    maxWidth: '860px',
    width: '100%',
  },
  heroBadge: {
    display: 'inline-block',
    backgroundColor: 'rgba(255,255,255,0.2)',
    color: '#fff',
    padding: '5px 16px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '18px',
    letterSpacing: '0.4px',
  },
  heroTitulo: {
    color: '#FFFFFF',
    fontSize: '36px',
    fontWeight: '700',
    marginBottom: '14px',
    lineHeight: '1.2',
    fontFamily: "'Sora', sans-serif",
  },
  heroSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: '16px',
    marginBottom: '28px',
    lineHeight: '1.6',
    maxWidth: '640px',
  },
  perfilRow: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  campo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  labelBranca: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: '13px',
    fontWeight: '600',
  },
  selectHero: {
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1.5px solid rgba(255,255,255,0.35)',
    fontSize: '14px',
    backgroundColor: 'rgba(255,255,255,0.16)',
    color: '#fff',
    outline: 'none',
    minWidth: '160px',
  },
  container: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '36px 20px 64px',
  },
  buscaBox: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E5E7EB',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '36px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
  },
  buscaHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '16px',
    flexWrap: 'wrap',
  },
  buscaInputRow: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  buscaInput: {
    flex: 1,
    padding: '13px 16px',
    borderRadius: '10px',
    border: '1.5px solid #D1D5DB',
    fontSize: '15px',
    color: '#111827',
    outline: 'none',
    backgroundColor: '#F9FAFB',
  },
  botaoLimpar: {
    padding: '12px 16px',
    borderRadius: '10px',
    border: '1px solid #D1D5DB',
    backgroundColor: '#FFFFFF',
    color: '#374151',
    fontSize: '14px',
    fontWeight: '600',
  },
  statusBusca: {
    marginTop: '14px',
    fontSize: '14px',
    color: '#6B7280',
  },
  listaResultados: {
    marginTop: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  resultadoCard: {
    border: '1.5px solid #E5E7EB',
    borderRadius: '12px',
    padding: '16px',
    backgroundColor: '#F8F9FB',
  },
  resultadoCardSel: {
    borderColor: '#1AB5BB',
    backgroundColor: '#F0FDFA',
  },
  resultadoTopo: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '8px',
    flexWrap: 'wrap',
  },
  resultadoNome: {
    fontSize: '16px',
    color: '#2C3060',
    marginRight: '8px',
    fontFamily: "'Sora', sans-serif",
  },
  tagCategoria: {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: '600',
    backgroundColor: '#E5E7EB',
    color: '#374151',
    padding: '2px 8px',
    borderRadius: '10px',
  },
  resultadoSinonimos: {
    fontSize: '12px',
    color: '#6B7280',
    marginTop: '3px',
  },
  resultadoDesc: {
    fontSize: '13px',
    color: '#4B5563',
    marginBottom: '10px',
  },
  tagsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '10px',
  },
  tagJejum: {
    fontSize: '12px',
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    padding: '3px 10px',
    borderRadius: '12px',
    fontWeight: '600',
  },
  tagSemJejum: {
    fontSize: '12px',
    backgroundColor: '#D1FAE5',
    color: '#065F46',
    padding: '3px 10px',
    borderRadius: '12px',
    fontWeight: '600',
  },
  tagPrazo: {
    fontSize: '12px',
    backgroundColor: '#E0E7FF',
    color: '#3730A3',
    padding: '3px 10px',
    borderRadius: '12px',
    fontWeight: '600',
  },
  tagApoio: {
    fontSize: '12px',
    backgroundColor: '#FFEDD5',
    color: '#9A3412',
    padding: '3px 10px',
    borderRadius: '12px',
    fontWeight: '700',
  },
  resultadoDetalhe: {
    fontSize: '13px',
    color: '#374151',
    marginTop: '4px',
    lineHeight: '1.45',
  },
  botaoAdicionar: {
    padding: '8px 14px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#1AB5BB',
    color: '#FFFFFF',
    fontSize: '13px',
    fontWeight: '600',
    whiteSpace: 'nowrap',
  },
  botaoAdicionado: {
    padding: '8px 14px',
    borderRadius: '8px',
    border: '1.5px solid #C41E2C',
    backgroundColor: '#FFFFFF',
    color: '#C41E2C',
    fontSize: '13px',
    fontWeight: '600',
    whiteSpace: 'nowrap',
  },
  barraAvulsos: {
    marginTop: '16px',
    padding: '14px 16px',
    borderRadius: '10px',
    backgroundColor: '#E0F7F8',
    border: '1px solid #1AB5BB',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  avulsosTexto: {
    fontSize: '13px',
    color: '#2C3060',
    flex: 1,
  },
  botaoIrFicha: {
    padding: '9px 16px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#C41E2C',
    color: '#FFFFFF',
    fontSize: '13px',
    fontWeight: '700',
    whiteSpace: 'nowrap',
  },
  secaoHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
    gap: '12px',
    flexWrap: 'wrap',
  },
  secaoTitulo: {
    fontSize: '21px',
    color: '#2C3060',
    fontFamily: "'Sora', sans-serif",
  },
  secaoSub: {
    color: '#6B7280',
    fontSize: '14px',
    marginTop: '4px',
  },
  contadorBadge: {
    backgroundColor: '#C41E2C',
    color: '#fff',
    fontSize: '13px',
    fontWeight: '700',
    padding: '5px 14px',
    borderRadius: '20px',
    whiteSpace: 'nowrap',
  },
  contadorTeal: {
    backgroundColor: '#1AB5BB',
    color: '#fff',
    fontSize: '13px',
    fontWeight: '700',
    padding: '5px 14px',
    borderRadius: '20px',
    whiteSpace: 'nowrap',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
    gap: '16px',
    marginBottom: '28px',
  },
  card: {
    position: 'relative',
    padding: '24px 16px',
    borderRadius: '14px',
    border: '2px solid #E5E7EB',
    cursor: 'pointer',
    textAlign: 'center',
    backgroundColor: '#fff',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
    transition: 'all 0.2s ease',
    userSelect: 'none',
    outline: 'none',
  },
  cardSel: {
    border: '2px solid #1AB5BB',
    backgroundColor: '#E0F7F8',
    boxShadow: '0 4px 16px rgba(26,181,187,0.18)',
    transform: 'translateY(-2px)',
  },
  check: {
    display: 'inline-block',
    marginBottom: '8px',
    padding: '2px 10px',
    borderRadius: '12px',
    backgroundColor: '#1AB5BB',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '700',
  },
  nomeCategoria: {
    fontSize: '16px',
    color: '#2C3060',
    display: 'block',
    marginBottom: '6px',
    fontWeight: '700',
  },
  descCategoria: {
    fontSize: '13px',
    color: '#6B7280',
    lineHeight: '1.4',
  },
  botao: {
    display: 'block',
    width: '100%',
    padding: '17px',
    backgroundColor: '#C41E2C',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    marginBottom: '18px',
    boxShadow: '0 4px 16px rgba(196,30,44,0.28)',
  },
  botaoOff: {
    backgroundColor: '#D1D5DB',
    boxShadow: 'none',
    cursor: 'not-allowed',
  },
  aviso: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: '13px',
  }
}

export default Home