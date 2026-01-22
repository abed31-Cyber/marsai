import { DataTypes } from "sequelize";

export default (sequelize) => {
    const Playlist = sequelize.define("Playlist", {

        film_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            reference: {
                model: 'film',
                key: 'id'
            }
        },
        good_music: {
            type: DataTypes.BOOLEAN,
            allowNull: true
        },
        good_scenario: {
            type: DataTypes.BOOLEAN,
            allowNull: true
        },

    });
    return Playlist;
}