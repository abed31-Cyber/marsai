import { DataTypes } from 'sequelize';

const createFilm = (sequelize) => {
  const Film = sequelize.define('film', {
    title: {
      type: DataTypes.TEXT(255),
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
      type: DataTypes.STRING(100),
    },
    language: {
      type: DataTypes.STRING(100),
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
      type: DataTypes.STRING(2048),
    
    },
    poster_thumb_url: {
      type: DataTypes.STRING(2048),
    },
    subtitles: {
      type: DataTypes.STRING,
    },
    video_url: {
      type: DataTypes.STRING(2048),
    },
    yt_status: {
      type: DataTypes.ENUM,
    },
    yt_reason_message: {
      type: DataTypes.TEXT,
    },
    selection_status: {
      type: DataTypes.ENUM,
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
      type: DataTypes.ENUM,
    },
    ai_tool_name: {
      type: DataTypes.STRING,
    },
  });

  return Film;
};

export default createFilm;
