import { DataTypes } from 'sequelize';

/**
 * Defines logo assets displayed in the platform.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Logo model.
 */
const createLogo = (sequelize) => {
  const Logo = sequelize.define(
    'Logo',
    {
      logo_url: {
        type: DataTypes.TEXT,
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
          isUrl: true,
          len: [5, 2048],
        },
      },
    },
    {
      timestamps: false,
    }
  );

  return Logo;
};

export default createLogo;
