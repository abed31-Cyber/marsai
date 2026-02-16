import { DataTypes } from 'sequelize';

/**
 * Defines playlist preferences linked to films.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Playlist model.
 */
const createPlaylist = (sequelize) => {
  const Playlist = sequelize.define(
    'Playlist',
    {
      film_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        validate: {
          min: 1,
        },
        references: {
          model: 'films',
          key: 'id',
        },
      },
      good_music: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      good_scenario: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
    },
    {
      timestamps: false,
    }
  );

  return Playlist;
};

export default createPlaylist;
