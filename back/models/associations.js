import user from "./user.js";
import director_profil from "./director.js";    

// Définition des associations entre les modèles
user.hasOne(director_profil, { foreignKey: "user_id" });
director_profil.belongsTo(user, { foreignKey: "user_id" });

export { user, director_profilgihub };       

