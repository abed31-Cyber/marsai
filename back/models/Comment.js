import { DataTypes } from 'sequelize';


// i define the model Comment 
const createComments = (sequelize) => {
  const Comments = sequelize.define(
    'Comments',
    {
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      jury_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      tableName: 'comments',
      timestamps: true,
      underscored: true,
    }
  );

  return Comments;
};

export default createComments;
