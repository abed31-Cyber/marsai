'use strict';

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SiteContents', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      key: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
        defaultValue: 'main_config' 
      },
      content: {
        type: Sequelize.JSON,
        allowNull: false
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Insérer la configuration par défaut immédiatement
    const defaultData = {
      general: {
        siteName: "MARS.AI",
        primaryColor: "#00f2ff",
      },
      hero: {
        titleLine1: "IMAGINEZ DES FUTURS",
        titleLine2: "SOUHAITABLES",
        subtitle: "Le 1er festival mondial dédié à la narration générative. Explorez les frontières entre l'humain et la machine au cœur de Marseille.",
        buttonText: "Découvrir la sélection",
        stat1: { value: "1 minute", label: "DURÉE", sub: "FORMAT ULTRA-COURT" },
        stat2: { value: "GRATUIT", label: "ACCÈS", sub: "CONFERENCES ET WORKSHOPS" },
        stat3: { value: "POUR TOUS", label: "PUBLIC", sub: "PROFESSIONNELS & CURIEUX" },
        stat4: { value: "EXPERTISE", label: "VISION", sub: "RENCONTREZ LES LEADERS" }
      },
      venue: {
        name: "La Plateforme",
        description: "Un campus numérique de 4000m² au cœur de la Joliette. C'est ici, dans cet ancien bâtiment industriel reconverti, que se jouera l'avenir du cinéma synthétique.",
        stat1: { value: "+600", label: "Participants" },
        stat2: { value: "4000m²", label: "D'Innovation" }
      },
      agenda: {
        titleLine1: "Deux Journées",
        titleLine2: "D'Immersion",
        item1: { title: "Tables Rondes & Talks", desc: "Des échanges sans filtre sur l'éthique, le droit d'auteur et l'avenir des studios face à l'IA générative." },
        item2: { title: "Projections", desc: "Une sélection pointue des meilleures œuvres générées par IA. Le cinéma de demain, aujourd'hui sur grand écran." },
        item3: { title: "Masterclasses", desc: "Workshops pratiques pour maîtriser ComfyUI, Runway et Pika. Scénario, création et post-production." },
        item4: { title: "Demo Zone", desc: "Découvrez les derniers outils en temps réel et testez les innovations hardware." },
        item5: { title: "Remise des Mars d'Or", desc: "En présence d'un jury international de cinéastes et créateurs de renom." }
      },
      jury: [
        { name: "Dr. Ava Turing", role: "Présidente", job: "Chercheuse IA & Éthique", image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1000&auto=format&fit=crop" },
        { name: "Marcus Neo", role: "Jury Image", job: "Réalisateur Génératif", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop" },
        { name: "Elena Code", role: "Jury Narration", job: "Scénariste & Prompt Artist", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1000&auto=format&fit=crop" },
        { name: "David Synth", role: "Jury Son", job: "Compositeur Algorithmique", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1000&auto=format&fit=crop" },
        { name: "Sarah GPU", role: "Jury Tech", job: "Ingénieure VFX", image: "https://images.unsplash.com/photo-1664575602276-acd073f104c1?q=80&w=1000&auto=format&fit=crop" },
        { name: "Kenji Sora", role: "Invité", job: "Pionnier Vidéo IA", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1000&auto=format&fit=crop" }
      ],
      partners: [
        "CNC", "SACD", "LA FRENCH TECH", "UNIFRANCE", 
        "REGION SUD", "VILLE DE MARSEILLE", "ARTE", "BRUT."
      ]
    };

    await queryInterface.bulkInsert('SiteContents', [{
      key: 'main_config',
      content: JSON.stringify(defaultData),
      created_at: new Date(),
      updated_at: new Date()
    }]);

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('SiteContents');
  }
};
