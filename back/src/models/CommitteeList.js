import { DataTypes } from 'sequelize';

const createCommitteeList = (sequelize) => {
  const CommitteeList = sequelize.define(
    'CommitteeList',
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      is_default: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'committee_lists',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return CommitteeList;
};

export default createCommitteeList;
