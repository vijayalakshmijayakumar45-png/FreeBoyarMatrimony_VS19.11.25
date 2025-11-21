const { DataTypes } = require('sequelize')

module.exports = (sequelize) => {
  const Client = sequelize.define('Client', {
    user_id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    phone_number: {
      type: DataTypes.STRING,
      unique: true
    },
    password_hash: {
      type: DataTypes.STRING,
      allowNull: false
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    membership_plan: {
      type: DataTypes.ENUM('FREE', 'GOLD', 'PLATINUM'),
      defaultValue: 'FREE'
    },
    plan_expires_at: DataTypes.DATE,
    created_by: {
      type: DataTypes.ENUM('Admin', 'User'),
      defaultValue: 'User'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'clients',
    timestamps: false
  })

  return Client
}
