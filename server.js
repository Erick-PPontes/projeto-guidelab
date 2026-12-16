require('dotenv').config()

const app = require('./backend/src/app')
const sincronizar = require('./backend/src/database/sync')
const { popularSeVazio } = require('./backend/src/database/seed')

const PORT = process.env.PORT || 3001

sincronizar()
  .then(() => popularSeVazio())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`)
    })
  })
  .catch((erro) => {
    console.error('Falha fatal: O servidor não iniciou porque o banco deu erro.', erro)
    process.exit(1)
  })