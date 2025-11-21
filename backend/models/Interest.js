const { DataTypes } = require('sequelize')

module.exports = (sequelize) => {
  const Interest = sequelize.define('Interest', {
    interest_id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    sender_id: {
      type: DataTypes.UUID,
      references: { model: 'clients', key: 'user_id' }
    },
    receiver_id: {
      type: DataTypes.UUID,
      references: { model: 'clients', key: 'user_id' }
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'ACCEPTED', 'DECLINED'),
      defaultValue: 'PENDING'
    },
    sent_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    responded_at: DataTypes.DATE
  }, {
    tableName: 'interests',
    timestamps: false
  })

  return Interest
}
