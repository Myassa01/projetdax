/**
 * Gestionnaire de la page Ville
 * Charge et transforme le fichier NomVille.xml en HTML en utilisant XSLT
 */
class VilleManager {
    constructor() {
        this.villeNom = this.getVilleNom();
        this.init();
    }

    /**
     * Récupère le nom de la ville depuis l'URL
     * @returns {string|null} - Nom de la ville ou null
     */
    getVilleNom() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('ville') || null;
    }

    /**
     * Initialise le gestionnaire
     */
    async init() {
        if (!this.villeNom) {
            this.showError('Nom de ville non spécifié');
            return;
        }

        try {
            await this.loadAndTransformVille();
        } catch (error) {
            console.error('Erreur lors du chargement de la ville:', error);
            this.showError(`Erreur lors du chargement: ${error.message}`);
        }
    }

    /**
     * Charge le fichier XML et la feuille XSLT, puis effectue la transformation
     */
    async loadAndTransformVille() {
        // Charger le fichier XML de la ville depuis localStorage ou serveur
        let xmlText;
        
        if (window.XMLManager) {
            const xmlManager = new XMLManager();
            const storedContent = xmlManager.getXMLFromStorage(`${this.villeNom}.xml`);
            
            if (storedContent) {
                console.log(`Chargement de ${this.villeNom}.xml depuis localStorage`);
                xmlText = storedContent;
            } else {
                // Charger depuis le serveur
                const xmlResponse = await fetch(`../xml/${this.villeNom}.xml`);
                if (!xmlResponse.ok) {
                    throw new Error(`Fichier ${this.villeNom}.xml non trouvé`);
                }
                xmlText = await xmlResponse.text();
            }
        } else {
            // Fallback : charger depuis le serveur
            const xmlResponse = await fetch(`../xml/${this.villeNom}.xml`);
            if (!xmlResponse.ok) {
                throw new Error(`Fichier ${this.villeNom}.xml non trouvé`);
            }
            xmlText = await xmlResponse.text();
        }

        // Parser le XML en utilisant l'API DOM
        const xmlParser = new DOMParser();
        const xmlDoc = xmlParser.parseFromString(xmlText, 'text/xml');

        // Valider le document XML
        this.validateVilleXML(xmlDoc);

        // Charger la feuille de style XSLT
        const xslResponse = await fetch('../xsl/ville.xsl');
        if (!xslResponse.ok) {
            throw new Error('Feuille de style XSLT non trouvée');
        }
        const xslText = await xslResponse.text();

        // Parser le XSLT
        const xslParser = new DOMParser();
        const xslDoc = xslParser.parseFromString(xslText, 'text/xml');

        // Effectuer la transformation XSLT
        const transformedHTML = this.transformXML(xmlDoc, xslDoc);

        // Afficher le résultat
        const contentDiv = document.getElementById('ville-content');
        if (contentDiv) {
            contentDiv.innerHTML = transformedHTML;
        }
    }

    /**
     * Valide le document XML de la ville en utilisant l'API DOM
     * @param {Document} xmlDoc - Document XML
     */
    validateVilleXML(xmlDoc) {
        // Vérifier les erreurs de parsing
        const parserError = xmlDoc.getElementsByTagName('parsererror');
        if (parserError.length > 0) {
            throw new Error('Erreur de parsing XML: ' + parserError[0].textContent);
        }

        // Vérifier que l'élément racine est "ville"
        const rootElement = xmlDoc.documentElement;
        if (!rootElement || rootElement.nodeName !== 'ville') {
            throw new Error('Structure XML invalide: élément racine "ville" manquant');
        }

        // Vérifier la présence de l'attribut nom
        if (!rootElement.getAttribute('nom')) {
            throw new Error('Structure XML invalide: attribut "nom" manquant');
        }
    }

    /**
     * Transforme le document XML en HTML en utilisant XSLT
     * @param {Document} xmlDoc - Document XML
     * @param {Document} xslDoc - Document XSLT
     * @returns {string} - HTML transformé
     */
    transformXML(xmlDoc, xslDoc) {
        // Vérifier si le navigateur supporte XSLTProcessor
        if (typeof XSLTProcessor === 'undefined') {
            // Fallback: transformation manuelle si XSLTProcessor n'est pas disponible
            return this.manualTransform(xmlDoc);
        }

        try {
            // Créer un processeur XSLT
            const processor = new XSLTProcessor();
            processor.importStylesheet(xslDoc);

            // Effectuer la transformation
            const resultDocument = processor.transformToDocument(xmlDoc);

            // Convertir le document résultant en string HTML
            const serializer = new XMLSerializer();
            let htmlString = serializer.serializeToString(resultDocument);

            // Extraire le contenu du body si nécessaire
            const bodyMatch = htmlString.match(/<body[^>]*>([\s\S]*)<\/body>/i);
            if (bodyMatch) {
                htmlString = bodyMatch[1];
            }

            return htmlString;
        } catch (error) {
            console.warn('Erreur lors de la transformation XSLT, utilisation du fallback:', error);
            return this.manualTransform(xmlDoc);
        }
    }

    /**
     * Transformation manuelle si XSLTProcessor n'est pas disponible
     * @param {Document} xmlDoc - Document XML
     * @returns {string} - HTML généré
     */
    manualTransform(xmlDoc) {
        const rootElement = xmlDoc.documentElement;
        const villeNom = rootElement.getAttribute('nom');
        const descriptif = rootElement.getElementsByTagName('descriptif')[0]?.textContent || '';

        let html = `
            <section class="card ville-card">
                <div class="ville-header">
                    <h1>${villeNom}</h1>
                    <p class="descriptif">${descriptif}</p>
                </div>
        `;

        // Sites touristiques
        const sites = rootElement.getElementsByTagName('site');
        if (sites.length > 0) {
            html += `
                <div class="section">
                    <h2>Sites Touristiques</h2>
                    <div class="sites-grid">
            `;
            for (let i = 0; i < sites.length; i++) {
                const site = sites[i];
                const siteNom = site.getAttribute('nom');
                const sitePhoto = site.getAttribute('photo');
                // Support des images base64 et des chemins relatifs
                const photoSrc = sitePhoto.startsWith('data:') ? sitePhoto : `../${sitePhoto}`;
                html += `
                    <div class="site-item">
                        <img src="${photoSrc}" alt="${siteNom}" onerror="if(!this.src.startsWith('data:')) { this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'200\\' height=\\'150\\'%3E%3Crect fill=\\'%23ddd\\' width=\\'200\\' height=\\'150\\'/%3E%3Ctext x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' dy=\\'.3em\\'%3EImage non disponible%3C/text%3E%3C/svg%3E'; }">
                        <p><strong>${siteNom}</strong></p>
                    </div>
                `;
            }
            html += `
                    </div>
                </div>
            `;
        }

        // Hôtels
        html += this.generateListSection(rootElement, 'hotels', 'hotel', 'Hôtels');
        
        // Restaurants
        html += this.generateListSection(rootElement, 'restaurants', 'restaurant', 'Restaurants');
        
        // Gares
        html += this.generateListSection(rootElement, 'gares', 'gare', 'Gares');
        
        // Aéroports
        html += this.generateListSection(rootElement, 'aeroports', 'aeroport', 'Aéroports');

        html += `
                <div class="section actions-section">
                    <button id="btn-generate-pdf" class="btn btn-primary">Générer PDF</button>
                </div>
            </section>
        `;

        return html;
    }

    /**
     * Génère une section de liste (hôtels, restaurants, etc.)
     * @param {Element} rootElement - Élément racine
     * @param {string} containerTag - Nom de la balise conteneur
     * @param {string} itemTag - Nom de la balise élément
     * @param {string} title - Titre de la section
     * @returns {string} - HTML de la section
     */
    generateListSection(rootElement, containerTag, itemTag, title) {
        const container = rootElement.getElementsByTagName(containerTag)[0];
        if (!container) return '';

        const items = container.getElementsByTagName(itemTag);
        if (items.length === 0) return '';

        let html = `
            <div class="section">
                <h2>${title}</h2>
                <ul class="liste">
        `;

        for (let i = 0; i < items.length; i++) {
            html += `<li>${items[i].textContent}</li>`;
        }

        html += `
                </ul>
            </div>
        `;

        return html;
    }

    /**
     * Affiche un message d'erreur
     * @param {string} message - Message d'erreur
     */
    showError(message) {
        const contentDiv = document.getElementById('ville-content');
        if (contentDiv) {
            contentDiv.innerHTML = `
                <section class="card error-card">
                    <h2>Erreur</h2>
                    <p>${message}</p>
                    <a href="index.html" class="btn btn-primary">Retour à l'accueil</a>
                </section>
            `;
        }
    }
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    const villeManager = new VilleManager();
    
    // Ajouter l'écouteur pour le bouton PDF après le chargement
    setTimeout(() => {
        const btnPDF = document.getElementById('btn-generate-pdf');
        if (btnPDF) {
            btnPDF.addEventListener('click', () => {
                villeManager.generatePDF();
            });
        }
    }, 1000);
});

// Ajouter la méthode generatePDF au prototype
VilleManager.prototype.generatePDF = async function() {
    try {
        if (!this.villeNom) {
            alert('Nom de ville non spécifié');
            return;
        }

        // Charger le fichier XML de la ville
        const xmlResponse = await fetch(`../xml/${this.villeNom}.xml`);
        if (!xmlResponse.ok) {
            throw new Error(`Fichier ${this.villeNom}.xml non trouvé`);
        }
        const xmlText = await xmlResponse.text();

        // Parser le XML en utilisant l'API DOM
        const xmlParser = new DOMParser();
        const xmlDoc = xmlParser.parseFromString(xmlText, 'text/xml');

        // Valider le document XML
        this.validateVilleXML(xmlDoc);

        // Charger la feuille de style XSLT pour PDF
        const xslResponse = await fetch('../xsl/ville-pdf.xsl');
        if (!xslResponse.ok) {
            // Si la feuille PDF n'existe pas, utiliser la feuille standard
            console.warn('Feuille XSLT PDF non trouvée, utilisation de la feuille standard');
            this.generatePDFWithStandardXSL(xmlDoc);
            return;
        }
        const xslText = await xslResponse.text();

        // Parser le XSLT
        const xslParser = new DOMParser();
        const xslDoc = xslParser.parseFromString(xslText, 'text/xml');

        // Effectuer la transformation XSLT
        const transformedHTML = this.transformXML(xmlDoc, xslDoc);

        // Ouvrir une nouvelle fenêtre avec le HTML transformé
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(transformedHTML);
            printWindow.document.close();
            
            // Attendre que le contenu soit chargé puis imprimer
            printWindow.onload = function() {
                setTimeout(() => {
                    printWindow.print();
                }, 250);
            };
        } else {
            // Si les popups sont bloquées, utiliser window.print() sur la page actuelle
            alert('Les popups sont bloquées. Utilisation de l\'impression standard.');
            window.print();
        }
    } catch (error) {
        console.error('Erreur lors de la génération du PDF:', error);
        alert(`Erreur lors de la génération du PDF: ${error.message}`);
        // Fallback: utiliser window.print()
        window.print();
    }
};

// Méthode de fallback utilisant la feuille XSLT standard
VilleManager.prototype.generatePDFWithStandardXSL = async function(xmlDoc) {
    try {
        // Charger la feuille de style XSLT standard
        const xslResponse = await fetch('../xsl/ville.xsl');
        if (!xslResponse.ok) {
            throw new Error('Feuille de style XSLT non trouvée');
        }
        const xslText = await xslResponse.text();

        // Parser le XSLT
        const xslParser = new DOMParser();
        const xslDoc = xslParser.parseFromString(xslText, 'text/xml');

        // Effectuer la transformation XSLT
        const transformedHTML = this.transformXML(xmlDoc, xslDoc);

        // Ouvrir une nouvelle fenêtre avec le HTML transformé
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(transformedHTML);
            printWindow.document.close();
            
            // Attendre que le contenu soit chargé puis imprimer
            printWindow.onload = function() {
                setTimeout(() => {
                    printWindow.print();
                }, 250);
            };
        } else {
            window.print();
        }
    } catch (error) {
        console.error('Erreur lors de la génération du PDF:', error);
        window.print();
    }
};

