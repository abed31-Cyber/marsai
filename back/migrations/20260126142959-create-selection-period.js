/** @type {import('sequelize-cli').Migration} */

const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SelectionPeriod',{

      endDate: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      isLocked: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
      },
    })
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('SelectionPeriod')
  }
}
export default migration;