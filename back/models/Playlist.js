import { DataTypes } from 'sequelize';

const createPlaylist = (sequelize) => {
  const Playlist = sequelize.define('Playlist', {
    film_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      reference: {
        model: 'film',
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
  });

  return Playlist;
};

export default createPlaylist;
