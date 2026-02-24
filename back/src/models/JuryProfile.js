import { DataTypes } from 'sequelize';

const isRemoteOrUploadPath = (value) => {
  const normalized = String(value || '').trim();
  if (!normalized) return;
  if (normalized.startsWith('/uploads/') || normalized.startsWith('uploads/')) return;

  try {
    const url = new URL(normalized);
    if (url.protocol === 'http:' || url.protocol === 'https:') return;
  } catch {
    // handled by explicit throw below
  }

  throw new Error('must be a valid URL or local uploads path');
};

/**
 * Defines public jury profile cards.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize JuryProfile model.
 */
const createJuryProfile = (sequelize) => {
  const JuryProfile = sequelize.define(
    'JuryProfile',
    {
      user_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      first_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 80],
        },
      },
      last_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 80],
        },
      },
      job: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 120],
        },
      },
      pdp_url: {
        type: DataTypes.TEXT,
        allowNull: true, // Allow no photo
        validate: {
          len: [0, 2048], // Allow empty
          isValidPath(value) {
            if (!value) return; // Allow empty
            isRemoteOrUploadPath(value);
          }
        },
      },
      bio: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 4000],
        },
      },
    },
    {
      timestamps: false,
    }
  );

  return JuryProfile;
};

export default createJuryProfile;
