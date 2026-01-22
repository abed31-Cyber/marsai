import { DataTypes } from "sequelize";
import { Sequelize } from "sequelize";


export default (sequelize) => {
  const Logo = sequelize.define("Logo", {
        logo_url: {
            type: DataTypes.TEXT,
            allowNull: false,
            unique: true,
        }
    });
    return Logo;
}
