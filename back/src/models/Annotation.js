import { DataTypes } from 'sequelize';

const createAnnotation = (sequelize) => {
  const Annotation = sequelize.define(
    'annotation',
    {
      content: {
        type: DataTypes.TEXT,
      },
      created_at: {
        type: DataTypes.DATE,
      },
      updated_at: {
        type: DataTypes.DATE,
      },
    },
    {
      timestamps: false,
    }
  );

  return Annotation;
};

export default createAnnotation;
