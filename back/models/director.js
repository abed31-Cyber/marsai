const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {

    const Director = sequelize.define('Director', {
        user_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            references: {
                model: 'Users', // 'Users' est le nom de la table généré par Sequelize pour le modèle 'User'
                key: 'id'
            }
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
        },
        birth_date: {
           type: DataTypes.DATE,
        },
        bio: {
            type: DataTypes.TEXT,
        }
    });
    return Director;
}
