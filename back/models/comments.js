'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Comments = sequelize.define(
    'Comments',
    {
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      jury_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      tableName: 'comments',
      timestamps: true,
      underscored: true,
    }
  );

  return Comments;
};