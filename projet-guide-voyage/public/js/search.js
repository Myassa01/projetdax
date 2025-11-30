/**
 * Gestionnaire de recherche de villes
 * Charge les données depuis Villes.xml et effectue la recherche
 */
class SearchManager {
    constructor() {
        this.villesData = null;
        this.init();
    }

    /**
     * Initialise le gestionnaire de recherche
     */
    init() {
        this.loadVillesData();
        this.setupEventListeners();
    }

    /**
     * Charge les données depuis Villes.xml (depuis localStorage ou serveur)
     */
    async loadVillesData() {
        try {
            let xmlDoc;
            
            // Essayer de charger depuis localStorage d'abord
            if (window.XMLManager) {
                const xmlManager = new XMLManager();
                const storedContent = xmlManager.getXMLFromStorage('Villes.xml');
                
                if (storedContent) {
                    console.log('Chargement de Villes.xml depuis localStorage');
                    const parser = new DOMParser();
                    xmlDoc = parser.parseFromString(storedContent, 'text/xml');
                } else {
                    // Charger depuis le serveur
                    console.log('Chargement de Villes.xml depuis le serveur');
                    xmlDoc = await xmlManager.loadXML('../xml/Villes.xml');
                }
            } else {
                // Fallback : charger directement depuis le serveur
                const response = await fetch('../xml/Villes.xml');
                if (!response.ok) throw new Error('Erreur de chargement des villes');
                
                const xmlText = await response.text();
                const parser = new DOMParser();
                xmlDoc = parser.parseFromString(xmlText, 'text/xml');
            }
            
            // Validation basique
            if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
                throw new Error('Erreur de parsing XML');
            }
            
            this.villesData = this.parseVillesXML(xmlDoc);
            console.log(`Données chargées: ${this.villesData.length} villes trouvées`, this.villesData);
            
        } catch (error) {
            console.error('Erreur lors du chargement des villes:', error);
            this.villesData = [];
        }
    }

    /**
     * Parse le document XML des villes en utilisant l'API DOM et XPath
     */
    parseVillesXML(xmlDoc) {
        const villes = [];
        
        // Fonction helper pour évaluer des expressions XPath
        const evaluateXPath = (expression, context) => {
            const result = xmlDoc.evaluate(
                expression,
                context || xmlDoc,
                null,
                XPathResult.ORDERED_NODE_ITERATOR_TYPE,
                null
            );
            return result;
        };
        
        // Récupérer tous les continents disponibles en utilisant XPath
        const continentsMap = {};
        const continentsResult = evaluateXPath('//continent');
        let continentNode = continentsResult.iterateNext();
        while (continentNode) {
            const continentNo = continentNode.getAttribute('no');
            const continentNom = continentNode.getAttribute('nom');
            continentsMap[continentNo] = continentNom;
            continentNode = continentsResult.iterateNext();
        }
        
        // Parcourir tous les pays en utilisant XPath
        const paysResult = evaluateXPath('//pays');
        let paysNode = paysResult.iterateNext();
        
        while (paysNode) {
            const paysNom = paysNode.getAttribute('nom');
            
            // Pour chaque pays, trouver son continent (on suppose que le pays appartient au premier continent pour l'instant)
            // Note: Si votre structure XML lie explicitement pays et continent, ajustez cette logique
            const continentNom = continentsMap['1'] || Object.values(continentsMap)[0] || '';
            
            // Parcourir les villes du pays en utilisant XPath
            const villesResult = xmlDoc.evaluate(
                './/ville',
                paysNode,
                null,
                XPathResult.ORDERED_NODE_ITERATOR_TYPE,
                null
            );
            
            let villeNode = villesResult.iterateNext();
            while (villeNode) {
                const villeNom = villeNode.getAttribute('nom');
                
                // Récupérer les sites en utilisant XPath
                const sites = [];
                const sitesResult = xmlDoc.evaluate(
                    './/site',
                    villeNode,
                    null,
                    XPathResult.ORDERED_NODE_ITERATOR_TYPE,
                    null
                );
                
                let siteNode = sitesResult.iterateNext();
                while (siteNode) {
                    sites.push(siteNode.getAttribute('nom'));
                    siteNode = sitesResult.iterateNext();
                }
                
                villes.push({
                    nom: villeNom,
                    pays: paysNom,
                    continent: continentNom,
                    sites: sites
                });
                
                villeNode = villesResult.iterateNext();
            }
            
            paysNode = paysResult.iterateNext();
        }
        
        return villes;
    }

    /**
     * Configure les écouteurs d'événements
     */
    setupEventListeners() {
        const searchBtn = document.getElementById('searchBtn');
        const resetBtn = document.getElementById('resetBtn');
        const searchForm = document.getElementById('searchForm');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.performSearch());
        }
        
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetSearch());
        }
        
        // Recherche en temps réel lors de la saisie (optionnel)
        const inputs = searchForm.querySelectorAll('input[type="text"]');
        inputs.forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.performSearch();
                }
            });
        });
    }

    /**
     * Effectue la recherche selon les critères saisis
     */
    performSearch() {
        if (!this.villesData) {
            console.warn('Les données des villes ne sont pas encore chargées');
            return;
        }

        // Récupérer les valeurs des champs de recherche
        const villeQuery = document.getElementById('qVille')?.value.trim().toLowerCase() || '';
        const paysQuery = document.getElementById('qPays')?.value.trim().toLowerCase() || '';
        const continentQuery = document.getElementById('qContinent')?.value.trim().toLowerCase() || '';
        const siteQuery = document.getElementById('qSite')?.value.trim().toLowerCase() || '';

        // Si aucun champ n'est rempli, ne rien afficher
        if (!villeQuery && !paysQuery && !continentQuery && !siteQuery) {
            this.displayResults([]);
            return;
        }

        // Filtrer les villes selon les critères
        const results = this.villesData.filter(ville => {
            // Recherche partielle : vérifier si le nom commence par la saisie (insensible à la casse)
            const villeNomLower = (ville.nom || '').toLowerCase();
            const villeMatch = !villeQuery || villeNomLower.startsWith(villeQuery) || villeNomLower.includes(villeQuery);
            
            const paysNomLower = (ville.pays || '').toLowerCase();
            const paysMatch = !paysQuery || paysNomLower.startsWith(paysQuery) || paysNomLower.includes(paysQuery);
            
            const continentNomLower = (ville.continent || '').toLowerCase();
            const continentMatch = !continentQuery || continentNomLower.startsWith(continentQuery) || continentNomLower.includes(continentQuery);
            
            // Pour les sites, vérifier si au moins un site correspond
            const siteMatch = !siteQuery || (ville.sites && ville.sites.some(site => 
                (site || '').toLowerCase().startsWith(siteQuery) || (site || '').toLowerCase().includes(siteQuery)
            ));
            
            return villeMatch && paysMatch && continentMatch && siteMatch;
        });

        this.displayResults(results);
    }

    /**
     * Affiche les résultats de la recherche
     */
    displayResults(results) {
        const resultsList = document.getElementById('resultsList');
        if (!resultsList) return;

        // Vider la liste actuelle
        resultsList.innerHTML = '';

        if (results.length === 0) {
            const li = document.createElement('li');
            li.className = 'result-item';
            li.innerHTML = '<span class="muted">Aucun résultat trouvé</span>';
            resultsList.appendChild(li);
            return;
        }

        // Créer un élément pour chaque résultat
        results.forEach(ville => {
            const li = document.createElement('li');
            li.className = 'result-item';
            
            li.innerHTML = `
                <div class="result-main">
                    <a class="result-link" href="ville.html?ville=${encodeURIComponent(ville.nom)}" data-ville="${ville.nom}">${ville.nom}</a>
                    <span class="muted"> (${ville.pays})</span>
                </div>
                <div class="result-actions">
                    <a title="Modifier" class="icon-btn edit-btn" href="formulaire.html?mode=modification&ville=${encodeURIComponent(ville.nom)}">✎</a>
                    <button title="Supprimer" class="icon-btn danger delete-btn" data-ville="${ville.nom}">🗑</button>
                </div>
            `;
            
            resultsList.appendChild(li);
        });

        // Ajouter les écouteurs d'événements pour les boutons de suppression
        this.setupDeleteButtons();
    }

    /**
     * Configure les boutons de suppression
     */
    setupDeleteButtons() {
        const deleteButtons = document.querySelectorAll('.delete-btn');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const villeNom = btn.getAttribute('data-ville');
                if (confirm(`Êtes-vous sûr de vouloir supprimer la ville "${villeNom}" ?`)) {
                    this.deleteVille(villeNom);
                }
            });
        });
    }

    /**
     * Supprime une ville du fichier Villes.xml en utilisant l'API DOM et XPath
     * @param {string} villeNom - Nom de la ville à supprimer
     */
    async deleteVille(villeNom) {
        try {
            // Utiliser XMLManager pour supprimer la ville
            if (!window.XMLManager) {
                throw new Error('XMLManager non disponible');
            }
            
            const xmlManager = new XMLManager();
            
            // Charger Villes.xml depuis localStorage ou serveur
            let xmlDoc;
            const storedContent = xmlManager.getXMLFromStorage('Villes.xml');
            if (storedContent) {
                const parser = new DOMParser();
                xmlDoc = parser.parseFromString(storedContent, 'text/xml');
            } else {
                xmlDoc = await xmlManager.loadXML('../xml/Villes.xml');
            }
            
            // Supprimer la ville de Villes.xml
            const villeResult = xmlDoc.evaluate(
                `//ville[@nom='${villeNom}']`,
                xmlDoc,
                null,
                XPathResult.FIRST_ORDERED_NODE_TYPE,
                null
            );
            
            const villeNode = villeResult.singleNodeValue;
            if (villeNode && villeNode.parentNode) {
                villeNode.parentNode.removeChild(villeNode);
            } else {
                throw new Error(`Ville "${villeNom}" non trouvée dans Villes.xml`);
            }
            
            // Convertir en string et sauvegarder
            const updatedXML = xmlManager.xmlToString(xmlDoc);
            
            // Sauvegarder dans localStorage
            await xmlManager.saveXMLFile('Villes.xml', updatedXML);
            
            // Supprimer aussi le fichier NomVille.xml de localStorage
            localStorage.removeItem(`xml_${villeNom}.xml`);
            console.log(`Fichier ${villeNom}.xml supprimé de localStorage`);
            
            alert(`La ville "${villeNom}" a été supprimée avec succès !\n\nLes fichiers ont été mis à jour dans le navigateur (localStorage).`);
            
            // Recharger les données et les résultats de recherche
            await this.loadVillesData();
            this.performSearch();
            
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            alert(`Erreur lors de la suppression de la ville: ${error.message}`);
        }
    }

    /**
     * Réinitialise la recherche
     */
    resetSearch() {
        const searchForm = document.getElementById('searchForm');
        if (searchForm) {
            searchForm.reset();
        }
        const resultsList = document.getElementById('resultsList');
        if (resultsList) {
            resultsList.innerHTML = '';
        }
    }
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    // Attendre un peu pour que les données soient chargées
    setTimeout(() => {
        window.searchManager = new SearchManager();
        
        // Recharger les données après un court délai pour s'assurer que localStorage est à jour
        setTimeout(() => {
            if (window.searchManager) {
                window.searchManager.loadVillesData();
            }
        }, 1000);
    }, 500);
});

// S'assurer que XMLManager est disponible
if (typeof XMLManager === 'undefined') {
    // Charger XMLManager si ce n'est pas déjà fait
    const script = document.createElement('script');
    script.src = 'js/XMLManager.js';
    document.head.appendChild(script);
}

