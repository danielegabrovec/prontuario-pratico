<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/rubrica">
    <html>
      <head><title>Rubrica</title></head>
      <body>
        <h1>Rubrica (<xsl:value-of select="count(contatti/contatto)"/> contatti)</h1>
        <table>
          <tr><th>Nome</th><th>Telefono</th><th>Città</th></tr>
          <xsl:for-each select="contatti/contatto">
            <xsl:sort select="cognome"/>
            <tr>
              <td><xsl:value-of select="concat(nome, ' ', cognome)"/></td>
              <td><xsl:value-of select="telefono"/></td>
              <td><xsl:value-of select="citta"/></td>
            </tr>
          </xsl:for-each>
        </table>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
