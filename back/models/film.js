const { DataTypes } = require('sequelize');

export default (sequelize) => {

    const film = sequelize.define('film', {

        title: {
            type: DataTypes.TEXT,
        },
        synopsis: {
            type: DataTypes.TEXT,
        },
        country: {
            type: DataTypes.STRING
        },
        duration_seconds: {
            type: DataTypes.BIGINT,
        },
        music_credits: {
            type: DataTypes.TEXT
        },
        rights_confirmed: {
            type: DataTypes.BOOLEAN
        }
        created_at: {
            type: DataTypes.TIME,
        },
        updated_at: {
            type: DataTypes.TIME,
        },

    });
    return annotation;
}