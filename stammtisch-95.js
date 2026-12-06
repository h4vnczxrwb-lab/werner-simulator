'use strict';

const periodStories = [
 ['Die nächste LAN-Party', [
  'Wollen wir mal wieder ’ne LAN-Party machen? Ich wär für Command & Conquer.',
  'Ich wär für Warcraft II. Aber bei wem machen wir’s?',
  'Bei dir? Dann musst du wenigstens deinen Rechner net schleppen.',
  'Sehr witzig. Letztes Mal hab ich den Röhrenmonitor allein die Kellertreppe runtergewuchtet.',
  'Rechner, Monitor, die ganzen Kabel … Für einen Abend mach ich das net noch mal.',
  'Dann machen wir mindestens drei Tage. Sonst lohnt sich die Schlepperei gar net.',
 ]],
 ['James Bond · GoldenEye', [
  'Habt ihr den neuen James Bond gesehen? GoldenEye. Da fährt der Bond einen BMW Z3 Roadster.',
  'So einen wollte de Sascha sich doch irgendwann mal kaufen.',
  'Und? Spart er noch drauf?',
  'Der hat gemeint, er hätt das ganze Geld anders angelegt. Jetzt redet er dauernd von seiner großen Tour.',
  'Was auch immer er damit meint.',
 ], 'Sascha'],
 ['Boybands', [
  'Warum stehen die Mädels eigentlich so auf Caught in the Act und *NSYNC?',
  'Die sollen lieber einen von uns nehmen.',
  'Eben. Wir können zwar nicht singen, aber dafür vertragen wir ganz schön viel Bier.',
  'Dann bestell schon mal die Zugabe.',
 ]],
 ['Spice Girls', [
  'Also bei den Spice Girls mag ich die Geri am liebsten.',
  'Ich mag die Victoria.',
  'Nee, ich mag die kaffeebraune Schönheit.',
  'Und de Idde steht auf Sporty Spice.',
 ], 'Idde'],
 ['Heiße Hexe', [
  'Eigentlich müsst der Werner Heiße-Hexe-Pizza haben. So wie im Schwimmbad. Die schmeckt richtig gut.',
  'Wir könnten ihn mal fragen. Aber dann will ich die auch aus der Pappschachtel essen.',
  'Und wenn du aufs Klo rennst, pfeif ich dich zurück. Wie der Bademeister.',
 ]],
 ['Star Trek', [
  'Habt ihr Star Trek geguckt? Da läuft einer mit so einem kleinen Bildschirm rum. Einfach so in der Hand.',
  'Ach, des is doch Humbug. Stell dir vor, du müsstest den ganzen Fernseher mit dir rumtrage. Der is viel zu schwer!',
  'Der Bildschirm bei Star Trek war aber bloß so groß wie ein Schulheft.',
  'Ja, im Fernsehen. Sowas is doch technisch gar net möglich.',
 ]],
 ['Windows 95', [
  'Wie läuft bei euch Win95? Ich hab noch 3.11 drauf.',
  'Ganz gut. Aber wenn ich »Start« drücke, ist da auch »Beenden«.',
  'Aha. Bei mir kommt DOS. Da weiß ich wenigstens, wer mich anschreit.',
 ]],
 ['PlayStation', [
  'Ich hab die PlayStation. Gestern hab ich Ridge Racer ausgeliehen. Morgen ’ne Runde?',
  'Klar. Und bring WipEout mit. Einer bei uns glaubt immer noch, das ist eine CD von VIVA.',
  'Dann kriegt er den Kopfhörer und wir den Fernseher.',
 ]],
 ['Buffalos', [
  'Guck mal, neue Buffalo. Hundertneunundsiebzig Mark.',
  'Und? Läuft man gut da oben?',
  'Geht. Auf der Treppe zum Klo halt ich mich jedenfalls fest.',
 ]],
 ['VIVA oder MTV', [
  'Bei VIVA hab ich gestern endlich das Video zu Scatman gesehen.',
  'Ich hab bei MTV drauf gewartet. Jedes Mal, wenn was Gutes kommt, schaltet mein Vater auf die Nachrichten.',
  'Bei uns ist’s umgekehrt. Meine Mutter guckt die Clips mit und beschwert sich über die Frisuren.',
 ]],
 ['Der Eastpak', [
  'Ich hab jetzt den schwarzen Eastpak. Mit Edding meinen Namen drauf, ganz klein.',
  'Wie klein?',
  'Über die ganze Klappe. Damit der Lehrer mich auch von hinten erkennt, wenn ich rausflieg.',
 ]],
 ['Saure Kaugummis', [
  'Willst du so einen sauren Kaugummi? Center Shock. Erst denkst du, da ist gar nix.',
  'Und dann?',
  'Dann beißt du rein und guckst kurz so wie Werner, wenn du auf den Deckel schreibst.',
 ]],
 ['Diddl-Blätter', [
  'Bei uns in der Klasse werden Diddl-Blätter getauscht. Für eins mit Erdbeeren will sie drei normale.',
  'Tausch doch drei von deinem Matheblock.',
  'Hab ich. Jetzt soll ich die Matheaufgaben auch noch machen.',
 ]],
 ['Akte X', [
  'Hast du Akte X gesehen? Ich hab danach unten im Keller erst das Licht angemacht.',
  'Und was war da?',
  'Mein Vater an der Gefriertruhe. Im Unterhemd. Das war eigentlich noch schlimmer.',
 ]],
 ['BRAVO', [
  'In der BRAVO ist ein Poster, das brauch ich noch. Hast du die schon zerschnitten?',
  'Ich hab nur Dr. Sommer raus. Das hängt jetzt innen an der Klotür.',
  'Dann liest es bei euch immerhin jeder.',
 ]],
 ['Super Nintendo', [
  'Morgen bei mir? Super Nintendo. Erst Mario Kart, dann Donkey Kong Country.',
  'Ja, wenn du diesmal nicht wieder die ganze Zeit Yoshi nimmst.',
  'Dann komm früher. Wer zuerst drückt, sitzt am längeren Kabel.',
 ]],
 ['Die Mailbox', [
  'Mein Modem hat gestern zum ersten Mal eine Mailbox erwischt. Hat gequietscht wie die Haustür.',
  'Und was stand drin?',
  'Nix. Meine Mutter hat im Flur abgehoben. Hat sich bei der Mailbox entschuldigt und aufgelegt.',
 ]],
 ['Die Fernsehzeitung', [
  'Wann läuft morgen der Film? Ich hab die Fernsehzeitung in der Schule liegen lassen.',
  'Um acht. Letzte Woche hab ich zur selben Zeit eingeschaltet.',
  'Und wie war der Film?',
  'Das war der Wetterbericht. Ich war einen Sender zu weit links.',
 ]],
 ['Der Discman', [
  'Mein Discman springt bei jedem Schlagloch.',
  'Leg ihn auf deinen Schoß.',
  'Hab ich. Jetzt kann ich dir genau sagen, bei welchem Schlagloch der Refrain anfängt.',
 ]],
 ['Die erste CD-ROM', [
  'Auf der Heft-CD sind fünf Demos. Mein Rechner braucht ’ne Viertelstunde zum Laden.',
  'Dann machen wir’s wie hier. Einer wartet am Rechner, die anderen kommen später.',
  'Aber diesmal bringst du Chips mit. Letztes Mal waren’s Disketten.',
 ]],
];

const shortTableStories = [
 ['Mit zwei Rechnern und einem Kabel können wir Doom gegeneinander spielen. Morgen bei mir?',
  'Dein Vadder schmeißt uns wieder raus, wenn wir nachts noch die Türen im Spiel aufmachen.',
  'Dann dreh ich die Boxen runter. Schreien kann ich trotzdem.'],
 ['Mein Spielstand ist auf der blauen Diskette.',
  'Auf der steht „Referat Erdkunde“. Die hab ich dem Lehrer gegeben.',
  'Wenn er lädt, weiß er wenigstens, wo ich den gelben Schlüssel versteckt hab.'],
 ['Ich bau mal einen Laden mit lauter Rechnern. Jeder bringt seinen mit und dann spielen wir die ganze Nacht.',
  'Was kostet der Eintritt?',
  'Eine Steckdosenleiste. Das Finanzielle klären wir, wenn der Laden läuft.'],
 ['Was soll bei Mathe dieses „Zeig deinen Lösungsweg“? Das Ergebnis stimmt doch.',
  'Weil du den Lösungsweg von mir abgeschrieben hast und mein Ergebnis falsch war.',
  'Na, dann sind wir wenigstens beide auf demselben Stand.'],
 ['In der Pause hat sie gefragt, ob ich Freitag auch zur Kerb komme.',
  'Und du?',
  'Ich hab „kann sein“ gesagt. Jetzt sitz ich hier und überleg seit drei Stunden, was „kann sein“ soll.'],
 ['Wenn ihre Mutter ans Telefon geht, sag ich einfach, wir hätten Hausaufgaben auf.',
  'Und wenn sie dir die Hausaufgaben erklärt?',
  'Dann hab ich wenigstens irgendwas für Montag.'],
 ['Bei Jurassic Park hab ich seit dem Kino jedes Mal das Glas im Auto angeguckt.',
  'Wenn’s wackelt, ist das hier ein Schlagloch.',
  'Bei uns weiß man’s erst, wenn man um die Kurve ist.'],
 ['Freitag Videothek. Ich hol Speed, wenn der noch da ist.',
  'Beim letzten Mal hast du den Film zwei Tage zu spät zurückgebracht.',
  'Wir mussten los. Der Bus im Film hatte ja auch keine Zeit.'],
 ['Mein Vater sagt, mit so einem Mofa komm ich nirgendwo hin.',
  'Bis zur Tanke hat’s heute gereicht.',
  'Eben. Morgen fahr ich über die Tanke hinaus. Irgendwann bin ich am Meer.'],
 ['Ich hab der Berufsberatung gesagt, ich will was mit Computern machen.',
  'Und was haben die gesagt?',
  'Ich soll zuerst mal mein Heft abgeben. Da haben sie mich natürlich kalt erwischt.'],
 ['Für die Klassenfahrt will die Frau Lehrerin, dass wir zwölf Leute auf drei Zimmer verteilen.',
  'Mach einfach vier, vier und vier.',
  'Ich hab vier Leute, mit denen ich will. Und zweiundzwanzig, mit denen ich auf keinen Fall will.'],
 ['Ich hab beim Radio genau im richtigen Moment auf Aufnahme gedrückt.',
  'Beim Lied oder als der Moderator wieder reingequatscht hat?',
  'Jetzt hab ich zwei Sekunden Lied und den Wetterbericht für ganz Unterfranken.'],
 ['Kannst du mir die CD nochmal leihen? Bei mir war nur die leere Hülle drin.',
  'Ach, da hab ich meine Matheformeln reingesteckt. Wo ist denn dann die CD?',
  'Guck mal in dein Matheheft. Da könntest du direkt noch die Hausaufgaben finden.'],
 ['Ich krieg den einen Sprung bei Super Mario einfach nicht hin.',
  'Drück später ab. Du springst immer schon, wenn du die Kante siehst.',
  'Ich spring auch im Leben immer zu früh. Aber mehr als drei Versuche hätte ich gern.'],
 ['Morgen geh ich zu ihr rüber und frag, ob sie Lust auf Kino hat.',
  'Frag sie doch gleich, wenn sie wieder reinkommt.',
  'Ich sag doch morgen. Heute muss ich das erst mal mit euch besprechen.'],
 ['Die aus der Parallelklasse wollten am Samstag selber einen Film drehen.',
  'Was für einen?',
  'Einen Krimi. Die haben schon eine Kamera und einen Vater mit einem langen Mantel.'],
 ['Unser Sportlehrer vermisst die Stoppuhr.',
  'Wo ist sie?',
  'In seiner Hand. Schon seit fünf Minuten. Ich sag nix, die zählen als Aufwärmen.'],
 ['Ich mach später mal ’ne Band auf. Wir spielen so laut, dass die im Nachbardorf tanzen.',
  'Kannst du überhaupt Gitarre?',
  'Im Nachbardorf hört keiner, dass ich nur drei Akkorde kann.'],
 ['Wenn ich sechzehn Mark zusammenkrieg, kauf ich das Spiel gebraucht.',
  'Letzte Woche wolltest du noch einen neuen Radschlauch.',
  'Kann ich den alten flicken? Mit dem Spiel geht das nämlich schlecht.'],
 ['Bei Monkey Island hab ich mit allem auf die Tür geklickt, sogar mit dem Gummihuhn.',
  'Hast du mal versucht, sie einfach aufzumachen?',
  'Du hättest mich die letzten zwei Stunden mal sehen sollen.'],
 ['Die neuen CDs sollen überhaupt nicht verkratzen, sagt einer aus meiner Klasse.',
  'Gib sie ihm mal mit der Unterseite nach oben.',
  'Hab ich. Jetzt sagt er, ich soll nie wieder was anfassen, das rund ist.'],
 ['Morgen stehen wir um sechs auf und fahren einfach los. Egal wohin.',
  'Um sechs? Du weißt schon, wie spät es ist?',
  'Das ist ein Problem für morgen früh. Ich hab jetzt erst mal die Idee.'],
 ['Wir könnten auf der alten Wiese einen Fußballplatz bauen. Zwei Tore, eine Flutlichtanlage.',
  'Das ist die Wiese von dem Bauern, der uns beim letzten Mal runtergejagt hat.',
  'Dann machen wir zuerst die Flutlichtanlage. Dann sieht er, dass wir’s ernst meinen.'],
 ['Ich hab ihr einen Zettel geschrieben. „Kino?“ mit zwei Kästchen.',
  'Was stand beim zweiten Kästchen?',
  'Auch „Kino?“. Ich wollte ihr die Entscheidung so leicht wie möglich machen.'],
 ['Wenn meine Mutter fragt, ich bin seit neun bei dir und wir lernen Englisch.',
  'Was heißt denn „ich bin seit neun bei dir“ auf Englisch?',
  'Genau deshalb sitz ich ja angeblich bei dir.'],
 ['Wir sollten einen Laden aufmachen, der nur nachts offen hat.',
  'Was verkauft der?',
  'Alles, was man tagsüber vergessen hat. Batterien, CDs, Schulhefte, so Zeug. Ich wär mein bester Kunde.'],
 ['Einmal will ich mit jemandem zusammen sein, der mir auch sagt, wenn ich Blödsinn rede.',
  'Da bist du bei uns seit Jahren genau richtig.',
  'Ich meinte jemanden, der danach noch mit mir tanzen geht.'],
 ['Angeblich kriegen wir mehr Sender rein, wenn wir die Antenne drehen.',
  'Hat’s geklappt?',
  'Jetzt sieht der Nachbar scharf, und wir haben nur noch Schnee.'],
];

const familyStories=[
 {respondent:'Toady',lines:[
  'Sag mal, was macht eigentlich dein Bruder?',
  'Der Sascha? Dem geht’s gut.',
  'Wollt der heut Abend nicht auch kommen?',
  'Vielleicht später. Er hat gemeint, er guckt mal.',
 ]},
 {respondent:'Idde',lines:[
  'Idde, wo ist denn die Verena? Trinkt die keinen Alkohol, oder was?',
  'Die kommt heut net. Lass mich mit meiner Schwester in Ruh.',
 ]},
 {respondent:'Holger',lines:[
  'Holger, wie geht’s der Charlotte? Hab sie die Woche gar net gesehen.',
  'Der geht’s gut. Die ist heut daheim.',
 ]},
 {respondent:'Manu',otherBrother:'Patrick',lines:[
  'Du, Manu, hat der Patrick noch meine Bravo?',
  'Frag ihn selber. Wenn ich ihn frag, will er erst seine CD wieder.',
 ]},
 {respondent:'Patrick',otherBrother:'Manu',lines:[
  'Patrick, weiß der Manu, dass wir morgen kicken?',
  'Ja, hab ich ihm daheim gesagt.',
  'Und bringt er den Ball mit?',
  'Wenn du ihm sagst, wo du ihn letztes Mal hingeschossen hast.',
 ]},
].map(story=>({...story,voices:2,when:'all'}));

const parentTalks=[
 {respondent:'Tim',lines:[
  'Tim, was sagen deine Eltern eigentlich, wenn du so besoffen heimkommst?',
  'Des interessiert bei uns keinen. Meinen Eltern ist das egal.',
 ]},
 {respondent:'Patrick',questioner:'Manu',lines:[
  'Meinst du, unser Vadder merkt’s, wenn wir so heimkommen?',
  'Wart mal, war der heut Abend net selber hier?',
  'Ja, der hat doch Karten gespielt.',
  'Der is schon heim. Vielleicht pennt er schon, wenn wir kommen.',
 ]},
 {respondent:'Holger',lines:[
  'Sag mal, was gibt’s bei dir daheim, wenn du so besoffen reinkommst?',
  'Sag bloß nix meinen Eltern! Die denken, ich trink keinen Alkohol.',
 ]},
 {lines:[
  'Kriegt der Markus daheim eigentlich Ärger, wenn er so voll heimkommt?',
  'Der wohnt doch separat oben unterm Dach. Das kriegt bei dem keiner mit.',
 ]},
];
const asbachJoke={
 voices:2,laughAfter:true,wholeTable:true,lines:[
  'Ich geb ’ne Runde aus. Hier, trinkst du en Schwazze mit?',
  'Wie die Elke in de Gralle sagt: „Ja, aber nur ohne Cola. Ich bin im Dienst.“',
 ],
};
const pubJokes=[
 {voices:2,laughAfter:true,wholeTable:true,lines:[
  'Hat noch wer Lust auf ’n Bier? Ich bestell gleich noch eins.',
  'Moment mal, das ist eine Alkohol- und nikotinfreie Veranstaltung hier!',
 ]},
 {voices:2,respondent:'Holger',shirtProtest:true,lines:[
  'Holger, wenn ich an dich und den Kai denk … Ich kann mir euch gar nicht angezogen vorstellen, so oft wie ihr nackt seid.',
  'Was?! Das stimmt doch überhaupt net!',
 ]},
];
const tableStories = [
 ...periodStories.map(([topic,lines,mentionedGuest])=>({voices:2,lines,topic,mentionedGuest,period:true,when:'all'})),
 ...shortTableStories.map(lines=>({voices:2,lines,when:'all'})),
 ...[
 [2, 'Das schiefe Dartbrett', 'all', [
  'Ich hab beim Dart jetzt dreimal genau denselben Punkt getroffen.',
  'Das klingt gar nicht so schlecht. Wo denn?',
  'In die Wand. Links neben der Scheibe.',
  'Da hängt morgen ein Bierdeckel. Dann kannst du behaupten, das war Absicht.',
  'Schreib meinen Namen drauf. Wenn schon Wand, dann meine Wand.',
 ]],
 [3, 'Die fehlende Mark', 'all', [
  'Mir fehlt genau eine Mark für die nächste Runde Dart.',
  'Ich hab noch zwei Fünfziger. Einen kriegst du.',
  'Und den anderen?',
  'Den brauch ich morgen für den Kaugummiautomaten.',
  'Ich leg die zweite Hälfte. Aber wenn du gewinnst, hast du zwei Sponsoren.',
  'Und wenn ich verlier, hoffentlich zwei, die den Heimweg kennen.',
 ]],
 [2, 'Der Zettel an der Videothek', 'all', [
  'An der Videothek hängt ein Zettel: Rückgabe bis sechs.',
  'Dann bring ihn um sechs hin.',
  'Morgens oder abends? Ich hab gestern zu lange auf den Film gewartet, um jetzt früh aufzustehen.',
  'Abends. Und wenn du ihn erst Montag bringst, kostet dich das mehr als der Film.',
  'Für das Geld könnt ich den selber drehen. Meinen Bruder kann ich um die Kamera fragen.',
 ]],
 [3, 'Die Abfahrt nach dem Kino', 'all', [
  'Wenn wir die Spätvorstellung nehmen, fährt danach kein Bus mehr heim.',
  'Einer wollte uns abholen. Er will bloß vorher wissen, wo das Kino ist.',
  'Hat der überhaupt einen Führerschein?',
  'Einen Stadtplan hat er.',
  'Super. Dann weiß er wenigstens, wie der Fußweg heißt.',
  'Wir nehmen die um acht. Ich will einmal einen Plan, bei dem alle wieder daheim ankommen.',
 ]],
 [2, 'Mailbox mit Einwahl', 'all', [
  'Bei uns daheim hat das Modem so gepfiffen, dass mein Vater aus dem Keller hochgekommen ist.',
  'Und bist du reingekommen?',
  'In die Mailbox schon. Dann wollte meine Mutter telefonieren.',
  'Was hast du gemacht?',
  'Aufgelegt. Ich war drei Minuten in der Zukunft. Hat für den Abend gereicht.',
 ]],
 [3, 'Der Rechner unterm Tisch', 'all', [
  'Ich schlepp meinen Rechner am Samstag zu dir rüber. Dann spielen wir endlich zu dritt.',
  'Sag deinem Vater, er soll den Monitor fahren. Den kriegen wir auf keinem Gepäckträger fest.',
  'Ich hab einen Bollerwagen.',
  'Über das Kopfsteinpflaster?',
  'Dann trag ich den Monitor. Aber zurück fährst du mich. Vor allem, wenn ich verloren hab.',
  'Zurück fährt dich keiner. Wir spielen so lange, bis du einmal gewinnst.',
 ]],
 [2, 'Die CD aus dem Radio', 'all', [
  'Der Laden in der Stadt hatte die Single nicht. Ich hab den Titel auf einen Zettel geschrieben.',
  'Hast du den Zettel dagelassen?',
  'Ja. Der Verkäufer hat gefragt, ob er mich anrufen soll.',
  'Und du hast deine Nummer gewusst?',
  'Meine schon. Aber meiner Mutter hab ich nichts gesagt. Wenn der anruft, denkt die, es ist die Schule.',
 ]],
 [3, 'Die geliehene CD', 'all', [
  'Ich leih ihr die CD mit dem Lied, das sie mag. Hab extra die Stelle aufgeschrieben.',
  'Du meinst die Titelnummer? Steht doch hinten drauf.',
  'Und wie krieg ich die CD zurück?',
  'Ich frag sie nächste Woche.',
  'Du traust dich doch jetzt schon nicht, ihr die CD zu geben.',
  'Die CD kann ich ihr geben. Fragen, ob sie mit mir tanzt, ist was anderes.',
 ]],
 [2, 'Die Nummer auf dem Bierdeckel', 'all', [
  'Sie hat ihre Telefonnummer auf einen Bierdeckel geschrieben.',
  'Und du hast ihn tatsächlich eingesteckt?',
  'Natürlich. Ich hab bloß eben gesehen, dass ich den von Toady erwischt hab.',
  'Was steht drauf?',
  'So viele Striche, dass ich mit der Verbindung vermutlich in Australien lande.',
 ]],
 [3, 'Das Festnetz', 'all', [
  'Ich hab bei ihr angerufen. Ihr kleiner Bruder ist drangegangen und hat gefragt, wer ich bin.',
  'Was hast du gesagt?',
  'Ein Freund aus der Schule.',
  'Dann hat er bestimmt ordentlich weitergegeben?',
  'Er hat ins Wohnzimmer gebrüllt: „Da ist wieder einer aus der Schule!“',
  'Wieder? Jetzt würd ich auf jeden Fall noch mal anrufen.',
 ]],
 [2, 'Der bequeme Heimweg', 'all', [
  'Wenn du spät heimkommst, geh hinten durch den Hof. Vorne hört man die Tür im ganzen Haus.',
  'Hinten ist das Tor abgeschlossen.',
  'Dann ruf vorher daheim an und sag, jemand soll’s offen lassen.',
  'Dann kann ich auch gleich vorne klingeln.',
  'Ja. Aber wenn du so vernünftig bist, können wir über gar nichts mehr reden.',
 ]],
 [3, 'Das neue Mofa', 'all', [
  'Ich hab mein erstes Mofa gefunden. Der Mann will zweihundert Mark.',
  'Springt’s an?',
  'Hat er nicht ausprobiert. Sein Bruder hat den Schlüssel.',
  'Sind wenigstens alle Teile dran?',
  'Was nicht dran ist, liegt in einer Kiste daneben.',
  'Dann biet ihm hundertfünfzig und frag, ob wir auf der Kiste heimfahren können.',
 ]],
 [2, 'Die Fußballwette', 'all', [
  'Wir haben für Sonntag zehn Mann. Einer sagt aber nur, er kommt vielleicht.',
  'Dann spiel ich im Tor. Da kann keiner sehen, wie wenig Ausdauer ich hab.',
  'Die schießen von der Mittellinie, sobald du auf dem Platz bist.',
  'Dann steh ich an der Mittellinie. Bis da jemand schießt, bin ich wieder hinten.',
  'Du hast echt für alles einen Plan. Außer für die sechs Minuten dazwischen.',
 ]],
 [3, 'Der neue Gitarrenamp', 'all', [
  'Mein Onkel gibt mir seinen alten Verstärker. Samstag proben wir in der Garage.',
  'Wie viele Steckdosen habt ihr da?',
  'Eine. Der Gefrierschrank hängt dran.',
  'Dann musst du beim Solo immer warten, bis das Eis durchgefroren ist.',
  'Ich frag meinen Vater nach einer Verlängerung.',
  'Frag auch gleich nach Publikum. Dann kann er wählen, was er uns lieber gibt.',
 ]],
 [2, 'Der erste Zahltag', 'all', [
  'Von meinem ersten richtigen Lohn kauf ich mir ein Auto.',
  'Du verdienst noch gar nichts. Und heute hast du mich um zwei Mark gebeten.',
  'Die zwei Mark investier ich in einen guten Abend.',
  'Wann zahlt sich das aus?',
  'Frag mich morgen. Heute sitz ich schon mal sehr gut.',
 ]],
 [3, 'Die Bewerbungsmappe', 'all', [
  'Im Anschreiben soll ich sagen, warum ich genau bei denen arbeiten will.',
  'Weil du mit dem Fahrrad hinfahren kannst.',
  'Weil sie jeden Sommer Wurst für die ganze Belegschaft grillen.',
  'Ich glaub, die wollen irgendwas mit zuverlässig hören.',
  'Dann schreib, dass du beim Grillen jedes Jahr pünktlich da sein wirst.',
  'Ihr seid die Letzten, die ich noch mal zu meiner Zukunft befrage.',
 ]],
 [2, 'Die Fotos vom Dorffest', 'all', [
  'Die Bilder sind endlich fertig. Auf dem ganzen Film sind drei gute Fotos.',
  'Was ist auf den anderen?',
  'Unser Daumen, der Mond und zweimal die Garderobe.',
  'Zeig mal die drei guten.',
  'Die hat meine Mutter behalten. Das sind die, auf denen wir gerade stehen.',
 ]],
 [3, 'Vor der Kerb', 'all', [
  'Vorm Festzelt treffen wir uns um acht. Da kann sich keiner verlaufen.',
  'Letztes Jahr standest du am anderen Eingang.',
  'Da war wenigstens Platz.',
  'Wir machen’s einfach. Wer zu spät ist, kommt zum Werner.',
  'Dann bleib ich hier. So pünktlich wie heute war ich noch nie.',
  'Und wenn wir alle hierbleiben, haben wir uns erfolgreich verabredet.',
 ]],
 [3, 'Die Anlage im Festzelt', 'kerb', [
  'Vorn im Zelt war die Anlage so laut, da hab ich vorhin nur noch die Bässe gehört.',
  'Hast du wenigstens getanzt?',
  'Bis mir einer die Jacke bringen musste. Ich dachte, der will mittanzen.',
  'Du hast mit deiner Jacke getanzt?',
  'Eine halbe Runde. Die hat als Einzige das Tempo gehalten.',
  'Na dann, häng sie nachher wieder ordentlich auf. Die hat morgen bestimmt Muskelkater.',
 ]],
 [2, 'Noch einmal Aqua', 'kerb', [
  'Ich hab dem am Mischpult gesagt, er soll das Lied mit Barbie bitte später noch mal spielen.',
  'Das läuft doch jetzt gerade.',
  'Ja. Deshalb weiß ich, dass er’s dabeihat.',
  'Dann kannst du dich nachher neben ihn stellen und gucken, wann es wieder dran ist.',
  'Nee, bis dahin sitz ich hier. Ich kenn auch so jeden Einsatz.',
 ]],
 [3, 'Ein Tisch am Kerbabend', 'kerb', [
  'Den freien Stuhl da drüben hab ich eben noch festgehalten.',
  'Und wo sitzt du jetzt?',
  'Auf meiner Jacke. Einer vom Festzelt hat den Stuhl mitgenommen.',
  'Wohin?',
  'An den Tresen. Er meinte, seiner wär schon vergeben.',
  'Das ist Kerb. Morgen kennen wir den. Übermorgen sagt er wieder, es ist sein Stuhl.',
 ]],
 [2, 'Noch fünf Minuten', 'late', [
  'Ich wollt heute bloß auf eine halbe Stunde herkommen.',
  'Hast du. Danach warst du kurz bei der Tür und hast noch mal von vorn angefangen.',
  'Ich hab doch bloß meine Jacke geholt.',
  'Die hast du über den Stuhl gehängt, damit dich keiner beim Gehen erwischt.',
  'Lass sie da. Die fünf Minuten bringen’s jetzt auch nicht mehr.',
 ]],
 [3, 'Der letzte Bus', 'late', [
  'Ich glaub, den letzten Bus haben wir verpasst.',
  'Der ist vorhin an der Scheibe vorbeigefahren, als du „gleich“ gesagt hast.',
  'Morgen trag ich ’ne Uhr.',
  'Die hast du doch schon an.',
  'Ja. Ich muss morgen eine tragen, auf die ich auch guck.',
  'Komm, wir laufen. Bis Lissy uns rausschmeißt, können wir wenigstens die Strecke abkürzen und schon mal zur Tür.',
 ]],
 [2, 'Wenn einer wegzieht', 'late', [
  'Wenn ich im Herbst wirklich in die Stadt zieh, kommt ihr dann mal vorbei?',
  'Klar. Wir müssen bloß erst rausfinden, wie der Zug fährt.',
  'Freitags komm ich heim. Das macht’s leichter.',
  'Dann reservieren wir deinen Platz am Stammtisch.',
  'Reservieren ist groß gesagt. Leg einfach meinen Bierdeckel hin.',
 ]],
 ].map(([voices,topic,when,lines])=>({topic,voices,when,lines})),
];

const wwfTableStories = [
 ['Royal Rumble 1995', [
  'Beim Royal Rumble war Shawn Michaels die Nummer eins. Der hat das Ding tatsächlich gewonnen.',
  'Ich war für den British Bulldog. Der kam als Zweiter rein, und am Schluss waren ausgerechnet die beiden noch übrig.',
  'Der Bulldog hat ihn schon übers Seil geworfen. Bloß ein Fuß war unten. Ich hab vorm Fernseher schon mitgejubelt.',
 ]],
 ['WrestleMania XI', [
  'Nach dem Rumble hätte ich schwören können, dass Shawn Michaels bei WrestleMania auch den Gürtel holt.',
  'Diesel hat ihn behalten. Ich war sowieso für den Undertaker. Der hat King Kong Bundy geschlagen.',
  'Bei der Musik vom Undertaker hat mein kleiner Bruder immer so getan, als müsste er ausgerechnet jetzt aufs Klo.',
 ]],
 ['SummerSlam 1995', [
  'Hast du das Leitermatch beim SummerSlam gesehen? Razor Ramon gegen Shawn Michaels.',
  'Klar. Ich hab Razor die Daumen gedrückt. Aber Shawn war oben zuerst am Gürtel.',
  'Mein Vater kam rein und hat gefragt, wieso wir beim Fernsehen alle aufgestanden sind.',
 ]],
 ['Survivor Series 1995', [
  'Bret Hart hat Diesel bei der Survivor Series den Titel abgenommen. Ich dachte, der ist fertig, als er durch den Kommentatorentisch gekracht ist.',
  'Dann wollte Diesel seine Powerbomb machen und Bret hat ihn einfach eingerollt. Eins, zwei, drei.',
  'Genau deswegen bin ich für den Hit Man. Der braucht keine zwei Meter, um dich aufs Kreuz zu legen.',
 ]],
 ['Hulk Hogan oder Ultimate Warrior?', [
  'Weißt du noch, WrestleMania sechs? Neunzig war das. Da hat der Ultimate Warrior Hulk Hogan gepinnt.',
  'Ich war Hogan-Fan. Als der Warrior mit der ganzen Farbe im Gesicht angerannt kam, war mein Bruder schon auf seiner Seite.',
  'Bei uns hat mein Bruder nach dem Kampf noch das Hogan-Poster verteidigt. Als ob ihm einer den Gürtel aus dem Kinderzimmer holt.',
 ]],
].map(([topic,lines])=>({topic,voices:2,lines}));

const tableTalk = {active:null,lastTable:null,next:0,index:0,pairIndex:0,nextJoke:0,heard:new Set()};
const tableTalkPanel = document.querySelector('#table-talk');
const tableTalkPlace = document.querySelector('#table-talk-place');
const tableTalkLines = document.querySelector('#table-talk-lines');
const tableTalkNext = document.querySelector('#table-talk-next');

function lineTime(line){
 return speechReadTime(line,0);
}
function nearby(a,b){
 return a.table===b.table&&Math.hypot(a.pos[0]-b.pos[0],a.pos[1]-b.pos[1])<=50;
}

function resetTableTalk(){
 Object.assign(tableTalk,{active:null,lastTable:null,next:0,index:0,pairIndex:0,nextJoke:0});
 tableTalk.heard.clear();
 tableTalkPanel.hidden=true;
}

function tableTalkPlayer(t){
 if(!state.seat||state.trail.length||state.freeTarget||playerAsleep())return null;
 const seat=playerSeatAt(state.seat,t);
 return seat?{name:playerName(),table:state.seat,pos:seat.pos}:null;
}
function tableTalkSpeakers(t){
 const speakers=guestRoutes.filter(guest=>canJoinTable(guest.name)&&!eggGuestPosition(guest.name,t)&&
   (guest.name!=='Toady'||!phoneActor('Toady')&&!toadyStory.active)).map(guest=>({
     name:guest.name,
     table:guestTable(guest.name,guest.start),
     ...guestSeat(guest.name,guest.seat,t),
 })).filter(guest=>!guest.walking);
 if(holgerAtTable(t)&&!eggGuestPosition('Holger',t)){
   speakers.push({name:'Holger',table:'regulars',pos:holgerSeat});
 }
 return speakers;
}

function tableTalkPairs(speakers){
 return speakers.flatMap((a,i)=>speakers.slice(i+1).filter(b=>nearby(a,b)).map(b=>[a,b]));
}

function nearTableTalk(at){
 const [x,y]=nodes[at];
 return state.seat===at||Math.hypot(state.x-x,state.y-y)<=88;
}

function tableTalkBlocked(){
 return state.room!=='ground'||sockScene!==null||dartFocus()||activities.cards?.at===state.seat||kneipenAnekdote?.returnAt===null;
}

function storyFits(story,count,pair){
 return story.voices<=count&&!pair.some(guest=>guest.name===story.mentionedGuest)&&
   (story.when==='all'||(story.when==='kerb'&&kerb.active)||
   (story.when==='late'&&(state.late||evening.minutes>=22*60)));
}
function pickTableStory(count,[questioner,respondent]){
 if(tableTalk.index%5===2){
   const family=familyStories.find(story=>story.respondent===respondent.name&&
     story.otherBrother!==questioner.name&&!tableTalk.heard.has(story));
   if(family){
     tableTalk.index++;
     tableTalk.heard.add(family);
     return family;
   }
 }
 // Start after a few regular conversations, on alternating evenings.
 if(ledger.day%2===1&&tableTalk.index>=4){
   const wwfStory=wwfTableStories[Math.floor(ledger.day/2)%wwfTableStories.length];
   if(!tableTalk.heard.has(wwfStory)){
     tableTalk.index++;
     tableTalk.heard.add(wwfStory);
     return wwfStory;
   }
 }
 const options=tableStories.filter(story=>storyFits(story,count,[questioner,respondent]));
 let unread=options.filter(story=>!tableTalk.heard.has(story));
 if(!unread.length){
   for(const story of options)tableTalk.heard.delete(story);
   unread=options;
 }
 const preferExtended=tableTalk.index%3!==2;
 const topical=unread.filter(story=>story.when!=='all');
 const extended=unread.filter(story=>story.topic);
 const period=unread.filter(story=>story.period);
 const candidates=tableTalk.index%2===0&&period.length?period:
   preferExtended&&topical.length?topical:preferExtended&&extended.length?extended:unread;
 const story=candidates[(tableTalk.index+ledger.day-1)%candidates.length];
 tableTalk.index++;
 tableTalk.heard.add(story);
 return story;
}
function occasionalTableTalk(t,pairs){
 if(tableTalk.index%5===4&&evening.minutes>=22*60&&ledger.parentTalkDay!==ledger.day){
   const choices=[];
   for(const story of parentTalks){
     const pair=pairs.find(([a,b])=>(!story.questioner||a.name===story.questioner)&&
       (!story.respondent||b.name===story.respondent));
     if(pair)choices.push({story:{...story,voices:2},pair,aboutParents:true});
   }
   if(choices.length)return choices[(ledger.day-1)%choices.length];
 }
 const holgerStory=pubJokes[1];
 if(!tableTalk.heard.has(holgerStory)&&t-evening.guestStart>=42&&!wearsBoxers('Holger',t)){
   const shirtless=playerName()==='Holger'?!state.shirtOn:holgerShirtOff(t);
   const pair=pairs.find(([,b])=>b.name===holgerStory.respondent);
   if(pair&&(shirtless||tableTalk.index%4===2))return {story:holgerStory,pair};
 }
 if(t<tableTalk.nextJoke||t-evening.guestStart<65)return null;
 if(tableTalk.index%4===3){
   const guests=pairs.filter(([a,b])=>a.name!==playerName()&&b.name!==playerName());
   const pair=guests.find(([a])=>a.name==='Holger')??guests[0];
   if(pair)return {story:asbachJoke,pair};
 }
 if(tableTalk.index%4===1){
   const story=pubJokes[0];
   if(pairs.length&&!tableTalk.heard.has(story))return {story,pair:pairs[0]};
 }
 return null;
}
function startTableTalk(t,at,speakers){
 const atTable=([a])=>at?a.table===at:nearTableTalk(a.table);
 const pairs=tableTalkPairs(speakers).filter(atTable);
 const player=tableTalkPlayer(t);
 const playerPairs=player?speakers.filter(guest=>nearby(guest,player)).map(guest=>[guest,player]).filter(atTable):[];
 const directed=[...pairs,...playerPairs].flatMap(([a,b])=>[[a,b],[b,a]]);
 const occasional=occasionalTableTalk(t,directed);
 let pair,story,neighbours=[];
 if(occasional){
   ({pair,story}=occasional);
   tableTalk.index++;
   if(occasional.aboutParents){
     ledger.parentTalkDay=ledger.day;
     storeLedger();
   }
   if(!occasional.aboutParents){
     tableTalk.nextJoke=t+175;
     tableTalk.heard.add(story);
   }
 }else{
   if(!pairs.length)return false;
   pair=pairs[tableTalk.pairIndex++%pairs.length];
   if(tableTalk.pairIndex%2===0)pair.reverse();
   neighbours=speakers.filter(guest=>!pair.includes(guest)&&pair.some(person=>nearby(person,guest)));
   story=pickTableStory(pair.length+neighbours.length,pair);
 }
 const names=[...pair,...neighbours].slice(0,story.voices).map(guest=>guest.name);
 const length=story.lines.reduce((sum,line)=>sum+lineTime(line),0)+4.5;
 tableTalk.active={table:pair[0].table,topic:story.topic,names,begin:t,end:t+length,lines:story.lines,shown:0,
   laughAfter:story.laughAfter,wholeTable:story.wholeTable,laughAt:null,laughers:[],
   shirtProtest:story.shirtProtest,protestAt:null};
 tableTalk.lastTable=pair[0].table;
 tableTalk.next=t+length+7+tableTalk.index%4*2;
 const location='Am '+nameOf(pair[0].table)+(kerb.active?' · 1995':' · 1995');
 tableTalkPlace.textContent=story.topic?location+' · '+story.topic:location;
 tableTalkLines.replaceChildren();
 tableTalkLines.scrollTop=0;
 return true;
}
function listenAtTable(at){
 if(!readyAt(at)||tableTalkBlocked())return;
 if(tableTalk.active?.table===at&&!tableTalkPanel.hidden)return;
 const t=performance.now()/1000;
 if(!startTableTalk(t,at,tableTalkSpeakers(t))){
   speak(playerName(),'Hier ist gerade keiner am Quatschen.',locationActions);
 }
}

function advanceTableTalk(t){
 if(tableTalkBlocked()){
   tableTalkPanel.hidden=true;
   return;
 }
 const speakers=tableTalkSpeakers(t);
 const talk=tableTalk.active;
 const player=tableTalkPlayer(t);
 const present=player?[...speakers,player]:speakers;
 if(talk&&(t>=talk.end||!talk.names.every(name=>present.some(p=>p.name===name&&p.table===talk.table)))){
   tableTalk.active=null;
 }
 if(!tableTalk.active&&t>=tableTalk.next)startTableTalk(t,null,speakers);
 const active=tableTalk.active;
 tableTalkPanel.hidden=!tableTalk.lastTable||!nearTableTalk(tableTalk.lastTable);
 if(!active||tableTalkPanel.hidden)return;
 let due=active.begin;
 active.lines.forEach((line,i)=>{
   if(i===active.shown&&t>=due){
     const follow=tableTalkLines.scrollHeight-tableTalkLines.scrollTop-tableTalkLines.clientHeight<30;
     const row=document.createElement('p');
     const name=document.createElement('strong');
     const speaker=active.names[i%active.names.length];
     const words=slurLine(speaker,line);
     name.textContent=speaker;
     row.append(name,document.createTextNode(' '+words));
     showSceneAside(speaker,words,lineTime(line));
     tableTalkLines.append(row);
     if(follow)tableTalkLines.scrollTop=tableTalkLines.scrollHeight;
     active.shown++;
     if(active.shown===1)rememberHoganTopic(active,t);
     if(active.shirtProtest&&active.shown===active.lines.length)active.protestAt=t+1.35;
   }
   due+=lineTime(line);
 });
 if(active.protestAt!==null&&t>=active.protestAt){
   active.protestAt=null;
   active.shirtProtest=false;
   const row=document.createElement('p');
   row.textContent=holgerProtests(t);
   tableTalkLines.append(row);
   tableTalkLines.scrollTop=tableTalkLines.scrollHeight;
 }
 if(active.laughAfter&&active.laughAt===null&&active.shown===active.lines.length&&t>=due){
   active.laughAt=t;
   active.laughers=active.wholeTable?present.filter(person=>person.table===active.table).map(person=>person.name):active.names;
   const row=document.createElement('p');
   row.textContent=active.wholeTable?'Der ganze Tisch lacht los.':active.names.join(' und ')+' lachen laut los.';
   tableTalkLines.append(row);
   tableTalkLines.scrollTop=tableTalkLines.scrollHeight;
   playTableLaughter(active.laughers.length);
 }
}
function drawTableLaughter(t){
 const talk=tableTalk.active;
 if(talk?.laughAt==null||t-talk.laughAt>=2.3||!nearTableTalk(talk.table))return;
 const speakers=tableTalkSpeakers(t);
 const player=tableTalkPlayer(t);
 if(player)speakers.push(player);
 for(const [i,name] of talk.laughers.entries()){
   const speaker=speakers.find(person=>person.name===name&&person.table===talk.table);
   if(!speaker)continue;
   const [x,y]=speaker.pos;
   label('Ha! Ha!',x+(i%2?8:-8),y-39-3*Math.sin((t-talk.laughAt)*12+i),'#ffd294',8);
 }
}

tableTalkNext.addEventListener('click',()=>{
 if(tableTalkBlocked())return;
 const t=performance.now()/1000;
 if(startTableTalk(t,tableTalk.lastTable,tableTalkSpeakers(t)))advanceTableTalk(t);
});
