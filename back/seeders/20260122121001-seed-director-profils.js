/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'director_profils',
      [
        {
          user_id: 1,
          first_name: 'Alex',
          last_name: 'Durand',
          country: 'FR',
          school: 'La Femis',
          social_links: 'https://example.com/alex',
          birth_date: new Date('1990-01-01'),
          bio: 'Director bio.',
          created_at: now,
          updated_at: now,
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('director_profils', null, {});
  },
};

export default seeder;
