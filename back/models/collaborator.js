import { DataTypes } from "sequelize";

export default (sequelize) =>
  sequelize.define("collaborator", {
    film_id: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    civility: DataTypes.STRING,
    fullname: DataTypes.STRING,
    profession: DataTypes.STRING,
    email: DataTypes.STRING
  }, {
    tableName: "collaborators",
    timestamps: false
  });