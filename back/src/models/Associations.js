const applyAssociations = (models) => {
  const { User, DirectorProfil, Film } = models;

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
};

export default applyAssociations;
