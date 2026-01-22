import { DataTypes } from 'sequelize';

const createAnnotation = (sequelize) => {
  const Annotation = sequelize.define('annotation', {
    content: {
      type: DataTypes.TEXT,
    },
    created_at: {
      type: DataTypes.TIME,
    },
    updated_at: {
      type: DataTypes.TIME,
    },
  });

  return Annotation;
};

export default createAnnotation;
