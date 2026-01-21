import { create } from "domain";
import { DataTypes, DATE, Sequelize } from "sequelize";


// i define the model director
export default (Sequelize) => {

    const DirectorProfil = Sequelize.define("director_profil", {
        user_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
            FOREIGNKEYS: true,
            references: {
                model: 'user',
                key: 'id'
            },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
        },
        first_name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        last_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        country: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        school: {
            type: DataTypes.STRING,
            allowNull: false,

        },
        social_links: {
            type: DataTypes.TEXT,
            allowNull: false,
        },

        birth_date: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        bio: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        created_at: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        updated_at: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        }
    })
    return DirectorProfil;

}
