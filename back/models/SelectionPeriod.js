import { DataTypes, DATE, Sequelize } from "sequelize";

/**
 * 
 * @param {Sequelize} Sequelize 
 * @returns {Model} SelectionPeriod model   
 */

const createSelectionPeriod = (Sequelize)=> {

    const SelectionPeriod = Sequelize.define('SelectionPeriod', {
        endDate: {
            type: DataTypes.DATE,
        },
        
        isLocked: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
        }

    });
    return SelectionPeriod;
} ;

export default createSelectionPeriod;