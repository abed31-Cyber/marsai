import { DataTypes } from 'sequelize';

/**
 * Defines manual/automatic assignments between films and committee members.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize FilmAssignment model.
 */
const createFilmAssignment = (sequelize) => {
  const FilmAssignment = sequelize.define(
    'FilmAssignment',
    {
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
      tableName: 'film_assignments',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return FilmAssignment;
};

export default createFilmAssignment;
