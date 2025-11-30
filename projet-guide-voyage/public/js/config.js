/**
 * Gestionnaire de configuration - Charge les données depuis Config.xml
 */
class ConfigManager {
    constructor() {
        this.configData = null;
    }

    /**
     * Charge la configuration depuis le fichier XML
     * Utilise l'API DOM pour parser et valider le fichier Config.xml
     */
    async loadConfig() {
        try {
            // Charger le fichier Config.xml
            const response = await fetch('../xml/Config.xml');
            if (!response.ok) throw new Error('Erreur de chargement de la configuration');
            
            const xmlText = await response.text();
            const parser = new DOMParser();
            
            // Parser le document XML en utilisant l'API DOM
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
            
            // Validation : vérifier s'il y a des erreurs de parsing
            const parserError = xmlDoc.getElementsByTagName('parsererror');
            if (parserError.length > 0) {
                const errorText = parserError[0].textContent;
                throw new Error('Erreur de parsing XML: ' + errorText);
            }
            
            // Validation de la structure avec l'API DOM
            this.validateConfigXML(xmlDoc);
            
            // Parser le document XML validé
            this.configData = this.parseConfigXML(xmlDoc);
            this.applyConfig();
            
        } catch (error) {
            console.error('Erreur lors du chargement de la configuration:', error);
            this.applyFallbackConfig();
        }
    }

    /**
     * Valide la structure du document XML Config.xml en utilisant l'API DOM
     */
    validateConfigXML(xmlDoc) {
        // Vérifier que l'élément racine est "config"
        const rootElement = xmlDoc.documentElement;
        if (!rootElement || rootElement.nodeName !== 'config') {
            throw new Error('Structure XML invalide: élément racine "config" manquant');
        }
        
        // Vérifier la présence de l'élément header
        const headerElements = rootElement.getElementsByTagName('header');
        if (headerElements.length === 0) {
            throw new Error('Structure XML invalide: élément "header" manquant');
        }
        
        // Vérifier la présence de l'élément nav
        const navElements = rootElement.getElementsByTagName('nav');
        if (navElements.length === 0) {
            throw new Error('Structure XML invalide: élément "nav" manquant');
        }
        
        // Vérifier que header contient titre et image
        const header = headerElements[0];
        const titre = header.getElementsByTagName('titre')[0];
        const image = header.getElementsByTagName('image')[0];
        
        if (!titre || !titre.textContent.trim()) {
            throw new Error('Structure XML invalide: élément "titre" manquant ou vide dans header');
        }
        if (!image || !image.textContent.trim()) {
            throw new Error('Structure XML invalide: élément "image" manquant ou vide dans header');
        }
        
        // Vérifier que nav contient au moins un étudiant
        const nav = navElements[0];
        const etudiants = nav.getElementsByTagName('etudiant');
        if (etudiants.length === 0) {
            throw new Error('Structure XML invalide: aucun élément "etudiant" trouvé dans nav');
        }
        
        // Vérifier la structure de chaque étudiant
        for (let i = 0; i < etudiants.length; i++) {
            const etudiant = etudiants[i];
            const requiredFields = ['nom', 'prenom', 'specialite', 'section', 'groupe', 'email'];
            
            requiredFields.forEach(field => {
                const element = etudiant.getElementsByTagName(field)[0];
                if (!element || !element.textContent.trim()) {
                    throw new Error(`Structure XML invalide: élément "${field}" manquant ou vide pour l'étudiant ${i + 1}`);
                }
            });
        }
    }

    /**
     * Parse le document XML de configuration
     */
    parseConfigXML(xmlDoc) {
        const headerElement = xmlDoc.getElementsByTagName('header')[0];
        const titreElement = headerElement?.getElementsByTagName('titre')[0];
        const imageElement = headerElement?.getElementsByTagName('image')[0];
        
        const config = {
            header: {
                title: titreElement?.textContent?.trim() || 'Guide de Voyage',
                backgroundImage: imageElement?.textContent?.trim() || 'images/header-bg.jpg'
            },
            students: []
        };

        // Parse les informations des étudiants depuis la section nav
        const navElement = xmlDoc.getElementsByTagName('nav')[0];
        if (navElement) {
            const studentElements = navElement.getElementsByTagName('etudiant');
            for (let i = 0; i < studentElements.length; i++) {
                const student = studentElements[i];
                const nom = student.getElementsByTagName('nom')[0]?.textContent?.trim() || 'Non spécifié';
                const prenom = student.getElementsByTagName('prenom')[0]?.textContent?.trim() || 'Non spécifié';
                const specialite = student.getElementsByTagName('specialite')[0]?.textContent?.trim() || 'Non spécifié';
                const section = student.getElementsByTagName('section')[0]?.textContent?.trim() || 'Non spécifié';
                const groupe = student.getElementsByTagName('groupe')[0]?.textContent?.trim() || 'Non spécifié';
                const email = student.getElementsByTagName('email')[0]?.textContent?.trim() || 
                             student.getElementsByTagName('mail')[0]?.textContent?.trim() || 'Non spécifié';
                
                config.students.push({
                    nom,
                    prenom,
                    specialite,
                    section,
                    groupe,
                    email
                });
            }
        }

        return config;
    }

    /**
     * Applique la configuration à l'interface
     */
    applyConfig() {
        this.applyHeaderConfig();
        this.applyNavConfig();
    }

    /**
     * Configure le header avec les données XML
     */
    applyHeaderConfig() {
        const header = document.getElementById('header');
        const headerTitle = document.getElementById('header-title');
        
        if (header) {
            const bannerInner = header.querySelector('.banner-inner');
            if (bannerInner) {
                // Appliquer un background par défaut (dégradé)
                bannerInner.style.backgroundImage = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                bannerInner.style.backgroundSize = 'cover';
                bannerInner.style.backgroundPosition = 'center';
                bannerInner.style.backgroundRepeat = 'no-repeat';
                
                // Si une image est spécifiée dans Config.xml, l'utiliser
                if (this.configData.header.backgroundImage) {
                    // Construire le chemin de l'image (relatif à public/)
                    let imagePath = this.configData.header.backgroundImage.trim();
                    
                    // Si le chemin ne commence pas par http ou data, ajouter le chemin relatif
                    if (!imagePath.startsWith('http') && !imagePath.startsWith('data:') && !imagePath.startsWith('/')) {
                        // Vérifier si le chemin commence déjà par images/ ou non
                        if (!imagePath.startsWith('images/') && !imagePath.startsWith('./') && !imagePath.startsWith('../')) {
                            imagePath = `images/${imagePath}`;
                        }
                    }
                    
                    // Précharger l'image pour vérifier qu'elle existe
                    const img = new Image();
                    img.onload = function() {
                        // Si l'image charge correctement, l'appliquer avec overlay
                        bannerInner.style.backgroundImage = `linear-gradient(rgba(10,20,40,0.4), rgba(10,20,40,0.4)), url('${imagePath}')`;
                        console.log(`Image de fond chargée: ${imagePath}`);
                    };
                    img.onerror = function() {
                        console.warn(`Image de fond non trouvée: ${imagePath}, utilisation du dégradé par défaut`);
                        // Garder le dégradé par défaut si l'image ne charge pas
                    };
                    img.src = imagePath;
                }
            }
        }
        
        if (headerTitle && this.configData.header.title) {
            headerTitle.textContent = this.configData.header.title;
        }
    }

    /**
     * Configure la navigation avec les informations des étudiants
     */
    applyNavConfig() {
        const navInfo = document.getElementById('nav-info');
        
        if (!navInfo) return;

        let navHTML = '';
        
        this.configData.students.forEach((student) => {
            navHTML += `
                <div class="student-info">
                    <div>Nom : <strong>${student.nom}</strong></div>
                    <div>Prénom : <strong>${student.prenom}</strong></div>
                    <div>Spécialité : <strong>${student.specialite}</strong></div>
                    <div>Section : <strong>${student.section}</strong></div>
                    <div>Groupe : <strong>${student.groupe}</strong></div>
                    <div>Mail : <a href="mailto:${student.email}">${student.email}</a></div>
                </div>
            `;
        });

        navInfo.innerHTML = navHTML;
    }

    /**
     * Configuration de fallback en cas d'erreur
     */
    applyFallbackConfig() {
        console.warn('Utilisation de la configuration de fallback');
        
        this.configData = {
            header: {
                title: 'Guide de Voyage',
                backgroundImage: 'images/header-bg.jpg'
            },
            students: [{
                nom: 'Toto',
                prenom: 'Tutu',
                specialite: 'TI',
                section: '1',
                groupe: '2',
                email: 't.toto@mail.dz'
            }]
        };
        
        this.applyConfig();
    }
}

/**
 * Gestionnaire des interactions utilisateur
 */
class UIManager {
    constructor() {
        this.initEventListeners();
    }

    /**
     * Initialise les écouteurs d'événements
     */
    initEventListeners() {
        // Smooth scroll pour les ancres
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    /**
     * Affiche un message de notification
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;
        
        // Styles pour la notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 1rem;
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        // Auto-remove après 5 secondes
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', async () => {
    const configManager = new ConfigManager();
    const uiManager = new UIManager();
    
    await configManager.loadConfig();
    
    // Ajouter les styles d'animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        .notification button {
            background: none;
            border: none;
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
    `;
    document.head.appendChild(style);
});

// Export pour utilisation dans d'autres fichiers
window.ConfigManager = ConfigManager;
window.UIManager = UIManager;