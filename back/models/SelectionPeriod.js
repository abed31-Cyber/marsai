import { DataTypes, DATE, Sequelize } from "sequelize";

/**
 * 
 * @param {Sequelize} Sequelize 
 * @returns {Model} SelectionPeriod model   
 */
// je définis une fonction qui crée le modèle SelectionPeriod dans la BDD
const createSelectionPeriod = (Sequelize) => {
    // je récupère la connexion à la BDD avec Sequelize
    const createSelectionPeriod = (Sequelize) => {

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
    };

}
//  J'exporte la fonction de création du modèle
export default createSelectionPeriod;