const { DataTypes } = require('sequelize');

export default (sequelize) => {

    const film = sequelize.define('film', {

        title: {
            type: DataTypes.TEXT,
        },
        synopsis: {
            type: DataTypes.TEXT,
        },
        year: {
            type: DataTypes.BIGINT
        },
        duration_seconds: {
            type: DataTypes.BIGINT
        },
        country: {
            type: DataTypes.STRING
        },
        language: {
            type: DataTypes.STRING
        },
        music_credits: {
            type: DataTypes.TEXT
        },
        rights_confirmed: {
            type: DataTypes.BOOLEAN
        },
        promo_consent: {
            type: DataTypes.BOOLEAN
        },
        rules_acceptation: {
            type: DataTypes.BOOLEAN
        },
        rules_accepted_at: {
            type: DataTypes.TIME
        },
        poster_url: {
            type: DataTypes.STRING
        },
        poster_thumb_url: {
            type: DataTypes.STRING
        },
        subtitles: {
            type: DataTypes.STRING
        },
        video_url: {
            type: DataTypes.STRING
        },
        yt_status: {
            type: DataTypes.ENUM
        },
        yt_reason_message: {
            type: DataTypes.TEXT
        },
        selection_status: {
            type: DataTypes.ENUM
        },
        view_count: {
            type: DataTypes.BIGINT
        },
        created_at: {
            type: DataTypes.TIME
        },
        updated_at: {
            type: DataTypes.TIME
        },
        ai_tool_domain: {
            type: DataTypes.ENUM
        },
        ai_tool_name: {
            type: DataTypes.STRING
        }
    });
    return film;
}