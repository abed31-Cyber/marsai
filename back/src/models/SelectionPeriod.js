import { DataTypes } from 'sequelize';

/**
 * 
 * @param {Sequelize} Sequelize 
 * @returns {Model} SelectionPeriod model   
 */

const createSelectionPeriod = (sequelize) => {
  const SelectionPeriod = sequelize.define(
    'SelectionPeriod',
    {
      endDate: {
        type: DataTypes.DATE,
        primaryKey: true,
      },
      isLocked: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
    },
    {
      tableName: 'SelectionPeriod',
      timestamps: false,
      freezeTableName: true,
    }
  );

  return SelectionPeriod;
};

export default createSelectionPeriod;
