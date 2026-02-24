/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('director_profils', 'gender', {
      type: Sequelize.ENUM('male', 'female', 'other'),
      allowNull: false,
      defaultValue: 'other',
      after: 'school',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('director_profils', 'gender');
  },
};

export default migration;
