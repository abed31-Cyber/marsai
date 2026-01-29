const applyAssociations = (models) => {
  const {
    User,
    DirectorProfil,
    Film,
    ComiteList,
    ComiteListItem,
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

  if (User && ComiteList) {
    User.hasMany(ComiteList, { foreignKey: 'user_id', as: 'comiteLists' });
    ComiteList.belongsTo(User, { foreignKey: 'user_id', as: 'comiteMember' });
  }

  if (ComiteList && ComiteListItem) {
    ComiteList.hasMany(ComiteListItem, { foreignKey: 'list_id', as: 'items' });
    ComiteListItem.belongsTo(ComiteList, { foreignKey: 'list_id', as: 'list' });
  }

  if (Film && ComiteListItem) {
    Film.hasMany(ComiteListItem, { foreignKey: 'film_id', as: 'comiteListItems' });
    ComiteListItem.belongsTo(Film, { foreignKey: 'film_id', as: 'film' });
  }

  if (User && ComiteListItem) {
    User.hasMany(ComiteListItem, {
      foreignKey: 'comite_member_id',
      as: 'comiteListItems',
    });
    ComiteListItem.belongsTo(User, {
      foreignKey: 'comite_member_id',
      as: 'comiteMember',
    });
  }

  if (FilmAssignment && User) {
    User.hasMany(FilmAssignment, {
      foreignKey: 'comite_member_id',
      as: 'filmAssignments',
    });
    FilmAssignment.belongsTo(User, {
      foreignKey: 'comite_member_id',
      as: 'comiteMember',
    });
  }

  if (FilmAssignment && Film) {
    Film.hasMany(FilmAssignment, { foreignKey: 'film_id', as: 'filmAssignments' });
    FilmAssignment.belongsTo(Film, { foreignKey: 'film_id', as: 'film' });
  }
};

export default applyAssociations;
