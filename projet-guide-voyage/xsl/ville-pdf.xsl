<?xml version="1.0" encoding="UTF-8"?>
<!-- 
    Feuille de style XSLT pour transformer les fichiers NomVille.xml en format PDF
    Cette feuille de style est optimisée pour l'impression/PDF
-->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
    <!-- Configuration de la sortie : HTML optimisé pour l'impression -->
    <xsl:output method="html" encoding="UTF-8" indent="yes"/>
    
    <!-- Template racine : point d'entrée de la transformation -->
    <xsl:template match="/">
        <html lang="fr">
            <head>
                <meta charset="UTF-8"/>
                <title>Guide de Voyage - <xsl:value-of select="ville/@nom"/></title>
                <style>
                    /* Styles optimisés pour l'impression PDF */
                    @media print {
                        body { 
                            font-family: Arial, sans-serif; 
                            margin: 0; 
                            padding: 20px; 
                            color: #000;
                            background: #fff;
                        }
                        .page-break { page-break-after: always; }
                        .no-break { page-break-inside: avoid; }
                    }
                    body { 
                        font-family: Arial, sans-serif; 
                        margin: 0; 
                        padding: 20px; 
                        color: #000;
                        background: #fff;
                    }
                    .header { 
                        text-align: center; 
                        margin-bottom: 30px; 
                        border-bottom: 3px solid #2563eb;
                        padding-bottom: 20px;
                    }
                    .header h1 { 
                        color: #2563eb; 
                        font-size: 2.5rem; 
                        margin: 0 0 10px 0;
                    }
                    .descriptif { 
                        color: #555; 
                        font-size: 1.1rem; 
                        line-height: 1.6;
                        margin-top: 15px;
                    }
                    .section { 
                        margin: 30px 0; 
                        page-break-inside: avoid;
                    }
                    .section h2 { 
                        color: #2563eb; 
                        font-size: 1.5rem; 
                        border-bottom: 2px solid #e5e7eb;
                        padding-bottom: 10px;
                        margin-bottom: 20px;
                    }
                    .sites-grid { 
                        display: grid; 
                        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
                        gap: 20px; 
                        margin-top: 20px;
                    }
                    .site-item { 
                        text-align: center; 
                        page-break-inside: avoid;
                    }
                    .site-item img { 
                        max-width: 100%; 
                        height: auto; 
                        border-radius: 5px;
                        border: 1px solid #ddd;
                    }
                    .liste { 
                        list-style-type: none; 
                        padding: 0; 
                        margin: 0;
                    }
                    .liste li { 
                        background: #f8fafc; 
                        margin: 8px 0; 
                        padding: 12px; 
                        border-radius: 5px;
                        border-left: 4px solid #2563eb;
                    }
                    .footer {
                        margin-top: 40px;
                        padding-top: 20px;
                        border-top: 2px solid #e5e7eb;
                        text-align: center;
                        color: #666;
                        font-size: 0.9rem;
                    }
                </style>
            </head>
            <body>
                <xsl:apply-templates select="ville"/>
                <div class="footer">
                    <p>Document généré le <xsl:value-of select="format-dateTime(current-dateTime(), '[D01]/[M01]/[Y0001] à [H01]:[m01]')"/></p>
                </div>
            </body>
        </html>
    </xsl:template>
    
    <!-- Template principal pour l'élément ville -->
    <xsl:template match="ville">
        <!-- En-tête de la ville avec nom et descriptif -->
        <div class="header no-break">
            <h1><xsl:value-of select="@nom"/></h1>
            <p class="descriptif"><xsl:value-of select="descriptif"/></p>
        </div>
        
        <!-- Section Sites Touristiques -->
        <xsl:if test="sites">
            <div class="section no-break">
                <h2>Sites Touristiques</h2>
                <div class="sites-grid">
                    <!-- Parcourir tous les sites -->
                    <xsl:for-each select="sites/site">
                        <div class="site-item">
                            <!-- Support des images base64 et des chemins relatifs -->
                            <xsl:choose>
                                <!-- Si l'image est en base64 (commence par "data:"), utiliser directement -->
                                <xsl:when test="starts-with(@photo, 'data:')">
                                    <img src="{@photo}" alt="{@nom}" 
                                         onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"/>
                                </xsl:when>
                                <!-- Sinon, ajouter le chemin relatif -->
                                <xsl:otherwise>
                                    <img src="../{@photo}" alt="{@nom}" 
                                         onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"/>
                                </xsl:otherwise>
                            </xsl:choose>
                            <div style="display:none; padding: 20px; background: #f0f0f0; border-radius: 5px;">
                                Image non disponible: <xsl:value-of select="@nom"/>
                            </div>
                            <p><strong><xsl:value-of select="@nom"/></strong></p>
                        </div>
                    </xsl:for-each>
                </div>
            </div>
        </xsl:if>
        
        <!-- Section Hôtels -->
        <xsl:if test="hotels">
            <div class="section no-break">
                <h2>Hôtels</h2>
                <ul class="liste">
                    <xsl:for-each select="hotels/hotel">
                        <li><xsl:value-of select="."/></li>
                    </xsl:for-each>
                </ul>
            </div>
        </xsl:if>
        
        <!-- Section Restaurants -->
        <xsl:if test="restaurants">
            <div class="section no-break">
                <h2>Restaurants</h2>
                <ul class="liste">
                    <xsl:for-each select="restaurants/restaurant">
                        <li><xsl:value-of select="."/></li>
                    </xsl:for-each>
                </ul>
            </div>
        </xsl:if>
        
        <!-- Section Gares -->
        <xsl:if test="gares">
            <div class="section no-break">
                <h2>Gares</h2>
                <ul class="liste">
                    <xsl:for-each select="gares/gare">
                        <li><xsl:value-of select="."/></li>
                    </xsl:for-each>
                </ul>
            </div>
        </xsl:if>
        
        <!-- Section Aéroports -->
        <xsl:if test="aeroports">
            <div class="section no-break">
                <h2>Aéroports</h2>
                <ul class="liste">
                    <xsl:for-each select="aeroports/aeroport">
                        <li><xsl:value-of select="."/></li>
                    </xsl:for-each>
                </ul>
            </div>
        </xsl:if>
    </xsl:template>
</xsl:stylesheet>

