/**
 * Gestionnaire du Formulaire de Ville
 * Gère la création et la modification de villes avec validation et sauvegarde XML
 */
class FormulaireManager {
    constructor() {
        this.mode = this.getMode(); // 'creation' ou 'modification'
        this.villeNom = this.getVilleNom(); // Nom de la ville en mode modification
        this.xmlManager = new XMLManager();
        this.init();
    }

    /**
     * Initialise le gestionnaire de formulaire
     */
    init() {
        this.setupEventListeners();
        this.setupDynamicSections();
        this.setupRealTimeValidation();
        
        // Ajouter un site par défaut en mode création
        if (this.mode === 'creation') {
            this.addSite();
            this.updateFormTitle('Ajouter une nouvelle ville');
        } else if (this.mode === 'modification') {
            this.updateFormTitle(`Modifier la ville: ${this.villeNom}`);
            this.loadVilleData();
        }
    }

    /**
     * Détermine le mode du formulaire (création ou modification)
     * @returns {string} - 'creation' ou 'modification'
     */
    getMode() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('mode') || 'creation';
    }

    /**
     * Récupère le nom de la ville en mode modification
     * @returns {string|null} - Nom de la ville ou null
     */
    getVilleNom() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('ville') || null;
    }

    /**
     * Met à jour le titre du formulaire
     * @param {string} title - Nouveau titre
     */
    updateFormTitle(title) {
        const titleElement = document.getElementById('form-title');
        if (titleElement) {
            titleElement.textContent = title;
        }
    }

    /**
     * Configure les écouteurs d'événements principaux
     */
    setupEventListeners() {
        // Soumission du formulaire
        const form = document.getElementById('form-ville');
        if (form) {
            form.addEventListener('submit', (e) => this.submitForm(e));
        }

        // Bouton annuler
        const btnCancel = document.getElementById('btn-cancel');
        if (btnCancel) {
            btnCancel.addEventListener('click', () => {
                if (confirm('Êtes-vous sûr de vouloir annuler ? Les modifications seront perdues.')) {
                    window.location.href = 'index.html';
                }
            });
        }
    }

    /**
     * Configure les sections dynamiques (sites, hôtels, etc.)
     */
    setupDynamicSections() {
        // Sites touristiques (au moins un requis)
        const btnAjouterSite = document.getElementById('btn-ajouter-site');
        if (btnAjouterSite) {
            btnAjouterSite.addEventListener('click', () => this.addSite());
        }

        // Hôtels (optionnels)
        const btnAjouterHotel = document.getElementById('btn-ajouter-hotel');
        if (btnAjouterHotel) {
            btnAjouterHotel.addEventListener('click', () => this.addHotel());
        }

        // Restaurants (optionnels)
        const btnAjouterRestaurant = document.getElementById('btn-ajouter-restaurant');
        if (btnAjouterRestaurant) {
            btnAjouterRestaurant.addEventListener('click', () => this.addRestaurant());
        }

        // Gares (optionnels)
        const btnAjouterGare = document.getElementById('btn-ajouter-gare');
        if (btnAjouterGare) {
            btnAjouterGare.addEventListener('click', () => this.addGare());
        }

        // Aéroports (optionnels)
        const btnAjouterAeroport = document.getElementById('btn-ajouter-aeroport');
        if (btnAjouterAeroport) {
            btnAjouterAeroport.addEventListener('click', () => this.addAeroport());
        }
    }

    /**
     * Configure la validation en temps réel
     */
    setupRealTimeValidation() {
        const inputs = document.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    /**
     * Valide un champ du formulaire
     * @param {HTMLElement} field - Champ à valider
     * @returns {boolean} - True si valide, false sinon
     */
    validateField(field) {
        const value = field.value.trim();
        const formGroup = field.closest('.form-group');
        
        // Réinitialiser l'état
        formGroup?.classList.remove('valid', 'invalid');
        const errorMessage = formGroup?.querySelector('.error-message');
        if (errorMessage) errorMessage.remove();

        // Validation basique
        if (field.hasAttribute('required') && !value) {
            this.showFieldError(field, 'Ce champ est obligatoire');
            return false;
        }

        // Validation de la longueur
        if (field.hasAttribute('maxlength')) {
            const maxLength = parseInt(field.getAttribute('maxlength'));
            if (value.length > maxLength) {
                this.showFieldError(field, `Maximum ${maxLength} caractères autorisés`);
                return false;
            }
        }

        // Si tout est valide
        formGroup?.classList.add('valid');
        return true;
    }

    /**
     * Affiche une erreur pour un champ
     * @param {HTMLElement} field - Champ en erreur
     * @param {string} message - Message d'erreur
     */
    showFieldError(field, message) {
        const formGroup = field.closest('.form-group');
        formGroup?.classList.add('invalid');
        
        const errorMessage = document.createElement('span');
        errorMessage.className = 'error-message';
        errorMessage.textContent = message;
        formGroup?.appendChild(errorMessage);
        
        field.classList.add('error');
    }

    /**
     * Efface l'erreur d'un champ
     * @param {HTMLElement} field - Champ
     */
    clearFieldError(field) {
        field.classList.remove('error');
        const formGroup = field.closest('.form-group');
        formGroup?.classList.remove('invalid');
        
        const errorMessage = formGroup?.querySelector('.error-message');
        if (errorMessage) errorMessage.remove();
    }

    /**
     * Ajoute un champ site touristique avec upload d'image
     */
    addSite() {
        const container = document.getElementById('sites-container');
        if (!container) return;

        const siteCount = container.children.length + 1;
        const siteHTML = `
            <div class="dynamic-item" data-type="site" data-site-id="${siteCount}">
                <div class="dynamic-item-fields">
                    <div class="form-group">
                        <label for="site_nom_${siteCount}" class="required">Nom du Site <span class="required-mark">*</span></label>
                        <input type="text" id="site_nom_${siteCount}" name="site_nom" required maxlength="100" placeholder="Ex: Kasbah">
                    </div>
                    <div class="form-group">
                        <label for="site_photo_${siteCount}" class="required">Photo <span class="required-mark">*</span></label>
                        <div class="photo-upload-container">
                            <input type="file" id="site_photo_file_${siteCount}" name="site_photo_file" accept="image/*" class="photo-file-input">
                            <div class="photo-upload-options">
                                <button type="button" class="btn-upload" onclick="document.getElementById('site_photo_file_${siteCount}').click()">
                                    📷 Choisir une image
                                </button>
                                <span class="photo-or">ou</span>
                                <input type="text" id="site_photo_${siteCount}" name="site_photo" maxlength="200" placeholder="Ex: images/kasbah.jpg" class="photo-path-input">
                            </div>
                            <div id="photo_preview_${siteCount}" class="photo-preview" style="display: none;">
                                <img id="photo_preview_img_${siteCount}" src="" alt="Aperçu">
                                <button type="button" class="btn-remove-preview" onclick="this.closest('.photo-preview').style.display='none'; document.getElementById('site_photo_${siteCount}').value=''; document.getElementById('site_photo_file_${siteCount}').value='';">✕</button>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="dynamic-item-actions">
                    <button type="button" class="btn-remove" onclick="this.closest('.dynamic-item').remove()">🗑 Supprimer</button>
                </div>
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', siteHTML);
        
        // Configurer l'upload d'image
        const fileInput = document.getElementById(`site_photo_file_${siteCount}`);
        const photoInput = document.getElementById(`site_photo_${siteCount}`);
        const previewDiv = document.getElementById(`photo_preview_${siteCount}`);
        const previewImg = document.getElementById(`photo_preview_img_${siteCount}`);
        
        // Gérer la sélection d'un fichier
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                // Vérifier que c'est une image
                if (!file.type.startsWith('image/')) {
                    alert('Veuillez sélectionner un fichier image');
                    fileInput.value = '';
                    return;
                }
                
                // Vérifier la taille (max 5MB)
                if (file.size > 5 * 1024 * 1024) {
                    alert('L\'image est trop volumineuse. Taille maximale : 5MB');
                    fileInput.value = '';
                    return;
                }
                
                // Lire le fichier et afficher la prévisualisation
                const reader = new FileReader();
                reader.onload = (event) => {
                    const imageData = event.target.result;
                    previewImg.src = imageData;
                    previewDiv.style.display = 'block';
                    
                    // Stocker l'image en base64 ou le nom du fichier
                    // Option 1: Stocker en base64 (pour un environnement sans serveur)
                    photoInput.value = imageData; // Base64 data URL
                    
                    // Option 2: Stocker juste le nom du fichier (pour un environnement avec serveur)
                    // photoInput.value = `images/${file.name}`;
                };
                reader.readAsDataURL(file);
            }
        });
        
        // Si l'utilisateur saisit un chemin manuellement, masquer la prévisualisation
        photoInput.addEventListener('input', (e) => {
            if (e.target.value && !e.target.value.startsWith('data:')) {
                previewDiv.style.display = 'none';
                fileInput.value = '';
            }
        });
        
        // Ajouter la validation en temps réel
        const newInputs = container.lastElementChild.querySelectorAll('input[type="text"]');
        newInputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    /**
     * Ajoute un champ hôtel
     */
    addHotel() {
        this.addDynamicItem('hotels', 'hotel', 'Nom de l\'Hôtel');
    }

    /**
     * Ajoute un champ restaurant
     */
    addRestaurant() {
        this.addDynamicItem('restaurants', 'restaurant', 'Nom du Restaurant');
    }

    /**
     * Ajoute un champ gare
     */
    addGare() {
        this.addDynamicItem('gares', 'gare', 'Nom de la Gare');
    }

    /**
     * Ajoute un champ aéroport
     */
    addAeroport() {
        this.addDynamicItem('aeroports', 'aeroport', 'Nom de l\'Aéroport');
    }

    /**
     * Ajoute un élément dynamique générique
     * @param {string} containerId - ID du conteneur
     * @param {string} itemType - Type d'élément
     * @param {string} label - Libellé du champ
     */
    addDynamicItem(containerId, itemType, label) {
        const container = document.getElementById(`${containerId}-container`);
        if (!container) return;

        const itemCount = container.children.length + 1;
        const itemHTML = `
            <div class="dynamic-item" data-type="${itemType}">
                <div class="dynamic-item-fields">
                    <div class="form-group">
                        <label for="${itemType}_${itemCount}">${label}</label>
                        <input type="text" id="${itemType}_${itemCount}" name="${itemType}" maxlength="100" placeholder="Ex: ${label}">
                    </div>
                </div>
                <div class="dynamic-item-actions">
                    <button type="button" class="btn-remove" onclick="this.closest('.dynamic-item').remove()">🗑 Supprimer</button>
                </div>
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', itemHTML);
    }

    /**
     * Charge les données d'une ville en mode modification
     * Utilise l'API DOM pour parser le fichier NomVille.xml et Villes.xml
     */
    async loadVilleData() {
        if (!this.villeNom) {
            console.error('Nom de ville non spécifié');
            return;
        }

        try {
            this.showLoading('Chargement des données de la ville...');
            
            // Charger le fichier NomVille.xml depuis localStorage ou serveur
            let xmlDoc;
            const storedContent = this.xmlManager.getXMLFromStorage(`${this.villeNom}.xml`);
            if (storedContent) {
                console.log(`Chargement de ${this.villeNom}.xml depuis localStorage`);
                const parser = new DOMParser();
                xmlDoc = parser.parseFromString(storedContent, 'text/xml');
            } else {
                console.log(`Chargement de ${this.villeNom}.xml depuis le serveur`);
                xmlDoc = await this.xmlManager.loadXML(`../xml/${this.villeNom}.xml`);
            }
            
            // Valider la structure du document
            this.validateVilleXML(xmlDoc);
            
            // Charger aussi Villes.xml pour récupérer pays et continent
            let pays = '';
            let continent = '';
            try {
                const villesDoc = await this.xmlManager.loadXML('../xml/Villes.xml');
                // Utiliser XPath pour trouver la ville dans Villes.xml
                const villeResult = villesDoc.evaluate(
                    `//ville[@nom='${this.villeNom}']`,
                    villesDoc,
                    null,
                    XPathResult.FIRST_ORDERED_NODE_TYPE,
                    null
                );
                const villeNode = villeResult.singleNodeValue;
                if (villeNode) {
                    // Trouver le pays parent
                    const paysNode = villeNode.closest('pays');
                    if (paysNode) {
                        pays = paysNode.getAttribute('nom') || '';
                    }
                    // Trouver le continent (on peut le déduire depuis les continents disponibles)
                    const continentsResult = villesDoc.evaluate(
                        '//continent',
                        villesDoc,
                        null,
                        XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
                        null
                    );
                    // Pour l'instant, on prend le premier continent disponible
                    // Dans un vrai projet, on pourrait avoir une relation pays-continent
                    if (continentsResult.snapshotLength > 0) {
                        continent = continentsResult.snapshotItem(0).getAttribute('nom') || '';
                    }
                }
            } catch (error) {
                console.warn('Impossible de charger Villes.xml pour récupérer pays et continent:', error);
            }
            
            // Remplir le formulaire avec les données
            this.populateFormWithData(xmlDoc, pays, continent);
            
            this.hideLoading();
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
            this.hideLoading();
            alert(`Erreur lors du chargement des données: ${error.message}`);
            window.location.href = 'index.html';
        }
    }

    /**
     * Valide la structure du document XML de la ville en utilisant l'API DOM
     * @param {Document} xmlDoc - Document XML
     */
    validateVilleXML(xmlDoc) {
        // Vérifier que l'élément racine est "ville"
        const rootElement = xmlDoc.documentElement;
        if (!rootElement || rootElement.nodeName !== 'ville') {
            throw new Error('Structure XML invalide: élément racine "ville" manquant');
        }
        
        // Vérifier la présence de l'attribut nom
        if (!rootElement.getAttribute('nom')) {
            throw new Error('Structure XML invalide: attribut "nom" manquant sur l\'élément ville');
        }
        
        // Vérifier la présence du descriptif
        const descriptif = rootElement.getElementsByTagName('descriptif')[0];
        if (!descriptif) {
            throw new Error('Structure XML invalide: élément "descriptif" manquant');
        }
        
        // Vérifier la présence des sites (au moins un)
        const sites = rootElement.getElementsByTagName('sites')[0];
        if (!sites) {
            throw new Error('Structure XML invalide: élément "sites" manquant');
        }
        
        const siteElements = sites.getElementsByTagName('site');
        if (siteElements.length === 0) {
            throw new Error('Structure XML invalide: aucun site trouvé');
        }
    }

    /**
     * Remplit le formulaire avec les données du document XML
     * @param {Document} xmlDoc - Document XML parsé
     * @param {string} pays - Nom du pays (depuis Villes.xml)
     * @param {string} continent - Nom du continent (depuis Villes.xml)
     */
    populateFormWithData(xmlDoc, pays = '', continent = '') {
        const rootElement = xmlDoc.documentElement;
        
        // Remplir les champs de base
        document.getElementById('ville').value = rootElement.getAttribute('nom') || '';
        document.getElementById('descriptif').value = rootElement.getElementsByTagName('descriptif')[0]?.textContent || '';
        
        // Remplir pays et continent depuis Villes.xml
        if (pays) {
            document.getElementById('pays').value = pays;
        }
        if (continent) {
            document.getElementById('continent').value = continent;
        }
        
        // Remplir les sites
        const sites = rootElement.getElementsByTagName('site');
        const sitesContainer = document.getElementById('sites-container');
        sitesContainer.innerHTML = ''; // Vider le conteneur
        
        for (let i = 0; i < sites.length; i++) {
            const site = sites[i];
            this.addSite();
            const lastSite = sitesContainer.lastElementChild;
            const nomInput = lastSite.querySelector('input[name="site_nom"]');
            const photoInput = lastSite.querySelector('input[name="site_photo"]');
            const previewDiv = lastSite.querySelector('.photo-preview');
            const previewImg = lastSite.querySelector('.photo-preview img');
            
            if (nomInput) {
                nomInput.value = site.getAttribute('nom') || '';
            }
            
            if (photoInput) {
                const photoPath = site.getAttribute('photo') || '';
                photoInput.value = photoPath;
                
                // Si c'est une image base64, afficher la prévisualisation
                if (photoPath.startsWith('data:image/')) {
                    if (previewImg) {
                        previewImg.src = photoPath;
                    }
                    if (previewDiv) {
                        previewDiv.style.display = 'block';
                    }
                }
            }
        }
        
        // Remplir les hôtels
        this.populateListElements('hotels', 'hotel', rootElement);
        
        // Remplir les restaurants
        this.populateListElements('restaurants', 'restaurant', rootElement);
        
        // Remplir les gares
        this.populateListElements('gares', 'gare', rootElement);
        
        // Remplir les aéroports
        this.populateListElements('aeroports', 'aeroport', rootElement);
    }

    /**
     * Remplit une liste d'éléments (hôtels, restaurants, etc.)
     * @param {string} containerId - ID du conteneur
     * @param {string} elementTag - Nom de la balise XML
     * @param {Element} rootElement - Élément racine du document XML
     */
    populateListElements(containerId, elementTag, rootElement) {
        const elements = rootElement.getElementsByTagName(elementTag);
        const container = document.getElementById(`${containerId}-container`);
        if (!container) return;
        
        container.innerHTML = ''; // Vider le conteneur
        
        for (let i = 0; i < elements.length; i++) {
            const element = elements[i];
            const methodName = `add${elementTag.charAt(0).toUpperCase() + elementTag.slice(1)}`;
            if (this[methodName]) {
                this[methodName]();
                const lastItem = container.lastElementChild;
                const input = lastItem.querySelector('input');
                if (input) {
                    input.value = element.textContent || '';
                }
            }
        }
    }

    /**
     * Valide tout le formulaire avant soumission
     * @returns {boolean} - True si valide, false sinon
     */
    validateForm() {
        let isValid = true;
        
        // Valider tous les champs requis
        const requiredFields = document.querySelectorAll('input[required], textarea[required]');
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });
        
        // Vérifier qu'il y a au moins un site
        const sitesContainer = document.getElementById('sites-container');
        if (!sitesContainer || sitesContainer.children.length === 0) {
            alert('Au moins un site touristique est requis');
            isValid = false;
        } else {
            // Valider chaque site
            sitesContainer.querySelectorAll('.dynamic-item').forEach(siteItem => {
                const nomInput = siteItem.querySelector('input[name="site_nom"]');
                const photoInput = siteItem.querySelector('input[name="site_photo"]');
                const fileInput = siteItem.querySelector('input[name="site_photo_file"]');
                
                // Valider le nom
                if (nomInput && !this.validateField(nomInput)) {
                    isValid = false;
                }
                
                // Valider la photo (soit fichier uploadé, soit chemin saisi)
                const hasPhoto = (photoInput && photoInput.value.trim()) || 
                                (fileInput && fileInput.files.length > 0);
                
                if (!hasPhoto) {
                    const photoGroup = photoInput?.closest('.form-group');
                    if (photoGroup) {
                        photoGroup.classList.add('invalid');
                        let errorMsg = photoGroup.querySelector('.error-message');
                        if (!errorMsg) {
                            errorMsg = document.createElement('span');
                            errorMsg.className = 'error-message';
                            photoGroup.appendChild(errorMsg);
                        }
                        errorMsg.textContent = 'Une photo est requise (fichier ou chemin)';
                        errorMsg.style.display = 'block';
                    }
                    isValid = false;
                } else if (photoInput && photoInput.value.trim()) {
                    // Si un chemin est saisi, valider le champ texte
                    if (!this.validateField(photoInput)) {
                        isValid = false;
                    }
                }
            });
        }
        
        return isValid;
    }

    /**
     * Collecte les données du formulaire
     * @returns {Object} - Objet contenant toutes les données du formulaire
     */
    collectFormData() {
        const formData = {
            ville: document.getElementById('ville').value.trim(),
            pays: document.getElementById('pays').value.trim(),
            continent: document.getElementById('continent').value.trim(),
            descriptif: document.getElementById('descriptif').value.trim(),
            sites: [],
            hotels: [],
            restaurants: [],
            gares: [],
            aeroports: []
        };
        
        // Collecter les sites
        const sitesContainer = document.getElementById('sites-container');
        sitesContainer.querySelectorAll('.dynamic-item').forEach(siteItem => {
            const nomInput = siteItem.querySelector('input[name="site_nom"]');
            const photoInput = siteItem.querySelector('input[name="site_photo"]');
            const fileInput = siteItem.querySelector('input[name="site_photo_file"]');
            
            if (nomInput && photoInput) {
                let photoPath = photoInput.value.trim();
                
                // Si un fichier a été sélectionné mais pas encore converti
                if (fileInput && fileInput.files.length > 0 && !photoPath) {
                    // Le fichier sera déjà converti en base64 par l'event listener
                    photoPath = photoInput.value;
                }
                
                if (nomInput.value.trim() && photoPath) {
                    formData.sites.push({
                        nom: nomInput.value.trim(),
                        photo: photoPath
                    });
                }
            }
        });
        
        // Collecter les hôtels
        this.collectListItems('hotels-container', 'hotels', formData);
        
        // Collecter les restaurants
        this.collectListItems('restaurants-container', 'restaurants', formData);
        
        // Collecter les gares
        this.collectListItems('gares-container', 'gares', formData);
        
        // Collecter les aéroports
        this.collectListItems('aeroports-container', 'aeroports', formData);
        
        return formData;
    }

    /**
     * Collecte les éléments d'une liste
     * @param {string} containerId - ID du conteneur
     * @param {string} dataKey - Clé dans l'objet formData
     * @param {Object} formData - Objet de données du formulaire
     */
    collectListItems(containerId, dataKey, formData) {
        const container = document.getElementById(containerId);
        if (container) {
            container.querySelectorAll('.dynamic-item').forEach(item => {
                const input = item.querySelector('input');
                if (input && input.value.trim()) {
                    formData[dataKey].push(input.value.trim());
                }
            });
        }
    }

    /**
     * Soumet le formulaire
     * @param {Event} e - Événement de soumission
     */
    async submitForm(e) {
        e.preventDefault();
        
        // Valider le formulaire
        if (!this.validateForm()) {
            alert('Veuillez corriger les erreurs avant de soumettre');
            return;
        }
        
        try {
            this.showLoading('Enregistrement en cours...');
            
            // Collecter les données du formulaire
            const formData = this.collectFormData();
            
            // Créer ou mettre à jour le fichier NomVille.xml
            let villeXMLContent;
            if (this.mode === 'modification') {
                // Charger depuis localStorage ou serveur
                try {
                    const storedContent = this.xmlManager.getXMLFromStorage(`${this.villeNom}.xml`);
                    if (storedContent) {
                        const parser = new DOMParser();
                        const xmlDoc = parser.parseFromString(storedContent, 'text/xml');
                        villeXMLContent = await this.xmlManager.updateVilleXML(this.villeNom, formData);
                    } else {
                        villeXMLContent = await this.xmlManager.updateVilleXML(this.villeNom, formData);
                    }
                } catch (error) {
                    villeXMLContent = await this.xmlManager.updateVilleXML(this.villeNom, formData);
                }
            } else {
                villeXMLContent = this.xmlManager.createVilleXML(formData);
            }
            
            // Sauvegarder le fichier NomVille.xml dans localStorage
            await this.xmlManager.saveXMLFile(`${formData.ville}.xml`, villeXMLContent);
            
            // Mettre à jour le fichier Villes.xml
            let villesXMLContent;
            try {
                // Charger Villes.xml depuis localStorage ou serveur
                const storedVilles = this.xmlManager.getXMLFromStorage('Villes.xml');
                if (storedVilles) {
                    const parser = new DOMParser();
                    const villesDoc = parser.parseFromString(storedVilles, 'text/xml');
                    // Mettre à jour avec les nouvelles données
                    villesXMLContent = await this.xmlManager.updateVillesXML(
                        formData,
                        this.mode === 'modification',
                        this.mode === 'modification' ? this.villeNom : null
                    );
                } else {
                    // Charger depuis le serveur puis mettre à jour
                    const villesDoc = await this.xmlManager.loadXML('../xml/Villes.xml');
                    villesXMLContent = await this.xmlManager.updateVillesXML(
                        formData,
                        this.mode === 'modification',
                        this.mode === 'modification' ? this.villeNom : null
                    );
                }
            } catch (error) {
                // Si le fichier n'existe pas, créer un nouveau
                villesXMLContent = await this.xmlManager.updateVillesXML(
                    formData,
                    false,
                    null
                );
            }
            
            // Sauvegarder Villes.xml dans localStorage
            await this.xmlManager.saveXMLFile('Villes.xml', villesXMLContent);
            
            this.hideLoading();
            
            // Afficher un message de succès
            alert(`Ville ${this.mode === 'modification' ? 'modifiée' : 'ajoutée'} avec succès !\n\nLes fichiers XML ont été sauvegardés dans le navigateur (localStorage) et téléchargés.`);
            
            // Rediriger vers la page d'accueil après un court délai pour permettre la sauvegarde
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 500);
            
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
            this.hideLoading();
            alert(`Erreur lors de la sauvegarde: ${error.message}`);
        }
    }

    /**
     * Affiche un indicateur de chargement
     * @param {string} message - Message à afficher
     */
    showLoading(message = 'Chargement...') {
        const loading = document.createElement('div');
        loading.className = 'loading-overlay';
        loading.id = 'loading-overlay';
        loading.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>${message}</p>
            </div>
        `;
        loading.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 3000;
            color: white;
        `;
        document.body.appendChild(loading);
    }

    /**
     * Cache l'indicateur de chargement
     */
    hideLoading() {
        const loading = document.getElementById('loading-overlay');
        if (loading) {
            loading.remove();
        }
    }
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    new FormulaireManager();
});
