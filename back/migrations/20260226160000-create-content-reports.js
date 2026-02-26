/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('content_reports', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      film_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      reporter_user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      decision_note: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      reviewed_by_user_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      reviewed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.addIndex('content_reports', ['status', 'created_at'], {
      name: 'content_reports_status_created_at_idx',
    });
    await queryInterface.addIndex('content_reports', ['film_id', 'status'], {
      name: 'content_reports_film_status_idx',
    });
    await queryInterface.addIndex('content_reports', ['reporter_user_id', 'created_at'], {
      name: 'content_reports_reporter_created_at_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('content_reports');
  },
};

export default migration;
