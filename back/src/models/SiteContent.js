import { DataTypes } from 'sequelize';

const SiteContent = (sequelize) => {
  return sequelize.define('SiteContent', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    key: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'main_config',
      unique: true
    },
    content: {
      type: DataTypes.JSON,
      allowNull: false
    }
  }, {
    tableName: 'SiteContents',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });
};

export default SiteContent;
