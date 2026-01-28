import { DataTypes } from 'sequelize';

const createCommitteeListItem = (sequelize) => {
  const CommitteeListItem = sequelize.define(
    'CommitteeListItem',
    {
      list_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      committee_member_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'committee_list_items',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return CommitteeListItem;
};

export default createCommitteeListItem;
