import db from '../src/models/index.js';
import { addContact } from '../src/services/emailService.js';

const sync = async () => {
    console.log('🔄 Démarrage de la synchronisation des contacts vers Resend...');

    try {
        // 1. Connexion à la base de données
        await db.sequelize.authenticate();
        console.log('✅ Connexion base de données établie.');
        
        // 2. Récupération des abonnés
        const subscribers = await db.Newsletter.findAll();
        console.log(`📊 ${subscribers.length} abonnés trouvés dans la base de données.`);

        if (subscribers.length === 0) {
            console.log('⚠️ Aucun abonné à synchroniser.');
            return;
        }

        // 3. Vérification de la configuration Resend
        if (!process.env.RESEND_API_KEY) {
            console.error("❌ ERREUR: RESEND_API_KEY est manquante dans les variables d'environnement.");
            return;
        }

        // 4. Boucle de synchronisation
        let successCount = 0;
        let failCount = 0;

        for (const [index, sub] of subscribers.entries()) {
            process.stdout.write(`[${index + 1}/${subscribers.length}] Synchronisation de ${sub.email}... `);
            
            const result = await addContact({ email: sub.email });
            
            if (result.success) {
                console.log('✅ OK');
                successCount++;
            } else {
                console.log('❌ ERREUR');
                console.error(`   -> Raison: ${result.error?.message || JSON.stringify(result.error)}`);
                failCount++;
            }

            // Pause pour respecter le rate limit de Resend (2 requêtes/seconde max en test/gratuit)
            if (index < subscribers.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 600)); 
            }
        }

        // 5. Résumé
        console.log('\n🏁 Synchronisation terminée.');
        console.log(`✅ Succès: ${successCount}`);
        console.log(`❌ Échecs: ${failCount}`);

    } catch (err) {
        console.error("\n❌ Erreur critique lors de l'exécution du script:", err);
    } finally {
        // Fermeture propre de la connexion
        try {
          await db.sequelize.close();
        } catch(e) {}
    }
};

sync();
