const { DataTypes } = require('sequelize');

export default (sequelize) => {

    const annotation = sequelize.define('annotation', {
        content: {
            type: DataTypes.TEXT,
        },
        created_at: {
            type: DataTypes.TIME,
        },
        updated_at: {
            type: DataTypes.TIME,
        }
    });
    return annotation;
}