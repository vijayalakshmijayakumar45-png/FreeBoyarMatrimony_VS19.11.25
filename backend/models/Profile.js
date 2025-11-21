const { DataTypes } = require('sequelize')

module.exports = (sequelize) => {
  const Profile = sequelize.define('Profile', {
    profile_id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      unique: true,
      references: { model: 'clients', key: 'user_id' }
    },
    full_name: DataTypes.STRING,
    gender: DataTypes.ENUM('MALE', 'FEMALE', 'OTHER'),
    date_of_birth: DataTypes.DATE,
    height_cm: DataTypes.INTEGER,
    marital_status: DataTypes.ENUM('NEVER_MARRIED', 'DIVORCED', 'WIDOWED', 'SEPARATED'),
    mother_tongue: DataTypes.STRING,
    caste: {
      type: DataTypes.STRING,
      defaultValue: 'Boyar'
    },
    sub_caste: DataTypes.STRING,
    star: DataTypes.STRING,
    rasi: DataTypes.STRING,
    education_level: DataTypes.STRING,
    occupation: DataTypes.STRING,
    annual_income_lacs: DataTypes.DECIMAL(10, 2),
    city: DataTypes.STRING,
    state: DataTypes.STRING,
    country: {
      type: DataTypes.STRING,
      defaultValue: 'India'
    },
    about_me: DataTypes.TEXT,
    partner_prefs: {
      type: DataTypes.JSON,
      defaultValue: {}
    },
    profile_photo_url: DataTypes.STRING,
    gallery_photos: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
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
    tableName: 'profiles',
    timestamps: false
  })

  return Profile
}
