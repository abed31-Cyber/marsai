import e from "express";
import { DataTypes, Sequelize } from "sequelize";

/** 
  @params {Sequelize}  Sequelize instance
@return {Ticket}  Ticket model 

**/


// i define the model Ticket
export const createTicket = (Sequelize) => {
    const Ticket = Sequelize.define('Ticket', {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true
        },
        movie_id: {
            type: DataTypes.BIGINT,
            allowNull: false
        },
        reporter_id: {
            type: DataTypes.BIGINT,
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('open', 'in_progress', 'closed'),
            allowNull: false
        },
        content: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        nptifications_sent: {
            type: DataTypes.BOOLEAN,
            allowNull: false
        },

        tableName: 'Ticket',
        timestamps: true

    })
    return Ticket;
}
export default createTicket;