import { DataTypes } from 'sequelize';
import argon2 from 'argon2';

/** 
 * Defines the User model, representing any person interacting with the platform.
 * @param {object} sequelize - Sequelize instance.
 * @returns {object} User model
 **/

const createUser = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
          msg: 'Cette adresse email est déjà utilisée.',
        },
        validate: {
          isEmail: {
            msg: 'Veuillez fournir une adresse email valide.',
          },
        },
      },

      password: {
        type: DataTypes.STRING,
        allowNull: false,
        // La validation de complexité se fait côté service / contrôleur
      },

      role: {
        type: DataTypes.ENUM('admin', 'comite', 'director', 'jury', 'visitor'),
        allowNull: false,
        defaultValue: 'visitor',
      },

      tableName: 'User',
      timestamps: true,

      hooks: {
        beforeSave: async (user) => {
          if (user.changed('password')) {
            user.password = await argon2.hash(user.password);
          }
        },
      },
    }
  );

  /**
   * Instance method: verify password
   * @param {string} password
   * @returns {Promise<boolean>}
   */
  User.prototype.verifyPassword = async function (password) {
    return argon2.verify(this.password, password);
  };

  return User;
};

export default createUser;
