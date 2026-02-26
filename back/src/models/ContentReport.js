import { DataTypes } from 'sequelize';

/**
 * Defines user content reports (tickets) for films moderation.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize ContentReport model.
 */
const createContentReport = (sequelize) => {
  const ContentReport = sequelize.define(
    'ContentReport',
    {
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      reporter_user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: true,
        validate: {
          len: [0, 4000],
        },
      },
      status: {
        type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      decision_note: {
        type: DataTypes.TEXT,
        allowNull: true,
        validate: {
          len: [0, 4000],
        },
      },
      reviewed_by_user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          min: 1,
        },
      },
      reviewed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'content_reports',
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return ContentReport;
};

export default createContentReport;
