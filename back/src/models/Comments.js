import { DataTypes } from 'sequelize';

/**
 * Defines jury comments attached to films.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Comments model.
 */
const createComments = (sequelize) => {
  const Comments = sequelize.define(
    'Comments',
    {
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      jury_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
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
    },
    {
      tableName: 'comments',
      timestamps: true,
      underscored: true,
      paranoid: true,
      deletedAt: 'deleted_at',
    }
  );

  return Comments;
};

export default createComments;
