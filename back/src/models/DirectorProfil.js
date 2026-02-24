import { DataTypes } from 'sequelize';

const isRemoteOrUploadPath = (value) => {
  if (value === null || value === undefined) return;
  const normalized = String(value).trim();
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
 * Defines the director profile model used by film submitters.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize director profile model.
 */
const createDirectorProfil = (sequelize) => {
  const DirectorProfil = sequelize.define(
    'director_profil',
    {
      user_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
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
      country: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [2, 80],
        },
      },
      phone: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notEmpty: true,
          is: /^[0-9+()\s.-]{6,30}$/i,
        },
      },
      school: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [1, 120],
        },
      },
      gender: {
        type: DataTypes.ENUM('male', 'female', 'other'),
        allowNull: false,
        defaultValue: 'other',
        validate: {
          isIn: [['male', 'female', 'other']],
        },
      },
      social_links: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          len: [0, 2000],
        },
      },
      birth_date: {
        type: DataTypes.DATE,
        allowNull: false,
        validate: {
          isDate: true,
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
      avatar_url: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
          isRemoteOrUploadPath,
        },
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      timestamps: false,
    }
  );

  return DirectorProfil;
};

export default createDirectorProfil;
