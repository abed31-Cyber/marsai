import { DataTypes } from "sequelize";
import { Sequelize } from "sequelize";


// Je define le modèle User
export default (sequelize) => {
  const User = sequelize.define("User", {
 
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM("admin", "jury", "director"),
      allowNull: false
    }
});
return User;
}
