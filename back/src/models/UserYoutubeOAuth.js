import { DataTypes } from 'sequelize';

/**
 * Stores per-user YouTube OAuth credentials and channel metadata.
 * The refresh token is stored encrypted in `refresh_token_ciphertext`.
 *
 * @params {import('sequelize').Sequelize} sequelize - Sequelize instance.
 * @return {import('sequelize').ModelStatic<any>} Sequelize model.
 */
const createUserYoutubeOAuth = (sequelize) => {
  const UserYoutubeOAuth = sequelize.define(
    'user_youtube_oauth',
    {
      user_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      provider: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'youtube',
        validate: {
          len: [2, 40],
        },
      },
      refresh_token_ciphertext: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      token_scope: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      channel_id: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
          len: [1, 128],
        },
      },
      channel_title: {
        type: DataTypes.STRING,
        allowNull: true,
        validate: {
          len: [1, 255],
        },
      },
      connected_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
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
      tableName: 'user_youtube_oauth',
      timestamps: false,
    }
  );

  return UserYoutubeOAuth;
};

export default createUserYoutubeOAuth;
