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
 * Defines the Film model that stores submissions and committee decisions.
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize Film model.
 */
const createFilm = (sequelize) => {
  const Film = sequelize.define(
    'Film',
    {
      title: {
        type: DataTypes.TEXT,
        validate: {
          len: [1, 500],
        },
      },
      title_en: {
        type: DataTypes.TEXT,
        validate: {
          len: [1, 500],
        },
      },
      synopsis: {
        type: DataTypes.TEXT,
        validate: {
          len: [1, 5000],
        },
      },
      synopsis_en: {
        type: DataTypes.TEXT,
        validate: {
          len: [1, 5000],
        },
      },
      year: {
        type: DataTypes.BIGINT,
        validate: {
          min: 1900,
          max: 2100,
        },
      },
      duration_seconds: {
        type: DataTypes.BIGINT,
        validate: {
          min: 1,
          max: 36000,
        },
      },
      country: {
        type: DataTypes.STRING,
        validate: {
          len: [2, 80],
        },
      },
      language: {
        type: DataTypes.STRING,
        validate: {
          len: [2, 80],
        },
      },
      original_language: {
        type: DataTypes.STRING,
        validate: {
          len: [2, 80],
        },
      },
      music_credits: {
        type: DataTypes.TEXT,
        validate: {
          len: [1, 4000],
        },
      },
      rights_confirmed: {
        type: DataTypes.BOOLEAN,
      },
      promo_consent: {
        type: DataTypes.BOOLEAN,
      },
      rules_acceptation: {
        type: DataTypes.BOOLEAN,
      },
      rules_accepted_at: {
        type: DataTypes.TIME,
      },
      poster_url: {
        type: DataTypes.STRING,
        validate: {
          isRemoteOrUploadPath,
        },
      },
      poster_thumb_url: {
        type: DataTypes.STRING,
        validate: {
          isRemoteOrUploadPath,
        },
      },
      subtitles: {
        type: DataTypes.STRING,
      },
      subtitles_source: {
        type: DataTypes.STRING,
        validate: {
          len: [1, 40],
        },
      },
      subtitles_mediawen_ref: {
        type: DataTypes.STRING,
        validate: {
          len: [1, 300],
        },
      },
      video_file_url: {
        type: DataTypes.STRING,
        validate: {
          isRemoteOrUploadPath,
        },
      },
      video_file_url: {
        type: DataTypes.STRING,
        // Legacy DB schema stores this value in `video_file_url`.
        field: 'video_file_url',
        validate: {
          isRemoteOrUploadPath,
        },
      },
      yt_status: {
        type: DataTypes.STRING,
      },
      yt_reason_message: {
        type: DataTypes.TEXT,
      },
      selection_status: {
        type: DataTypes.STRING,
      },
      view_count: {
        type: DataTypes.BIGINT,
      },

      ai_tool_domain: {
        type: DataTypes.STRING,
        validate: {
          len: [1, 120],
        },
      },
      ai_tool_name: {
        type: DataTypes.STRING,
        validate: {
          len: [1, 300],
        },
      },
      ai_classification: {
        type: DataTypes.STRING,
        validate: {
          len: [1, 120],
        },
      },
      ai_stack: {
        type: DataTypes.TEXT,
        validate: {
          len: [1, 4000],
        },
      },
      ai_methodology: {
        type: DataTypes.TEXT,
        validate: {
          len: [1, 5000],
        },
      },
      director_first_name: {
        type: DataTypes.STRING,
        validate: {
          len: [1, 120],
        },
      },
      director_last_name: {
        type: DataTypes.STRING,
        validate: {
          len: [1, 120],
        },
      },
      director_email: {
        type: DataTypes.STRING,
        validate: {
          isEmail: true,
          len: [5, 254],
        },
      },
      director_phone: {
        type: DataTypes.STRING,
        validate: {
          is: /^[0-9+()\s.-]{6,30}$/i,
        },
      },
      director_social_links: {
        type: DataTypes.TEXT,
        validate: {
          len: [1, 4000],
        },
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'Users',
          key: 'id'
        }
      },
      director_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'director_profils',
          key: 'user_id'
        }
      },
    },
    {
      tableName: 'films',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      paranoid: true,
      deletedAt: 'deleted_at',
    }
  );

  return Film;
};

export default createFilm;
