/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'Users',
      [
        {
          id: 1,
          email: 'admin@example.com',
          password: 'password123',
          role: 'admin',
          created_at: now,
          updated_at: now,
        },
        {
          id: 2,
          email: 'jury@example.com',
          password: 'password123',
          role: 'jury',
          created_at: now,
          updated_at: now,
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Users', null, {});
  },
};

export default seeder;
