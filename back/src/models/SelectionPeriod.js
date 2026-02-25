import { DataTypes } from 'sequelize';

/**
 * Defines the submission selection period used to authorize edits/submissions.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize SelectionPeriod model.
 */
const createSelectionPeriod = (sequelize) => {
  const SelectionPeriod = sequelize.define(
    'SelectionPeriod',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      startDate: {
        type: DataTypes.DATE,
        allowNull: false,
        validate: {
          isDate: true,
        },
      },
      endDate: {
        type: DataTypes.DATE,
        allowNull: false,
        validate: {
          isDate: true,
        },
      },
      isLocked: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'selection_periods',
      timestamps: true,
      underscored: false,
      validate: {
        endDateAfterStartDate() {
          const start = this.startDate ? new Date(this.startDate) : null;
          const end = this.endDate ? new Date(this.endDate) : null;

          if (!start || !end) return;
          if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return;

          if (end <= start) {
            throw new Error('endDate must be after startDate');
          }
        },
      },
    }
  );

  return SelectionPeriod;
};

export default createSelectionPeriod;
