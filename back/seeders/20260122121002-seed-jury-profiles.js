/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'JuryProfiles',
      [
        {
          user_id: 2,
          first_name: 'Marie',
          last_name: 'Leroy',
          job: 'Producer',
          pdp_url: 'https://example.com/pdp.jpg',
          bio: 'Jury member bio.',
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('JuryProfiles', null, {});
  },
};

export default seeder;
