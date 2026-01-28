const applyAssociations = (models) => {
  const {
    User,
    DirectorProfil,
    Film,
    CommitteeList,
    CommitteeListItem,
    FilmAssignment,
  } = models;

  if (User && DirectorProfil) {
    User.hasOne(DirectorProfil, { foreignKey: 'user_id' });
    DirectorProfil.belongsTo(User, { foreignKey: 'user_id' });
  }

  // Associations pour Film
  if (User && Film) {
    // Un utilisateur peut avoir plusieurs films
    User.hasMany(Film, { foreignKey: 'user_id', as: 'films' });
    // Un film appartient à un utilisateur
    Film.belongsTo(User, { foreignKey: 'user_id', as: 'director' });
  }

  if (DirectorProfil && Film) {
    // Un directeur peut avoir plusieurs films
    DirectorProfil.hasMany(Film, { foreignKey: 'director_id', as: 'films' });
    // Un film appartient à un directeur
    Film.belongsTo(DirectorProfil, { foreignKey: 'director_id', as: 'directorProfile' });
  }

  if (User && CommitteeList) {
    User.hasMany(CommitteeList, { foreignKey: 'user_id', as: 'committeeLists' });
    CommitteeList.belongsTo(User, { foreignKey: 'user_id', as: 'committeeMember' });
  }

  if (CommitteeList && CommitteeListItem) {
    CommitteeList.hasMany(CommitteeListItem, { foreignKey: 'list_id', as: 'items' });
    CommitteeListItem.belongsTo(CommitteeList, { foreignKey: 'list_id', as: 'list' });
  }

  if (Film && CommitteeListItem) {
    Film.hasMany(CommitteeListItem, { foreignKey: 'film_id', as: 'committeeListItems' });
    CommitteeListItem.belongsTo(Film, { foreignKey: 'film_id', as: 'film' });
  }

  if (User && CommitteeListItem) {
    User.hasMany(CommitteeListItem, {
      foreignKey: 'committee_member_id',
      as: 'committeeListItems',
    });
    CommitteeListItem.belongsTo(User, {
      foreignKey: 'committee_member_id',
      as: 'committeeMember',
    });
  }

  if (FilmAssignment && User) {
    User.hasMany(FilmAssignment, {
      foreignKey: 'committee_member_id',
      as: 'filmAssignments',
    });
    FilmAssignment.belongsTo(User, {
      foreignKey: 'committee_member_id',
      as: 'committeeMember',
    });
  }

  if (FilmAssignment && Film) {
    Film.hasMany(FilmAssignment, { foreignKey: 'film_id', as: 'filmAssignments' });
    FilmAssignment.belongsTo(Film, { foreignKey: 'film_id', as: 'film' });
  }
};

export default applyAssociations;
