const applyAssociations = (models) => {
  const { User, DirectorProfil } = models;

  if (User && DirectorProfil) {
    User.hasOne(DirectorProfil, { foreignKey: 'user_id' });
    DirectorProfil.belongsTo(User, { foreignKey: 'user_id' });
  }
};

export default applyAssociations;
