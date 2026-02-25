import { DataTypes } from 'sequelize';

/**
 * Defines personal committee lists used to triage assigned films.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize ComiteList model.
 */
const createComiteList = (sequelize) => {
  const ComiteList = sequelize.define(
    'ComiteList',
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 80],
        },
      },
      is_default: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'comite_lists',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return ComiteList;
};

export default createComiteList;
