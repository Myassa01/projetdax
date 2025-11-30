/**
 * Gestionnaire XML pour créer, modifier et supprimer des fichiers XML
 * Utilise l'API DOM et XPath pour manipuler les fichiers NomVille.xml et Villes.xml
 */
class XMLManager {
    constructor() {
        this.villesXMLPath = '../xml/Villes.xml';
    }

    /**
     * Charge et parse un fichier XML en utilisant l'API DOM
     * @param {string} filePath - Chemin vers le fichier XML
     * @returns {Promise<Document>} - Document XML parsé
     */
    async loadXML(filePath) {
        try {
            const response = await fetch(filePath);
            if (!response.ok) {
                throw new Error(`Erreur de chargement: ${response.statusText}`);
            }
            
            const xmlText = await response.text();
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
            
            // Validation : vérifier les erreurs de parsing
            const parserError = xmlDoc.getElementsByTagName('parsererror');
            if (parserError.length > 0) {
                const errorText = parserError[0].textContent;
                throw new Error('Erreur de parsing XML: ' + errorText);
            }
            
            return xmlDoc;
        } catch (error) {
            console.error(`Erreur lors du chargement de ${filePath}:`, error);
            throw error;
        }
    }

    /**
     * Crée un nouveau fichier NomVille.xml avec les données du formulaire
     * @param {Object} formData - Données du formulaire
     * @returns {string} - Contenu XML généré
     */
    createVilleXML(formData) {
        // Créer un nouveau document XML en utilisant l'API DOM
        const xmlDoc = document.implementation.createDocument(null, 'ville', null);
        const villeElement = xmlDoc.documentElement;
        
        // Ajouter l'attribut nom à la balise ville
        villeElement.setAttribute('nom', formData.ville);
        
        // Ajouter le descriptif
        const descriptifElement = xmlDoc.createElement('descriptif');
        descriptifElement.textContent = formData.descriptif || '';
        villeElement.appendChild(descriptifElement);
        
        // Ajouter les sites avec leurs photos
        const sitesElement = xmlDoc.createElement('sites');
        if (formData.sites && formData.sites.length > 0) {
            formData.sites.forEach(site => {
                const siteElement = xmlDoc.createElement('site');
                siteElement.setAttribute('nom', site.nom || '');
                siteElement.setAttribute('photo', site.photo || '');
                sitesElement.appendChild(siteElement);
            });
        }
        villeElement.appendChild(sitesElement);
        
        // Ajouter les hôtels (optionnel : seulement si au moins un hôtel)
        if (formData.hotels && formData.hotels.length > 0) {
            const hotelsElement = xmlDoc.createElement('hotels');
            formData.hotels.forEach(hotel => {
                if (hotel && hotel.trim()) {
                    const hotelElement = xmlDoc.createElement('hotel');
                    hotelElement.textContent = hotel.trim();
                    hotelsElement.appendChild(hotelElement);
                }
            });
            // Ajouter seulement si au moins un hôtel valide
            if (hotelsElement.children.length > 0) {
                villeElement.appendChild(hotelsElement);
            }
        }
        
        // Ajouter les restaurants (optionnel : seulement si au moins un restaurant)
        if (formData.restaurants && formData.restaurants.length > 0) {
            const restaurantsElement = xmlDoc.createElement('restaurants');
            formData.restaurants.forEach(restaurant => {
                if (restaurant && restaurant.trim()) {
                    const restaurantElement = xmlDoc.createElement('restaurant');
                    restaurantElement.textContent = restaurant.trim();
                    restaurantsElement.appendChild(restaurantElement);
                }
            });
            // Ajouter seulement si au moins un restaurant valide
            if (restaurantsElement.children.length > 0) {
                villeElement.appendChild(restaurantsElement);
            }
        }
        
        // Ajouter les gares (optionnel : seulement si au moins une gare)
        if (formData.gares && formData.gares.length > 0) {
            const garesElement = xmlDoc.createElement('gares');
            formData.gares.forEach(gare => {
                if (gare && gare.trim()) {
                    const gareElement = xmlDoc.createElement('gare');
                    gareElement.textContent = gare.trim();
                    garesElement.appendChild(gareElement);
                }
            });
            // Ajouter seulement si au moins une gare valide
            if (garesElement.children.length > 0) {
                villeElement.appendChild(garesElement);
            }
        }
        
        // Ajouter les aéroports (optionnel : seulement si au moins un aéroport)
        if (formData.aeroports && formData.aeroports.length > 0) {
            const aeroportsElement = xmlDoc.createElement('aeroports');
            formData.aeroports.forEach(aeroport => {
                if (aeroport && aeroport.trim()) {
                    const aeroportElement = xmlDoc.createElement('aeroport');
                    aeroportElement.textContent = aeroport.trim();
                    aeroportsElement.appendChild(aeroportElement);
                }
            });
            // Ajouter seulement si au moins un aéroport valide
            if (aeroportsElement.children.length > 0) {
                villeElement.appendChild(aeroportsElement);
            }
        }
        
        // Convertir le document DOM en string XML
        return this.xmlToString(xmlDoc);
    }

    /**
     * Met à jour un fichier NomVille.xml existant
     * @param {string} villeNom - Nom de la ville
     * @param {Object} formData - Nouvelles données du formulaire
     * @returns {Promise<string>} - Contenu XML mis à jour
     */
    async updateVilleXML(villeNom, formData) {
        try {
            // Charger le fichier XML existant
            const xmlDoc = await this.loadXML(`../xml/${villeNom}.xml`);
            
            // Mettre à jour l'attribut nom si nécessaire
            if (xmlDoc.documentElement.getAttribute('nom') !== formData.ville) {
                xmlDoc.documentElement.setAttribute('nom', formData.ville);
            }
            
            // Mettre à jour le descriptif en utilisant XPath
            const descriptifResult = xmlDoc.evaluate(
                '//descriptif',
                xmlDoc,
                null,
                XPathResult.FIRST_ORDERED_NODE_TYPE,
                null
            );
            const descriptifNode = descriptifResult.singleNodeValue;
            if (descriptifNode) {
                descriptifNode.textContent = formData.descriptif || '';
            } else {
                // Créer le descriptif s'il n'existe pas
                const descriptifElement = xmlDoc.createElement('descriptif');
                descriptifElement.textContent = formData.descriptif || '';
                xmlDoc.documentElement.insertBefore(descriptifElement, xmlDoc.documentElement.firstChild);
            }
            
            // Mettre à jour les sites
            this.updateSites(xmlDoc, formData.sites || []);
            
            // Mettre à jour les hôtels
            this.updateListElements(xmlDoc, 'hotels', 'hotel', formData.hotels || []);
            
            // Mettre à jour les restaurants
            this.updateListElements(xmlDoc, 'restaurants', 'restaurant', formData.restaurants || []);
            
            // Mettre à jour les gares
            this.updateListElements(xmlDoc, 'gares', 'gare', formData.gares || []);
            
            // Mettre à jour les aéroports
            this.updateListElements(xmlDoc, 'aeroports', 'aeroport', formData.aeroports || []);
            
            return this.xmlToString(xmlDoc);
        } catch (error) {
            console.error('Erreur lors de la mise à jour du fichier XML:', error);
            throw error;
        }
    }

    /**
     * Met à jour les sites dans le document XML
     * @param {Document} xmlDoc - Document XML
     * @param {Array} sites - Liste des sites
     */
    updateSites(xmlDoc, sites) {
        // Utiliser XPath pour trouver l'élément sites
        const sitesResult = xmlDoc.evaluate(
            '//sites',
            xmlDoc,
            null,
            XPathResult.FIRST_ORDERED_NODE_TYPE,
            null
        );
        const sitesNode = sitesResult.singleNodeValue;
        
        if (sitesNode) {
            // Supprimer tous les sites existants
            while (sitesNode.firstChild) {
                sitesNode.removeChild(sitesNode.firstChild);
            }
        } else {
            // Créer l'élément sites s'il n'existe pas
            const sitesElement = xmlDoc.createElement('sites');
            xmlDoc.documentElement.appendChild(sitesElement);
            sitesNode = sitesElement;
        }
        
        // Ajouter les nouveaux sites
        sites.forEach(site => {
            const siteElement = xmlDoc.createElement('site');
            siteElement.setAttribute('nom', site.nom || '');
            siteElement.setAttribute('photo', site.photo || '');
            sitesNode.appendChild(siteElement);
        });
    }

    /**
     * Met à jour une liste d'éléments (hôtels, restaurants, etc.)
     * @param {Document} xmlDoc - Document XML
     * @param {string} containerTag - Nom de la balise conteneur
     * @param {string} itemTag - Nom de la balise élément
     * @param {Array} items - Liste des éléments
     */
    updateListElements(xmlDoc, containerTag, itemTag, items) {
        // Utiliser XPath pour trouver le conteneur
        const containerResult = xmlDoc.evaluate(
            `//${containerTag}`,
            xmlDoc,
            null,
            XPathResult.FIRST_ORDERED_NODE_TYPE,
            null
        );
        let containerNode = containerResult.singleNodeValue;
        
        if (!containerNode) {
            // Créer le conteneur s'il n'existe pas
            containerNode = xmlDoc.createElement(containerTag);
            xmlDoc.documentElement.appendChild(containerNode);
        } else {
            // Supprimer tous les éléments existants
            while (containerNode.firstChild) {
                containerNode.removeChild(containerNode.firstChild);
            }
        }
        
        // Ajouter les nouveaux éléments
        items.forEach(item => {
            const itemElement = xmlDoc.createElement(itemTag);
            itemElement.textContent = item || '';
            containerNode.appendChild(itemElement);
        });
    }

    /**
     * Charge et met à jour le fichier Villes.xml
     * @param {Object} formData - Données du formulaire
     * @param {boolean} isUpdate - True si c'est une mise à jour, false si c'est un ajout
     * @param {string} oldVilleNom - Ancien nom de la ville (pour les mises à jour)
     * @returns {Promise<string>} - Contenu XML mis à jour
     */
    async updateVillesXML(formData, isUpdate = false, oldVilleNom = null) {
        try {
            let xmlDoc;
            
            // Vérifier si le fichier Villes.xml existe
            try {
                xmlDoc = await this.loadXML(this.villesXMLPath);
            } catch (error) {
                // Si le fichier n'existe pas, créer un nouveau document
                xmlDoc = document.implementation.createDocument(null, 'recherche', null);
                const rechercheElement = xmlDoc.documentElement;
                
                // Créer la balise continents
                const continentsElement = xmlDoc.createElement('continents');
                rechercheElement.appendChild(continentsElement);
            }
            
            // Utiliser XPath pour trouver ou créer le continent
            const continentNom = formData.continent || '';
            let continentNode = this.findOrCreateContinent(xmlDoc, continentNom);
            
            // Utiliser XPath pour trouver ou créer le pays
            const paysNom = formData.pays || '';
            let paysNode = this.findOrCreatePays(xmlDoc, paysNom);
            
            // Si c'est une mise à jour, supprimer l'ancienne ville
            if (isUpdate && oldVilleNom && oldVilleNom !== formData.ville) {
                this.removeVilleFromPays(xmlDoc, paysNode, oldVilleNom);
            }
            
            // Utiliser XPath pour trouver ou créer la ville
            const villesResult = xmlDoc.evaluate(
                './/villes',
                paysNode,
                null,
                XPathResult.FIRST_ORDERED_NODE_TYPE,
                null
            );
            let villesNode = villesResult.singleNodeValue;
            
            if (!villesNode) {
                villesNode = xmlDoc.createElement('villes');
                paysNode.appendChild(villesNode);
            }
            
            // Vérifier si la ville existe déjà
            const villeResult = xmlDoc.evaluate(
                `.//ville[@nom='${formData.ville}']`,
                villesNode,
                null,
                XPathResult.FIRST_ORDERED_NODE_TYPE,
                null
            );
            let villeNode = villeResult.singleNodeValue;
            
            if (villeNode) {
                // Mettre à jour la ville existante
                // Supprimer les sites existants
                const sitesResult = xmlDoc.evaluate(
                    './/sites',
                    villeNode,
                    null,
                    XPathResult.FIRST_ORDERED_NODE_TYPE,
                    null
                );
                const sitesNode = sitesResult.singleNodeValue;
                if (sitesNode) {
                    while (sitesNode.firstChild) {
                        sitesNode.removeChild(sitesNode.firstChild);
                    }
                } else {
                    const newSitesNode = xmlDoc.createElement('sites');
                    villeNode.appendChild(newSitesNode);
                }
            } else {
                // Créer une nouvelle ville
                villeNode = xmlDoc.createElement('ville');
                villeNode.setAttribute('nom', formData.ville);
                const newSitesNode = xmlDoc.createElement('sites');
                villeNode.appendChild(newSitesNode);
                villesNode.appendChild(villeNode);
            }
            
            // Ajouter les sites
            const sitesResult = xmlDoc.evaluate(
                './/sites',
                villeNode,
                null,
                XPathResult.FIRST_ORDERED_NODE_TYPE,
                null
            );
            const sitesNode = sitesResult.singleNodeValue;
            
            if (formData.sites && formData.sites.length > 0) {
                formData.sites.forEach(site => {
                    const siteElement = xmlDoc.createElement('site');
                    siteElement.setAttribute('nom', site.nom || '');
                    siteElement.setAttribute('photo', site.photo || '');
                    sitesNode.appendChild(siteElement);
                });
            }
            
            return this.xmlToString(xmlDoc);
        } catch (error) {
            console.error('Erreur lors de la mise à jour de Villes.xml:', error);
            throw error;
        }
    }

    /**
     * Trouve ou crée un continent dans le document XML
     * @param {Document} xmlDoc - Document XML
     * @param {string} continentNom - Nom du continent
     * @returns {Node} - Nœud du continent
     */
    findOrCreateContinent(xmlDoc, continentNom) {
        // Utiliser XPath pour trouver le continent
        const continentResult = xmlDoc.evaluate(
            `//continent[@nom='${continentNom}']`,
            xmlDoc,
            null,
            XPathResult.FIRST_ORDERED_NODE_TYPE,
            null
        );
        let continentNode = continentResult.singleNodeValue;
        
        if (!continentNode && continentNom) {
            // Créer le continent s'il n'existe pas
            const continentsResult = xmlDoc.evaluate(
                '//continents',
                xmlDoc,
                null,
                XPathResult.FIRST_ORDERED_NODE_TYPE,
                null
            );
            let continentsNode = continentsResult.singleNodeValue;
            
            if (!continentsNode) {
                continentsNode = xmlDoc.createElement('continents');
                xmlDoc.documentElement.insertBefore(continentsNode, xmlDoc.documentElement.firstChild);
            }
            
            // Trouver le numéro maximum des continents
            const allContinentsResult = xmlDoc.evaluate(
                '//continent',
                xmlDoc,
                null,
                XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
                null
            );
            let maxNo = 0;
            for (let i = 0; i < allContinentsResult.snapshotLength; i++) {
                const no = parseInt(allContinentsResult.snapshotItem(i).getAttribute('no')) || 0;
                if (no > maxNo) maxNo = no;
            }
            
            continentNode = xmlDoc.createElement('continent');
            continentNode.setAttribute('no', (maxNo + 1).toString());
            continentNode.setAttribute('nom', continentNom);
            continentsNode.appendChild(continentNode);
        }
        
        return continentNode;
    }

    /**
     * Trouve ou crée un pays dans le document XML
     * @param {Document} xmlDoc - Document XML
     * @param {string} paysNom - Nom du pays
     * @returns {Node} - Nœud du pays
     */
    findOrCreatePays(xmlDoc, paysNom) {
        // Utiliser XPath pour trouver le pays
        const paysResult = xmlDoc.evaluate(
            `//pays[@nom='${paysNom}']`,
            xmlDoc,
            null,
            XPathResult.FIRST_ORDERED_NODE_TYPE,
            null
        );
        let paysNode = paysResult.singleNodeValue;
        
        if (!paysNode && paysNom) {
            // Créer le pays s'il n'existe pas
            // Trouver le numéro maximum des pays
            const allPaysResult = xmlDoc.evaluate(
                '//pays',
                xmlDoc,
                null,
                XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
                null
            );
            let maxNo = 0;
            for (let i = 0; i < allPaysResult.snapshotLength; i++) {
                const no = parseInt(allPaysResult.snapshotItem(i).getAttribute('no')) || 0;
                if (no > maxNo) maxNo = no;
            }
            
            paysNode = xmlDoc.createElement('pays');
            paysNode.setAttribute('no', (maxNo + 1).toString());
            paysNode.setAttribute('nom', paysNom);
            
            const villesElement = xmlDoc.createElement('villes');
            paysNode.appendChild(villesElement);
            
            xmlDoc.documentElement.appendChild(paysNode);
        }
        
        return paysNode;
    }

    /**
     * Supprime une ville du fichier Villes.xml
     * @param {string} villeNom - Nom de la ville à supprimer
     * @returns {Promise<string>} - Contenu XML mis à jour
     */
    async deleteVilleFromVillesXML(villeNom) {
        try {
            // Charger le fichier Villes.xml
            const xmlDoc = await this.loadXML(this.villesXMLPath);
            
            // Utiliser XPath pour trouver la ville à supprimer
            const villeResult = xmlDoc.evaluate(
                `//ville[@nom='${villeNom}']`,
                xmlDoc,
                null,
                XPathResult.FIRST_ORDERED_NODE_TYPE,
                null
            );
            
            const villeNode = villeResult.singleNodeValue;
            if (villeNode && villeNode.parentNode) {
                // Supprimer la ville de son parent
                villeNode.parentNode.removeChild(villeNode);
            } else {
                throw new Error(`Ville "${villeNom}" non trouvée dans Villes.xml`);
            }
            
            return this.xmlToString(xmlDoc);
        } catch (error) {
            console.error('Erreur lors de la suppression de la ville:', error);
            throw error;
        }
    }

    /**
     * Supprime une ville d'un pays spécifique
     * @param {Document} xmlDoc - Document XML
     * @param {Node} paysNode - Nœud du pays
     * @param {string} villeNom - Nom de la ville
     */
    removeVilleFromPays(xmlDoc, paysNode, villeNom) {
        const villeResult = xmlDoc.evaluate(
            `.//ville[@nom='${villeNom}']`,
            paysNode,
            null,
            XPathResult.FIRST_ORDERED_NODE_TYPE,
            null
        );
        
        const villeNode = villeResult.singleNodeValue;
        if (villeNode && villeNode.parentNode) {
            villeNode.parentNode.removeChild(villeNode);
        }
    }

    /**
     * Convertit un document DOM en string XML
     * @param {Document} xmlDoc - Document XML
     * @returns {string} - String XML formatée
     */
    xmlToString(xmlDoc) {
        // Créer un serializer XML
        const serializer = new XMLSerializer();
        let xmlString = serializer.serializeToString(xmlDoc);
        
        // Formater le XML avec des indentations
        xmlString = this.formatXML(xmlString);
        
        return xmlString;
    }

    /**
     * Formate une string XML avec des indentations
     * @param {string} xmlString - String XML non formatée
     * @returns {string} - String XML formatée
     */
    formatXML(xmlString) {
        // Ajouter la déclaration XML si elle n'existe pas
        if (!xmlString.startsWith('<?xml')) {
            xmlString = '<?xml version="1.0" encoding="UTF-8"?>\n' + xmlString;
        }
        
        // Simple formatage (pour une meilleure solution, utiliser une bibliothèque)
        let formatted = '';
        let indent = 0;
        const tab = '  ';
        
        xmlString.split(/>\s*</).forEach(node => {
            if (node.match(/^\/\w/)) indent--;
            formatted += tab.repeat(indent > 0 ? indent : 0) + '<' + node + '>\n';
            if (node.match(/^<?\w[^>]*[^\/]$/) && !node.startsWith('<?xml')) indent++;
        });
        
        return formatted.substring(1, formatted.length - 2);
    }

    /**
     * Sauvegarde un fichier XML dans localStorage et télécharge le fichier
     * @param {string} fileName - Nom du fichier
     * @param {string} xmlContent - Contenu XML
     */
    async saveXMLFile(fileName, xmlContent) {
        try {
            // Sauvegarder dans localStorage pour persistance
            const storageKey = `xml_${fileName}`;
            localStorage.setItem(storageKey, xmlContent);
            console.log(`Fichier ${fileName} sauvegardé dans localStorage`);
            
            // Télécharger le fichier pour l'utilisateur
            const blob = new Blob([xmlContent], { type: 'application/xml' });
            const url = URL.createObjectURL(blob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            URL.revokeObjectURL(url);
            
            // Notifier que le fichier a été sauvegardé
            return true;
        } catch (error) {
            console.error(`Erreur lors de la sauvegarde de ${fileName}:`, error);
            throw error;
        }
    }

    /**
     * Charge un fichier XML depuis localStorage ou depuis le serveur
     * @param {string} filePath - Chemin vers le fichier XML
     * @returns {Promise<Document>} - Document XML parsé
     */
    async loadXMLWithStorage(filePath) {
        try {
            // Extraire le nom du fichier
            const fileName = filePath.split('/').pop();
            const storageKey = `xml_${fileName}`;
            
            // Vérifier d'abord dans localStorage
            const storedContent = localStorage.getItem(storageKey);
            if (storedContent) {
                console.log(`Chargement de ${fileName} depuis localStorage`);
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(storedContent, 'text/xml');
                
                // Validation
                const parserError = xmlDoc.getElementsByTagName('parsererror');
                if (parserError.length > 0) {
                    throw new Error('Erreur de parsing XML depuis localStorage');
                }
                
                return xmlDoc;
            }
            
            // Si pas dans localStorage, charger depuis le serveur
            console.log(`Chargement de ${fileName} depuis le serveur`);
            return await this.loadXML(filePath);
        } catch (error) {
            console.error(`Erreur lors du chargement de ${filePath}:`, error);
            throw error;
        }
    }

    /**
     * Récupère le contenu XML depuis localStorage
     * @param {string} fileName - Nom du fichier
     * @returns {string|null} - Contenu XML ou null
     */
    getXMLFromStorage(fileName) {
        const storageKey = `xml_${fileName}`;
        return localStorage.getItem(storageKey);
    }
}

// Export pour utilisation dans d'autres fichiers
window.XMLManager = XMLManager;

