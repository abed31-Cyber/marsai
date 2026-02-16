import { DataTypes } from 'sequelize';

/**
 * Defines annotations written by committee members on films.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Annotation model.
 */
const createAnnotation = (sequelize) => {
  const Annotation = sequelize.define(
    'Annotation',
    {
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          min: 1,
        },
      },
      comite_member_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          min: 1,
        },
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: true,
        validate: {
          len: [0, 4000],
        },
      },
    },
    {
      tableName: 'annotations',
      timestamps: true,
      underscored: true,
    }
  );

  return Annotation;
};

export default createAnnotation;
