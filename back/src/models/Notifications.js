import { DataTypes } from 'sequelize';

/**
 * Defines user notifications shown in dashboards.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Notification model.
 */
const createNotification = (sequelize) => {
  const Notification = sequelize.define(
    'Notification',
    { 
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      type: {
        type: DataTypes.ENUM('INFO', 'WARNING', 'ERROR'),
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 120],
        },
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 4000],
        },
      },
      read_at: {
        type: DataTypes.DATE,
        allowNull: true,
        validate: {
          isDate: true,
        },
      },
    },
    {
      tableName: 'notifications',
      timestamps: true,
      underscored: true,
      updatedAt: false,
    }
  );

  return Notification;
};

export default createNotification;
