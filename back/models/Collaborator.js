import { DataTypes } from "sequelize";

export default (sequelize) =>
  sequelize.define("collaborator", {

    civility: DataTypes.STRING,
    fullname: DataTypes.STRING,
    profession: DataTypes.STRING,
    email: DataTypes.STRING
  }, {
    tableName: "collaborator",
    timestamps: false
  });