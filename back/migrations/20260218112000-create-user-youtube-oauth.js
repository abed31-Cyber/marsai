/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user_youtube_oauth', {
      user_id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      provider: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'youtube',
      },
      refresh_token_ciphertext: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      token_scope: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      channel_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      channel_title: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      connected_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('user_youtube_oauth');
  },
};

export default migration;
