/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('films');

    if (!table.video_url) {
      await queryInterface.addColumn('films', 'video_url', {
        type: Sequelize.STRING,
        allowNull: true,
      });
    }

    if (!table.video_file_url) {
      await queryInterface.addColumn('films', 'video_file_url', {
        type: Sequelize.STRING,
        allowNull: true,
      });
    }

    // Backfill from legacy column `video_linkYt_url` to avoid data loss.
    if (table.video_linkYt_url) {
      await queryInterface.sequelize.query(`
        UPDATE films
        SET
          video_url = CASE
            WHEN (video_url IS NULL OR video_url = '')
              AND video_linkYt_url IS NOT NULL
              AND video_linkYt_url <> ''
              AND (video_linkYt_url LIKE 'http://%' OR video_linkYt_url LIKE 'https://%')
            THEN video_linkYt_url
            ELSE video_url
          END,
          video_file_url = CASE
            WHEN (video_file_url IS NULL OR video_file_url = '')
              AND video_linkYt_url IS NOT NULL
              AND video_linkYt_url <> ''
              AND NOT (video_linkYt_url LIKE 'http://%' OR video_linkYt_url LIKE 'https://%')
            THEN video_linkYt_url
            ELSE video_file_url
          END
      `);
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('films');

    if (table.video_file_url) {
      await queryInterface.removeColumn('films', 'video_file_url');
    }

    if (table.video_url) {
      await queryInterface.removeColumn('films', 'video_url');
    }
  },
};

export default migration;
