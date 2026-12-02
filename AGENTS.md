# Programmierverfassung für den Werner Simulator

## Figuren und Bewegungen

- Vor dem Einbau einer Figur ihre Ansichten im Spiel durchgestalten. Sitzposen von vorn, von hinten und von beiden Seiten prüfen. Kopf, Haare, Kleidung und Proportionen müssen dieselbe Figur erkennbar machen.
- Hüfte, Schulter, Hand und Mund für jede Pose festlegen. Oberkörper und Beine am selben Hüftpunkt verbinden. Beim Greifen und Beugen dürfen weder Lücken noch versetzte Körperteile entstehen.
- Jeden vorgesehenen Kleidungszustand und das An- und Ausziehen in allen Sitzrichtungen prüfen. Kleidung, Körper und Stuhl müssen auch mitten im Übergang zusammenpassen.
- Gläser, Essen, Besteck und Zigaretten an der tatsächlichen Hand führen. Beim Trinken den Glasrand zum Mund drehen. In der Rückenansicht Körper und Stuhl entsprechend ihrer Tiefe zeichnen.
- Auch die Nebenfiguren und Kerbgäste prüfen. Figuren mit und ohne Aktion auf den echten Stühlen testen. Zum Abnehmen die Ansicht heranzoomen und außerdem in der Raumübersicht prüfen.
- Vor der Veröffentlichung kontrollieren, wie Figuren an Tischen vorbeilaufen und wo sie stehen bleiben. Geschirr und Aschenbecher gehören auf die Tischfläche und müssen sich von davor laufenden Figuren verdecken lassen.

## Veröffentlichungen

- Bei jeder Web-Veröffentlichung dieselbe Buildnummer in `version.json` und im Meta-Tag `werner-build` in `index.html` setzen. Die Versionsprüfung vergleicht den geladenen HTML-Stand mit dem veröffentlichten Build.
- Den festen Spiellink `./?v=133` beibehalten. Versionsparameter an geänderten Skripten bei der Veröffentlichung erhöhen.
- Neue Bilder und Töne in `offline-assets.json` eintragen. Der HTML-Download bündelt bei jedem Abruf den veröffentlichten Spielstand und die dort eingetragenen Dateien.
