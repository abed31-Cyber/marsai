import { DataTypes } from "sequelize";
import { Sequelize } from "sequelize";


export default (sequelize) => {
  const Newsletter = sequelize.define("Newsletter", {
        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: true,
        },
        language_pref: {
            type: DataTypes.ENUM("fr", "en"),
            allowNull: false,
            defaultValue: "en",
        },
        consent_at: {
            type: DataTypes.DATE,
            allowNull: false,
        }
    });
    return Newsletter;
}
