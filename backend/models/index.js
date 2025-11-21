const { Sequelize } = require('sequelize')
require('dotenv').config({ override: true })

const sequelize = new Sequelize(
  process.env.DB_NAME || 'freeboyar',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'password',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false
  }
)

// Import models
const ClientModel = require('./Client')
const ProfileModel = require('./Profile')
const InterestModel = require('./Interest')

const Client = ClientModel(sequelize)
const Profile = ProfileModel(sequelize)
const Interest = InterestModel(sequelize)

// Define associations
Client.hasOne(Profile, { foreignKey: 'user_id', as: 'profile' })
Profile.belongsTo(Client, { foreignKey: 'user_id', as: 'client' })

Client.hasMany(Interest, { foreignKey: 'sender_id', as: 'SentInterests' })
Client.hasMany(Interest, { foreignKey: 'receiver_id', as: 'ReceivedInterests' })
Interest.belongsTo(Client, { foreignKey: 'sender_id', as: 'Sender' })
Interest.belongsTo(Client, { foreignKey: 'receiver_id', as: 'Receiver' })

module.exports = {
  sequelize,
  Client,
  Profile,
  Interest,
  // Sync function (for dev; use migrations in production)
  sync: async () => {
    try {
      await sequelize.authenticate()
      console.log('✓ Database connected')
      await sequelize.sync({ alter: false })
      console.log('✓ Models synced')
    } catch (e) {
      console.error('✗ Database error:', e.message)
      process.exit(1)
    }
  }
}
