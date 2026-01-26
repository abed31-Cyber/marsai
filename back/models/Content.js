import { DataTypes, Sequelize } from "sequelize";

/*@params{Sequelize}  Sequelize instance*/
/*@return{Content}  Content model */

// i define the model Content

export const creatContent = (Sequelize)=> {

    const Content = Sequelize.define('content', {


    })
    return Content;
}

export default creatContent;