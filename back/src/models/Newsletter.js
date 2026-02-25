import { DataTypes } from 'sequelize';

/**
 * Defines newsletter subscriptions.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Newsletter model.
 */
const createNewsletter = (sequelize) => {
  const Newsletter = sequelize.define(
    'Newsletter',
    {
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
          isEmail: true,
          len: [5, 254],
        },
      },
      language_pref: {
        type: DataTypes.ENUM('fr', 'en'),
        allowNull: false,
        defaultValue: 'en',
      },
      consent_at: {
        type: DataTypes.DATE,
        allowNull: false,
        validate: {
          isDate: true,
        },
      },
    },
    {
      timestamps: false,
    }
  );

  return Newsletter;
};

export default createNewsletter;
