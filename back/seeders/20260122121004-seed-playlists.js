/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'Playlists',
      [
        {
          film_id: 1,
          good_music: true,
          good_scenario: false,
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Playlists', null, {});
  },
};

export default seeder;
