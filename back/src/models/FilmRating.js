import { DataTypes } from 'sequelize';

/**
 * Defines committee ratings for films.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize FilmRating model.
 */
const createFilmRating = (sequelize) => {
  const FilmRating = sequelize.define(
    'FilmRating',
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
      score: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 0,
          max: 10,
        },
      },
    },
    {
      tableName: 'film_ratings',
      timestamps: true,
      underscored: true,
      paranoid: true,
      deletedAt: 'deleted_at',
    }
  );

  return FilmRating;
};

export default createFilmRating;
