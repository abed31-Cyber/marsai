// import argon2 from 'argon2';
import { DataTypes } from 'sequelize';

/**
 * Defines the User model used for authentication and role-based access.
 * @param {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize User model.
 */
const createUser = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      email: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
        validate: {
          notEmpty: true,
          isEmail: true,
          len: [5, 254],
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [6, 255],
        },
      },
      role: {
        type: DataTypes.ENUM('admin', 'comite', 'director', 'realisateur', 'jury', 'visitor'),
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      timestamps: false,
    }
  );

  // // Hachage avant création
  // User.beforeCreate(async (user) => {
  //   user.password = await argon2.hash(user.password);
  // });

  // // Hachage avant mise à jour si le password change
  // User.beforeUpdate(async (user) => {
  //   if (user.changed('password')) {
  //     user.password = await argon2.hash(user.password);
  //   }
  // });

  return User;
};

export default createUser;
