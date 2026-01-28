import { DataTypes } from 'sequelize';

const createFilm = (sequelize) => {
  const Film = sequelize.define(
    'Film',
    {
      title: {
        type: DataTypes.TEXT,
      },
      synopsis: {
        type: DataTypes.TEXT,
      },
      year: {
        type: DataTypes.BIGINT,
      },
      duration_seconds: {
        type: DataTypes.BIGINT,
      },
      country: {
        type: DataTypes.STRING,
      },
      language: {
        type: DataTypes.STRING,
      },
      music_credits: {
        type: DataTypes.TEXT,
      },
      rights_confirmed: {
        type: DataTypes.BOOLEAN,
      },
      promo_consent: {
        type: DataTypes.BOOLEAN,
      },
      rules_acceptation: {
        type: DataTypes.BOOLEAN,
      },
      rules_accepted_at: {
        type: DataTypes.TIME,
      },
      poster_url: {
        type: DataTypes.STRING,
      },
      poster_thumb_url: {
        type: DataTypes.STRING,
      },
      subtitles: {
        type: DataTypes.STRING,
      },
      video_url: {
        type: DataTypes.STRING,
      },
      yt_status: {
        type: DataTypes.STRING,
      },
      yt_reason_message: {
        type: DataTypes.TEXT,
      },
      selection_status: {
        type: DataTypes.STRING,
      },
      view_count: {
        type: DataTypes.BIGINT,
      },
      created_at: {
        type: DataTypes.TIME,
      },
      updated_at: {
        type: DataTypes.TIME,
      },
      ai_tool_domain: {
        type: DataTypes.STRING,
      },
      ai_tool_name: {
        type: DataTypes.STRING,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'Users',
          key: 'id'
        }
      },
      director_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'DirectorProfils',
          key: 'id'
        }
      },
    },
    {
      timestamps: false,
      tableName: 'films',
    }
  );

  return Film;
};

export default createFilm;
