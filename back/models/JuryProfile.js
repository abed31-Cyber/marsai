import { DataTypes } from "sequelize";
import { Sequelize } from "sequelize";


export default (sequelize) => {
  const JuryProfile = sequelize.define('JuryProfile', {
        user_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            references: {
                model: 'Users', 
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
        job: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        pdp_url: {
          type: DataTypes.TEXT,
            allowNull: false,
        },
        bio: {
            type: DataTypes.TEXT,
            allowNull: false,
        }
    });
    return JuryProfile;
}
