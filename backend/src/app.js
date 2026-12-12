const express = require('express')
const cors = require('cors')
require('dotenv').config()

const rotas = require('./routes/routes')

const app = express()
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ mensagem: 'API GuideLab funcionando!' })
})

app.use(rotas)

module.exports = app