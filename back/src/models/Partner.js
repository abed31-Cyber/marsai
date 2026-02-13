import { DataTypes } from 'sequelize';

/**
 * Defines partner organizations and their public links.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Partner model.
 */
const createPartner = (sequelize) => {
  const Partner = sequelize.define(
    'Partner',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 120],
        },
      },
      logo_url: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          isUrl: true,
          len: [5, 2048],
        },
      },
      website_url: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          isUrl: true,
          len: [5, 2048],
        },
      },
      prices_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          min: 1,
        },
      },
    },
    {
      tableName: 'partners',
      timestamps: true,
      underscored: true,
    }
  );

  return Partner;
};

export default createPartner;
