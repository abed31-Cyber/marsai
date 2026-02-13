import { DataTypes } from 'sequelize';

/**
 * Defines collaborators attached to a film submission.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Collaborator model.
 */
const createCollaborator = (sequelize) => {
  const Collaborator = sequelize.define(
    'Collaborator',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      civility: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
          len: [1, 20],
        },
      },
      fullname: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [2, 120],
        },
      },
      profession: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
          len: [2, 120],
        },
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          isEmail: true,
          len: [5, 254],
        },
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          is: /^[0-9+()\s.-]{6,30}$/i,
        },
      },
    },
    {
      tableName: 'collaborators',
      timestamps: false,
    }
  );

  return Collaborator;
};

export default createCollaborator;
