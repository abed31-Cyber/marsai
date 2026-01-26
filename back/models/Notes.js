import { DataTypes } from 'sequelize';
import Sequelize from 'sequelize';

/** 
* i define the model Notes
* @params {sequelize}  Sequelize instance
* @return{Notes}  Notes model **/



export const createNotes = (sequelize) => {
  const Notes = sequelize.define('Notes', {
    score: {
      type: DataTypes.INTEGER
    },
    comment: {
      type: DataTypes.TEXT,
    },
    userId: {
      type: DataTypes.INTEGER
    },
    filmId: {
      type: DataTypes.INTEGER
    },
    created_at: {
      type: DataTypes.TIME,
    },
    updated_at: {
      type: DataTypes.TIME,
    },
  });

  return Notes;
};

export default createNotes;
