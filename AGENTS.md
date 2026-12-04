# Programmierverfassung für den Werner Simulator

## Feste grafische Ausrichtung

- Figuren, Requisiten und Minispiele im handgemalten Pixelstil eines Point-and-Click-Adventures der Neunziger gestalten. Warme, gedämpfte Kneipenfarben, klare Umrisse und große, lesbare Pixelgruppen verwenden.
- Materialien wie Leder, Holz, Emaille und Glas durch gezielte Lichtkanten und wenige charakteristische Details kenntlich machen. Vorlagen bei Form, Proportionen und Ausstattung als Referenz nutzen. Beschriftungen und Gebrauchsspuren nur übernehmen, wenn sie zum konkreten Objekt gehören.
- Armdrücken, Lampentrommeln und den Lederwürfelbecher als Maßstab für neue Minispiel-Nahaufnahmen verwenden. Hände, Klappen, Hebel und andere bewegliche Teile sauber an der Grafik ausrichten. Zahlen, Marken und bedienbare Elemente in der Nahaufnahme klar lesbar halten.

- Für Nahansichten an bekannten Orten den Original-Spielhintergrund als Bild oder Ausschnitt verwenden. Neue Gegenstände in diese Ansicht einsetzen. Kamerarichtung, Standort, Architektur und Licht an der Spielszene prüfen.

- Suchgegenstände ohne eingezeichnete Kreise, Rahmen oder Pfeile zeigen. Benannte Aktionen unter der Szene und unauffällige klickbare Bildbereiche anbieten.

- Die Handlung spielt 1995. Bei heutigen Referenzfotos die Gebäude und den Straßenverlauf bewahren. Fahrzeuge, Leuchten, Tore und Dächer separat auf Zeitmerkmale prüfen. Für die Rathausstraße gelten ältere kantige Fahrzeuge, konventionelle Straßenleuchten, Holztore und Dächer ohne Solaranlagen.

## Figuren und Bewegungen

- Vor dem Einbau einer Figur ihre Ansichten im Spiel durchgestalten. Sitzposen von vorn, von hinten und von beiden Seiten prüfen. Kopf, Haare, Kleidung und Proportionen müssen dieselbe Figur erkennbar machen.
- Hüfte, Schulter, Hand und Mund für jede Pose festlegen. Oberkörper und Beine am selben Hüftpunkt verbinden. Beim Greifen und Beugen dürfen weder Lücken noch versetzte Körperteile entstehen.
- Jeden vorgesehenen Kleidungszustand und das An- und Ausziehen in allen Sitzrichtungen prüfen. Kleidung, Körper und Stuhl müssen auch mitten im Übergang zusammenpassen.
- Gläser, Essen, Besteck und Zigaretten an der tatsächlichen Hand führen. Beim Trinken den Glasrand zum Mund drehen. In der Rückenansicht Körper und Stuhl entsprechend ihrer Tiefe zeichnen.
- Auch die Nebenfiguren und Kerbgäste prüfen. Figuren mit und ohne Aktion auf den echten Stühlen testen. Zum Abnehmen die Ansicht heranzoomen und außerdem in der Raumübersicht prüfen.
- Vor der Veröffentlichung kontrollieren, wie Figuren an Tischen vorbeilaufen und wo sie stehen bleiben. Geschirr und Aschenbecher gehören auf die Tischfläche und müssen sich von davor laufenden Figuren verdecken lassen.

## Verbindliche Figurennamen

- Namen in Dialogen, Sprecherzeilen, Bildunterschriften, Inventar, Abspann und Bildaufträgen aus der bestehenden Besetzung übernehmen. Für das Kneipenfenster gilt „Elleg, Hogan, Werner“. Der Wirt heißt Werner, seine Frau Lissy. Weitere feste Schreibweisen sind Idde, Pedi, Michael, Haschert, Grünewald und Stanges Klaus.
- Absichtliche Rufnamen und Zitate erhalten. Toady wird von seinem Vater Tobias gerufen, Manu heißt Manuel, Mundi heißt Raymundo. „Paddrigg“ gehört zu Ronnys festgelegter wörtlicher Rede. Mario gehört zur Schubkarrengeschichte, Marco zum Mallorca-Foto.
- Neue Bildtexte möglichst im Spiel setzen. Eingemalte Namen in der fertigen Großansicht Buchstabe für Buchstabe prüfen, einschließlich Umlauten. Bei unklarer Zuordnung oder einem neuen Namen aus einem Diktat vor der Übernahme nachfragen.

## Dialoge im Dorf

- Die Freunde und Stammgäste kennen einander, ihre Namen und ihre Heimwege. Nur der neue Gast stellt sich bei Werner vor. Fragen nach einem Fund spricht die Spielerfigur.
- Nach Lissys Pointe lacht zuerst Werner, dann setzt die Runde ein. Das Gelächter ist hörbar und im Bild zu sehen. Die Pointe ist die letzte gesprochene Zeile.

## Veröffentlichungen

- Jedes Abnahmevideo als MP4-Datei mit direkt anklickbarem Dateilink bereitstellen und vor der Übergabe die Abspielbarkeit prüfen.

- Bei jeder Web-Veröffentlichung dieselbe Buildnummer in `version.json` und im Meta-Tag `werner-build` in `index.html` setzen. Die Versionsprüfung vergleicht den geladenen HTML-Stand mit dem veröffentlichten Build.
- Den festen Spiellink `./?v=133` beibehalten. Versionsparameter an geänderten Skripten bei der Veröffentlichung erhöhen.
- Neue Bilder und Töne in `offline-assets.json` eintragen. Der HTML-Download bündelt bei jedem Abruf den veröffentlichten Spielstand und die dort eingetragenen Dateien.
