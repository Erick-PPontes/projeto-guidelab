const { DataTypes, Model } = require('sequelize')
const sequelize = require('../database/database')
const Categoria = require('./Categoria')

class Exame extends Model {}

Exame.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  sinonimos: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: ''
  },
  descricao: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  jejum: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  jejum_horas: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  preparo: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  restricoes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tempo_resultado: {
    type: DataTypes.STRING,
    allowNull: true
  },
  prazo_dias_uteis: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  laboratorio_apoio: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  categoria_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Categoria,
      key: 'id'
    }
  }
}, {
  sequelize,
  modelName: 'Exame',
  tableName: 'exames',
  timestamps: true
})

Exame.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' })

module.exports = Exame