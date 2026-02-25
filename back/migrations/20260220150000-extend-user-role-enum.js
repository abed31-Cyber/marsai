/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    // MariaDB: ALTER the ENUM column to include all needed roles
    await queryInterface.changeColumn('Users', 'role', {
      type: Sequelize.ENUM('admin', 'comite', 'director', 'realisateur', 'jury', 'visitor'),
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('Users', 'role', {
      type: Sequelize.ENUM('admin', 'comite', 'director'),
      allowNull: false,
    });
  },
};

export default migration;
