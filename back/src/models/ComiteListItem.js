import { DataTypes } from 'sequelize';

/**
 * Defines mapping rows between committee lists and films.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize ComiteListItem model.
 */
const createComiteListItem = (sequelize) => {
  const ComiteListItem = sequelize.define(
    'ComiteListItem',
    {
      list_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      comite_member_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
    },
    {
      tableName: 'comite_list_items',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return ComiteListItem;
};

export default createComiteListItem;
