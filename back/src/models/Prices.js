import { DataTypes } from 'sequelize';

/**
 * Defines awarded prices by partner and film.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Prices model.
 */
const createPrices = (sequelize) => {
  const Prices = sequelize.define(
    'Prices',
    {
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      partner_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      price: {
        type: DataTypes.ENUM('low', 'normal', 'premium'),
        allowNull: false,
      },
    },
    {
      tableName: 'prices',
      timestamps: true,
      underscored: true,
    }
  );

  return Prices;
};

export default createPrices;
