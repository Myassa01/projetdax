<?xml version="1.0" encoding="UTF-8"?>
<!-- 
    Feuille de style XSLT pour transformer les fichiers NomVille.xml en HTML
    Cette feuille de style fonctionne avec n'importe quel fichier NomVille.xml
-->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
    <!-- Configuration de la sortie : HTML avec encodage UTF-8 -->
    <xsl:output method="html" encoding="UTF-8" indent="yes"/>
    
    <!-- Template racine : point d'entrée de la transformation -->
    <xsl:template match="/">
        <section class="card ville-card">
            <!-- Appliquer le template pour l'élément ville -->
            <xsl:apply-templates select="ville"/>
            
            <!-- Section avec le bouton pour générer le PDF -->
            <div class="section actions-section">
                <button id="btn-generate-pdf" class="btn btn-primary" onclick="window.print()">Générer PDF</button>
            </div>
        </section>
    </xsl:template>
    
    <!-- Template principal pour l'élément ville -->
    <xsl:template match="ville">
        <!-- En-tête de la ville avec nom et descriptif -->
        <div class="ville-header">
            <h1><xsl:value-of select="@nom"/></h1>
            <p class="descriptif"><xsl:value-of select="descriptif"/></p>
        </div>
        
        <!-- Section Sites Touristiques -->
        <xsl:if test="sites">
            <div class="section">
                <h2>Sites Touristiques</h2>
                <div class="sites-grid">
                    <!-- Parcourir tous les sites -->
                    <xsl:for-each select="sites/site">
                        <div class="site-item">
                            <!-- Afficher l'image du site : supporte les chemins relatifs et les images base64 -->
                            <xsl:choose>
                                <!-- Si l'image est en base64 (commence par "data:"), utiliser directement -->
                                <xsl:when test="starts-with(@photo, 'data:')">
                                    <img src="{@photo}" alt="{@nom}" 
                                         onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'150\'%3E%3Crect fill=\'%23ddd\' width=\'200\' height=\'150\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\'%3EImage non disponible%3C/text%3E%3C/svg%3E'"/>
                                </xsl:when>
                                <!-- Sinon, ajouter le chemin relatif -->
                                <xsl:otherwise>
                                    <img src="../{@photo}" alt="{@nom}" 
                                         onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'150\'%3E%3Crect fill=\'%23ddd\' width=\'200\' height=\'150\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\'%3EImage non disponible%3C/text%3E%3C/svg%3E'"/>
                                </xsl:otherwise>
                            </xsl:choose>
                            <p><strong><xsl:value-of select="@nom"/></strong></p>
                        </div>
                    </xsl:for-each>
                </div>
            </div>
        </xsl:if>
        
        <!-- Section Hôtels -->
        <xsl:if test="hotels">
            <div class="section">
                <h2>Hôtels</h2>
                <ul class="liste">
                    <!-- Parcourir tous les hôtels -->
                    <xsl:for-each select="hotels/hotel">
                        <li><xsl:value-of select="."/></li>
                    </xsl:for-each>
                </ul>
            </div>
        </xsl:if>
        
        <!-- Section Restaurants -->
        <xsl:if test="restaurants">
            <div class="section">
                <h2>Restaurants</h2>
                <ul class="liste">
                    <!-- Parcourir tous les restaurants -->
                    <xsl:for-each select="restaurants/restaurant">
                        <li><xsl:value-of select="."/></li>
                    </xsl:for-each>
                </ul>
            </div>
        </xsl:if>
        
        <!-- Section Gares -->
        <xsl:if test="gares">
            <div class="section">
                <h2>Gares</h2>
                <ul class="liste">
                    <!-- Parcourir toutes les gares -->
                    <xsl:for-each select="gares/gare">
                        <li><xsl:value-of select="."/></li>
                    </xsl:for-each>
                </ul>
            </div>
        </xsl:if>
        
        <!-- Section Aéroports -->
        <xsl:if test="aeroports">
            <div class="section">
                <h2>Aéroports</h2>
                <ul class="liste">
                    <!-- Parcourir tous les aéroports -->
                    <xsl:for-each select="aeroports/aeroport">
                        <li><xsl:value-of select="."/></li>
                    </xsl:for-each>
                </ul>
            </div>
        </xsl:if>
    </xsl:template>
</xsl:stylesheet>
