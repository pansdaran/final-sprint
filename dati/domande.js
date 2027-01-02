// Final Sprint: l'archivio delle domande, con risposte e fasce. Si può modificare a mano.
//
// - Ogni giorno il gioco ne pesca sette (js/calendario.js): per aggiungerne una
//   basta un nuovo blocco in fondo a "domande", con un id mai usato.
//   La skill "nuova-domanda" (.claude/skills) dice come prepararlo.
// - risposte: i numeri sono i punti (50 Rarissima ... 5 Comoda). Per cambiare
//   fascia basta spostare un nome da una riga all'altra.
// - I corridori si scrivono "Nome Cognome": il cognome è tutto ciò che segue
//   la prima parola ("Mathieu van der Poel" -> "van der Poel").
// - Lo stesso corridore va scritto in modo identico in tutte le domande.
// - alias: altri modi di scrivere un nome che vanno accettati.
// Dopo una modifica: node --test
(function (root) {
  const DATI = {
    secondiPerRisposta: 20,
    // Link del gioco da aggiungere al testo condiviso (vuoto = nessun link).
    indirizzo: "https://pansdaran.github.io/final-sprint/",
    domande: [
      {
        id: "d1",
        breve: "Giro d'Italia",
        tipo: "corridore",
        testo: "Nomina un vincitore o una vincitrice del Giro d'Italia",
        risposte: {
          5: [
            "Fausto Coppi", "Gino Bartali", "Eddy Merckx", "Marco Pantani",
            "Vincenzo Nibali", "Tadej Pogačar", "Jonas Vingegaard",
            "Elisa Longo Borghini"
          ],
          10: [
            "Alfredo Binda", "Jacques Anquetil", "Felice Gimondi", "Bernard Hinault",
            "Francesco Moser", "Giuseppe Saronni", "Miguel Indurain", "Ivan Basso",
            "Alberto Contador", "Chris Froome", "Primož Roglič", "Simon Yates",
            "Marianne Vos", "Annemiek van Vleuten", "Demi Vollering"
          ],
          20: [
            "Costante Girardengo", "Fiorenzo Magni", "Stephen Roche", "Laurent Fignon",
            "Gianni Bugno", "Stefano Garzelli", "Gilberto Simoni", "Paolo Savoldelli",
            "Damiano Cunego", "Danilo Di Luca", "Michele Scarponi", "Nairo Quintana",
            "Tom Dumoulin", "Richard Carapaz", "Tao Geoghegan Hart", "Egan Bernal",
            "Jai Hindley", "Maria Canins", "Fabiana Luperini", "Anna van der Breggen"
          ],
          35: [
            "Luigi Ganna", "Learco Guerra", "Hugo Koblet", "Charly Gaul",
            "Gastone Nencini", "Ercole Baldini", "Franco Balmamion", "Vittorio Adorni",
            "Gianni Motta", "Giovanni Battaglin", "Roberto Visentini",
            "Andrew Hampsten", "Franco Chioccioli", "Evgenij Berzin", "Tony Rominger",
            "Pavel Tonkov", "Ivan Gotti", "Denis Menchov", "Ryder Hesjedal",
            "Michela Fanini", "Joane Somarriba", "Nicole Cooke", "Edita Pučinskaitė",
            "Mara Abbott"
          ],
          50: [
            "Carlo Galetti", "Carlo Oriani", "Alfonso Calzolari", "Gaetano Belloni",
            "Giovanni Brunero", "Giuseppe Enrici", "Luigi Marchisio",
            "Francesco Camusso", "Antonio Pesenti", "Vasco Bergamaschi",
            "Giovanni Valetti", "Carlo Clerici", "Arnaldo Pambianco",
            "Gösta Pettersson", "Fausto Bertoglio", "Michel Pollentier",
            "Johan De Muynck", "Roberta Bonanomi", "Catherine Marsal", "Lenka Ilavská",
            "Nicole Brändli", "Svetlana Bubnenkova", "Claudia Häusler",
            "Megan Guarnier"
          ],
        }
      },
      {
        id: "d2",
        breve: "Italiani al Tour",
        tipo: "corridore",
        testo: "Nomina un italiano o un'italiana che ha vinto il Tour de France",
        risposte: {
          5: [
            "Fausto Coppi", "Marco Pantani"
          ],
          10: [
            "Gino Bartali", "Vincenzo Nibali"
          ],
          20: [
            "Felice Gimondi"
          ],
          35: [
            "Ottavio Bottecchia", "Maria Canins"
          ],
          50: [
            "Gastone Nencini", "Fabiana Luperini"
          ],
        }
      },
      {
        id: "d3",
        breve: "Parigi-Roubaix",
        tipo: "corridore",
        testo: "Nomina un vincitore o una vincitrice della Parigi-Roubaix",
        risposte: {
          5: [
            "Fausto Coppi", "Eddy Merckx", "Francesco Moser", "Tom Boonen",
            "Fabian Cancellara", "Peter Sagan", "Mathieu van der Poel",
            "Wout van Aert"
          ],
          10: [
            "Felice Gimondi", "Roger De Vlaeminck", "Bernard Hinault",
            "Franco Ballerini", "Johan Museeuw", "Andrea Tafi", "Philippe Gilbert",
            "Sonny Colbrelli", "Elisa Longo Borghini"
          ],
          20: [
            "Louison Bobet", "Rik Van Looy", "Sean Kelly", "Marc Madiot",
            "Gilbert Duclos-Lassalle", "Andrei Tchmil", "Peter Van Petegem",
            "Stuart O'Grady", "Johan Vansummeren", "Niki Terpstra", "John Degenkolb",
            "Mathew Hayman", "Greg Van Avermaet", "Dylan van Baarle", "Lotte Kopecky",
            "Pauline Ferrand-Prévot"
          ],
          35: [
            "Maurice Garin", "Octave Lapize", "Henri Pélissier", "Serse Coppi",
            "Rik Van Steenbergen", "Antonio Bevilacqua", "Peter Post", "Jan Janssen",
            "Walter Godefroot", "Jan Raas", "Hennie Kuiper", "Eric Vanderaerden",
            "Eddy Planckaert", "Frédéric Guesdon", "Servais Knaven",
            "Magnus Bäckstedt", "Elizabeth Deignan", "Franziska Koch"
          ],
          50: [
            "Josef Fischer", "Albert Champion", "Émile Bouhours", "Lucien Lesna",
            "Hippolyte Aucouturier", "Louis Trousselier", "Henri Cornet",
            "Georges Passerieu", "Cyrille Van Hauwaert", "Charles Crupelandt",
            "François Faber", "Paul Deman", "Albert Dejonghe", "Heiri Suter",
            "Jules Van Hevel", "Félix Sellier", "Julien Delbecque", "Georges Ronsse",
            "André Leducq", "Charles Meunier", "Julien Vervaecke", "Gaston Rebry",
            "Romain Gijssels", "Sylvère Maes", "Georges Speicher", "Jules Rossi",
            "Lucien Storme", "Émile Masson", "Marcel Kint", "Maurice Desimpelaere",
            "Paul Maye", "Georges Claes", "André Mahé", "Germain Derycke",
            "Raymond Impanis", "Jean Forestier", "Fred De Bruyne", "Léon Van Daele",
            "Noël Foré", "Pino Cerami", "Emile Daems", "Roger Rosiers", "Marc Demeyer",
            "Dirk Demol", "Jean-Marie Wampers", "Alison Jackson"
          ],
        }
      },
      {
        id: "d4",
        breve: "Italiani ai Mondiali",
        tipo: "corridore",
        testo: "Nomina un italiano o un'italiana che ha vinto il Mondiale su strada",
        risposte: {
          5: [
            "Fausto Coppi", "Francesco Moser", "Mario Cipollini", "Paolo Bettini"
          ],
          10: [
            "Felice Gimondi", "Giuseppe Saronni", "Gianni Bugno", "Alessandro Ballan",
            "Elisa Balsamo"
          ],
          20: [
            "Alfredo Binda", "Vittorio Adorni", "Moreno Argentin",
            "Maurizio Fondriest", "Giorgia Bronzini"
          ],
          35: [
            "Ercole Baldini", "Marino Basso", "Marta Bastianelli", "Tatiana Guderzo"
          ],
          50: [
            "Learco Guerra", "Alessandra Cappellotto"
          ],
        }
      },
      {
        id: "d5",
        breve: "Partenze del Giro",
        tipo: "citta",
        testo: "Nomina una città estera che ha ospitato la partenza della prima tappa del Giro d'Italia (maschile o femminile)",
        risposte: {
          5: [
            "Amsterdam", "Gerusalemme", "Budapest"
          ],
          10: [
            "San Marino", "Atene", "Belfast", "Durazzo"
          ],
          20: [
            "Monte Carlo", "Città del Vaticano", "Nizza", "Apeldoorn"
          ],
          35: [
            "Groningen", "Herning", "Nessebar"
          ],
          50: [
            "Verviers", "Seraing", "Lubiana"
          ],
        }
      },
      {
        id: "d6",
        breve: "Milano-Sanremo",
        tipo: "corridore",
        testo: "Nomina un vincitore o una vincitrice della Milano-Sanremo",
        risposte: {
          5: [
            "Fausto Coppi", "Gino Bartali", "Eddy Merckx", "Tadej Pogačar",
            "Mathieu van der Poel", "Vincenzo Nibali", "Wout van Aert",
            "Mario Cipollini"
          ],
          10: [
            "Costante Girardengo", "Felice Gimondi", "Francesco Moser",
            "Giuseppe Saronni", "Gianni Bugno", "Claudio Chiappucci", "Erik Zabel",
            "Paolo Bettini", "Fabian Cancellara", "Mark Cavendish", "Óscar Freire",
            "Alessandro Petacchi", "Julian Alaphilippe"
          ],
          20: [
            "Alfredo Binda", "Louison Bobet", "Rik Van Looy", "Raymond Poulidor",
            "Roger De Vlaeminck", "Sean Kelly", "Laurent Fignon", "Maurizio Fondriest",
            "Laurent Jalabert", "Filippo Pozzato", "John Degenkolb",
            "Alexander Kristoff", "Arnaud Démare", "Jasper Stuyven", "Matej Mohorič",
            "Jasper Philipsen", "Michał Kwiatkowski",
            "Lotte Kopecky"
          ],
          35: [
            "Lucien Petit-Breton", "Luigi Ganna", "Henri Pélissier", "Gaetano Belloni",
            "Learco Guerra", "Giuseppe Olmo", "Rik Van Steenbergen", "Miguel Poblet",
            "Tom Simpson", "Rudi Altig", "Michele Dancelli", "Jan Raas",
            "Pierino Gavazzi", "Hennie Kuiper", "Giorgio Furlan", "Gabriele Colombo",
            "Andrei Tchmil", "Matthew Goss", "Simon Gerrans", "Gerald Ciolek",
            "Lorena Wiebes"
          ],
          50: [
            "Cyrille Van Hauwaert", "Eugène Christophe", "Gustave Garrigou",
            "Odile Defraye", "Ugo Agostoni", "Ezio Corlaita", "Angelo Gremo",
            "Giovanni Brunero", "Pietro Linari", "Pietro Chesi", "Michele Mara",
            "Alfredo Bovet", "Jef Demuysere", "Angelo Varetto", "Cesare Del Cancia",
            "Pierino Favalli", "Adolfo Leoni", "Cino Cinelli", "Loretto Petrucci",
            "Germain Derycke", "Fred De Bruyne", "René Privat", "Emile Daems",
            "Joseph Groussard", "Arie den Hartog", "Alfons De Wolf", "Marc Gomez",
            "Erich Mächler", "Sara Felloni", "Diana Žiliūtė", "Susanne Ljungskog",
            "Mirjam Melchers", "Zul'fija Zabirova", "Trixi Worrack"
          ],
        }
      },
      {
        id: "d7",
        breve: "Vuelta a España",
        tipo: "corridore",
        testo: "Nomina un vincitore o una vincitrice della Vuelta a España",
        risposte: {
          5: [
            "Alberto Contador", "Primož Roglič", "Chris Froome", "Vincenzo Nibali",
            "Eddy Merckx", "Jonas Vingegaard", "Remco Evenepoel"
          ],
          10: [
            "Bernard Hinault", "Jacques Anquetil", "Felice Gimondi", "Fabio Aru",
            "Alejandro Valverde", "Roberto Heras", "Nairo Quintana", "Simon Yates",
            "Sepp Kuss", "Enric Mas", "Demi Vollering", "Annemiek van Vleuten"
          ],
          20: [
            "Giovanni Battaglin", "Raymond Poulidor", "Luis Ocaña", "Freddy Maertens",
            "Joop Zoetemelk", "Pedro Delgado", "Sean Kelly", "Tony Rominger",
            "Laurent Jalabert", "Alex Zülle", "Jan Ullrich", "Abraham Olano",
            "Denis Menchov", "Aleksandr Vinokurov", "Chris Horner"
          ],
          35: [
            "Jean Stablinski", "Rudi Altig", "Jan Janssen", "Roger Pingeon",
            "José Manuel Fuente", "Luis Herrera", "Marino Lejarreta",
            "Marco Giovannetti", "Angelo Conterno", "Ellen van Dijk", "Lisa Brennauer"
          ],
          50: [
            "Gustaaf Deloor", "Julián Berrendero", "Delio Rodríguez",
            "Dalmacio Langarica", "Edward Van Dijck", "Bernardo Ruiz",
            "Emilio Rodríguez", "Jean Dotto", "Jesús Loroño", "Antonio Suárez",
            "Frans De Mulder", "Angelino Soler", "Rolf Wolfshohl", "Francisco Gabica",
            "Ferdinand Bracke", "Agustín Tamames", "José Pesarrodona",
            "Faustino Rupérez", "Éric Caritoux", "Álvaro Pino", "Melchor Mauri",
            "Ángel Casero", "Aitor González", "Shelley Olds", "Jolien D'Hoore",
            "Paula Blasi"
          ],
        }
      },
      {
        id: "d8",
        breve: "Il Lombardia",
        tipo: "corridore",
        testo: "Nomina un vincitore del Giro di Lombardia",
        risposte: {
          5: [
            "Fausto Coppi", "Gino Bartali", "Eddy Merckx", "Tadej Pogačar",
            "Vincenzo Nibali"
          ],
          10: [
            "Alfredo Binda", "Costante Girardengo", "Felice Gimondi", "Francesco Moser",
            "Giuseppe Saronni", "Bernard Hinault", "Paolo Bettini", "Damiano Cunego",
            "Philippe Gilbert", "Paul Seixas"
          ],
          20: [
            "Learco Guerra", "Louison Bobet", "Rik Van Looy", "Tom Simpson",
            "Gianni Motta", "Franco Bitossi", "Roger De Vlaeminck", "Sean Kelly",
            "Moreno Argentin", "Tony Rominger", "Andrea Tafi", "Laurent Jalabert",
            "Michele Bartoli", "Danilo Di Luca", "Joaquim Rodríguez", "Daniel Martin",
            "Esteban Chaves", "Thibaut Pinot", "Bauke Mollema", "Jakob Fuglsang"
          ],
          35: [
            "Giovanni Gerbi", "Henri Pélissier", "Gaetano Belloni", "Philippe Thys",
            "Cino Cinelli", "André Darrigade", "Nino Defilippis", "Vito Taccone",
            "Herman Van Springel", "Gianbattista Baronchelli", "Hennie Kuiper",
            "Charly Mottet", "Pascal Richard", "Gianni Faresin", "Oscar Camenzind",
            "Mirko Celestino", "Oliver Zaugg"
          ],
          50: [
            "Cesare Brambilla", "Gustave Garrigou", "François Faber", "Giovanni Cuniolo",
            "Giovanni Micheletto", "Carlo Oriani", "Lauro Bordin", "Leopoldo Torricelli",
            "Giovanni Brunero", "Pietro Fossati", "Michele Mara", "Antonio Negrini",
            "Domenico Piemontesi", "Enrico Mollo", "Aldo Bini", "Mario Ricci",
            "Renzo Soldani", "Giuseppe Minardi", "Bruno Landi", "Cleto Maule",
            "Diego Ronchini", "Emile Daems", "Jo de Roo", "Jean-Pierre Monseré",
            "Alfons De Wolf", "Gilles Delion", "Vladislav Bobrik", "Raimondas Rumšas"
          ],
        }
      },
      {
        id: "d9",
        breve: "Giro delle Fiandre",
        tipo: "corridore",
        testo: "Nomina un vincitore o una vincitrice del Giro delle Fiandre",
        risposte: {
          5: [
            "Eddy Merckx", "Fiorenzo Magni", "Tom Boonen", "Fabian Cancellara",
            "Peter Sagan", "Mathieu van der Poel", "Tadej Pogačar"
          ],
          10: [
            "Roger De Vlaeminck", "Johan Museeuw", "Gianni Bugno", "Andrea Tafi",
            "Alessandro Ballan", "Philippe Gilbert", "Alberto Bettiol", "Marianne Vos",
            "Annemiek van Vleuten", "Elisa Longo Borghini", "Lotte Kopecky",
            "Demi Vollering"
          ],
          20: [
            "Louison Bobet", "Rik Van Looy", "Tom Simpson", "Moreno Argentin",
            "Michele Bartoli", "Andrei Tchmil", "Peter Van Petegem", "Stijn Devolder",
            "Alexander Kristoff", "Niki Terpstra", "Kasper Asgreen",
            "Anna van der Breggen"
          ],
          35: [
            "Alberic Schotte", "Rik Van Steenbergen", "Rudi Altig", "Dino Zandegù",
            "Walter Godefroot", "Eric Leman", "Michel Pollentier", "Jan Raas",
            "Hennie Kuiper", "Adrie van der Poel", "Eric Vanderaerden",
            "Claude Criquielion", "Eddy Planckaert", "Edwig Van Hooydonck",
            "Jacky Durand", "Rolf Sørensen", "Gianluca Bortolami", "Steffen Wesemann",
            "Nick Nuyens", "Nicole Cooke", "Judith Arndt", "Ellen van Dijk",
            "Elizabeth Deignan", "Marta Bastianelli", "Chantal Blaak"
          ],
          50: [
            "Paul Deman", "Marcel Buysse", "Henri Van Lerberghe", "Jules Van Hevel",
            "René Vermandel", "Léon Devos", "Heiri Suter", "Gérard Debaets",
            "Julien Delbecque", "Denis Verschueren", "Jan Mertens", "Joseph Dervaes",
            "Frans Bonduel", "Romain Gijssels", "Alphons Schepers", "Gaston Rebry",
            "Louis Duerloo", "Louis Hardiquest", "Michel D'Hooghe", "Edgard De Caluwé",
            "Karel Kaers", "Achiel Buysse", "Sylvain Grysolle", "Emiel Faignaert",
            "Roger Decock", "Wim van Est", "Raymond Impanis", "Jean Forestier",
            "Fred De Bruyne", "Germain Derycke", "Arthur De Cabooter", "Noël Foré",
            "Jo de Roo", "Edward Sels", "Evert Dolman", "Cees Bal", "Walter Planckaert",
            "René Martens", "Johan Lammerts", "Zul'fija Zabirova", "Mirjam Melchers",
            "Ina-Yoko Teutenberg", "Grace Verbeke", "Coryn Rivera"
          ],
        }
      },
      {
        id: "d10",
        breve: "Liegi-Bastogne-Liegi",
        tipo: "corridore",
        testo: "Nomina un vincitore o una vincitrice della Liegi-Bastogne-Liegi",
        risposte: {
          5: [
            "Eddy Merckx", "Alejandro Valverde", "Tadej Pogačar", "Remco Evenepoel"
          ],
          10: [
            "Jacques Anquetil", "Roger De Vlaeminck", "Bernard Hinault", "Sean Kelly",
            "Moreno Argentin", "Michele Bartoli", "Paolo Bettini", "Philippe Gilbert",
            "Primož Roglič", "Annemiek van Vleuten", "Demi Vollering"
          ],
          20: [
            "Ferdi Kübler", "Rik Van Looy", "Oscar Camenzind", "Davide Rebellin",
            "Aleksandr Vinokurov", "Danilo Di Luca", "Andy Schleck", "Daniel Martin",
            "Simon Gerrans", "Jakob Fuglsang", "Anna van der Breggen"
          ],
          35: [
            "Stan Ockers", "Fred De Bruyne", "Germain Derycke", "Carmine Preziosi",
            "Walter Godefroot", "Joseph Bruyère", "Dietrich Thurau", "Silvano Contini",
            "Steven Rooks", "Adrie van der Poel", "Dirk De Wolf", "Rolf Sørensen",
            "Evgenij Berzin", "Mauro Gianetti", "Pascal Richard", "Frank Vandenbroucke",
            "Tyler Hamilton", "Maksim Iglinskij", "Wout Poels", "Bob Jungels",
            "Elizabeth Deignan", "Grace Brown", "Kimberley Le Court"
          ],
          50: [
            "André Trousselier", "Victor Fastre", "Joseph Van Daele", "Omer Verschoore",
            "Maurits Moritz", "Léon Devos", "Léon Scieur", "Louis Mottiat",
            "René Vermandel", "Georges Ronsse", "Dieudonné Smets", "Maurice Raes",
            "Ernest Mottard", "Alphons Schepers", "Hermann Buse", "Marcel Houyoux",
            "François Gardier", "Theo Herckenrath", "Albert Beckaert", "Éloi Meulenberg",
            "Alfons Deloor", "Albert Ritserveldt", "Richard Depoorter", "Jean Engels",
            "Prosper Depredomme", "Maurice Mollin", "Camille Danguillaume",
            "Alois De Hertog", "Marcel Ernzer", "Ab Geldermans", "Joseph Planckaert",
            "Frans Melckenbeeck", "Willy Bocklant", "Valere Van Sweevelt",
            "Georges Pintens", "Josef Fuchs", "Eric Van Lancker", "Léon Houa",
            "Frans Schoubben"
          ],
        }
      },
      {
        id: "d11",
        breve: "Volta a Catalunya",
        tipo: "corridore",
        testo: "Nomina un vincitore della Volta a Catalunya",
        risposte: {
          5: [
            "Eddy Merckx", "Tadej Pogačar", "Primož Roglič", "Jonas Vingegaard"
          ],
          10: [
            "Jacques Anquetil", "Felice Gimondi", "Francesco Moser", "Miguel Indurain",
            "Alejandro Valverde", "Nairo Quintana", "Adam Yates"
          ],
          20: [
            "Sean Kelly", "Franco Bitossi", "Luis Ocaña", "Freddy Maertens",
            "Claudio Chiappucci", "Laurent Jalabert", "Roberto Heras",
            "Joaquim Rodríguez", "Michele Scarponi", "Richie Porte", "Daniel Martin"
          ],
          35: [
            "Alfredo Bovet", "Miguel Poblet", "Bernard Thévenet", "Fausto Bertoglio",
            "Marino Lejarreta", "Robert Millar", "Alex Zülle", "Fernando Escartín",
            "Joseba Beloki", "Jaroslav Popovyč", "Vladimir Karpec", "Michael Albasini",
            "Miguel Ángel López", "Sergio Higuita", "José María Jiménez"
          ],
          50: [
            "Sebastiàn Masdéu", "Josep Magdalena", "Joan Martí", "Joseph Pelletier",
            "Maurice Ville", "Miquel Mucio", "Victor Fontan", "Mariano Cañardo",
            "Salvador Cardona", "Bernardo Rogora", "Christophe Didier",
            "Antonio Andrés Sancho", "Federico Ezquerra", "Julián Berrendero",
            "Miguel Casas", "Bernardo Ruiz", "Emilio Rodríguez", "Emile Rol",
            "Antoni Gelabert", "Primo Volpi", "Salvador Botella", "Walter Serena",
            "José Gómez del Moral", "Aniceto Utset", "Jesús Loroño",
            "Richard Van Genechten", "Henri Duez", "Antonio Karmany", "Joseph Novales",
            "Joseph Carrara", "Antonio Gómez del Moral", "Arie den Hartog",
            "Mariano Díaz", "Domingo Perurena", "Enrique Martínez Heredia",
            "Vicente Belda", "Faustino Rupérez", "Alberto Fernández", "José Recio",
            "Álvaro Pino", "Laudelino Cubino", "Álvaro Mejía", "Hernán Buenahora",
            "Manuel Beltrán", "José Antonio Pecharromán",
            "Miguel Ángel Martín Perdiguero", "David Cañada", "Gustavo César Veloso"
          ],
        }
      },
      {
        id: "d12",
        breve: "Paesi Baschi",
        tipo: "corridore",
        testo: "Nomina un vincitore del Giro dei Paesi Baschi",
        risposte: {
          5: [
            "Alberto Contador", "Primož Roglič", "Jonas Vingegaard"
          ],
          10: [
            "Gino Bartali", "Jacques Anquetil", "Alejandro Valverde", "Nairo Quintana",
            "Joaquim Rodríguez", "Paul Seixas"
          ],
          20: [
            "Luis Ocaña", "Sean Kelly", "Tony Rominger", "Stephen Roche",
            "Claudio Chiappucci", "Laurent Jalabert", "Danilo Di Luca", "Samuel Sánchez",
            "Chris Horner", "Juan Ayuso", "João Almeida"
          ],
          35: [
            "Francis Pélissier", "Nicolas Frantz", "Gianbattista Baronchelli",
            "Giovanni Battaglin", "Silvano Contini", "Erik Breukink", "Alex Zülle",
            "Francesco Casagrande", "Andreas Klöden", "Raimondas Rumšas", "Iban Mayo",
            "Denis Menchov", "Juan José Cobo", "Ion Izagirre", "Daniel Martínez"
          ],
          50: [
            "Auguste Verdyck", "Victor Fontan", "Maurice Dewaele", "Mariano Cañardo",
            "Luis Pedro Santamarina", "José Antonio González", "Miguel María Lasa",
            "Alberto Fernández", "José Luis Laguía", "Julián Gorospe",
            "Pello Ruiz Cabestany", "Íñigo Cuesta", "Aitor Osa",
            "José Ángel Gómez Marchante"
          ],
        }
      },
      {
        id: "d13",
        breve: "Giro di Svizzera",
        tipo: "corridore",
        testo: "Nomina un vincitore del Giro di Svizzera",
        risposte: {
          5: [
            "Eddy Merckx", "Tadej Pogačar", "Gino Bartali"
          ],
          10: [
            "Giuseppe Saronni", "Fabian Cancellara", "Egan Bernal", "Richard Carapaz",
            "Jan Ullrich", "Adam Yates", "João Almeida", "Geraint Thomas"
          ],
          20: [
            "Ferdi Kübler", "Hugo Koblet", "Franco Bitossi", "Gianni Motta",
            "Vittorio Adorni", "Roger De Vlaeminck", "Sean Kelly", "Stefano Garzelli",
            "Aleksandr Vinokurov", "Rui Costa", "Fränk Schleck", "Richie Porte",
            "Miguel Ángel López", "Mattias Skjelmose"
          ],
          35: [
            "Giovanni Valetti", "Pasquale Fornara", "José Manuel Fuente", "Hennie Kuiper",
            "Michel Pollentier", "Beat Breu", "Phil Anderson", "Andrew Hampsten",
            "Giorgio Furlan", "Pascal Richard", "Pavel Tonkov", "Francesco Casagrande",
            "Oscar Camenzind", "Alex Zülle", "Levi Leipheimer", "Roman Kreuziger",
            "Simon Špilak"
          ],
          50: [
            "Max Bulla", "Ludwig Geyer", "Gaspard Rinaldi", "Henri Garnier",
            "Karl Litschi", "Robert Zimmermann", "Josef Wagner", "Gottfried Weilenmann",
            "Rolf Graf", "Hans Junkermann", "Alfred Rüegg", "Attilio Moresi",
            "Giuseppe Fezzardi", "Rolf Maurer", "Ambrogio Portalupi", "Louis Pfenninger",
            "Roberto Poggiali", "Georges Pintens", "Paul Wellens", "Wilfried Wesemael",
            "Mario Beccia", "Urs Zimmermann", "Helmut Wechselberger", "Luc Roosen",
            "Marco Saligari", "Peter Luttenberger", "Christophe Agnolutto",
            "Aitor González", "Koldo Gil", "Vladimir Karpec"
          ],
        }
      },
      {
        id: "d14",
        breve: "Delfinato",
        tipo: "corridore",
        testo: "Nomina un vincitore del Giro del Delfinato",
        risposte: {
          5: [
            "Tadej Pogačar", "Jonas Vingegaard", "Primož Roglič", "Chris Froome",
            "Eddy Merckx", "Bernard Hinault"
          ],
          10: [
            "Jacques Anquetil", "Miguel Indurain", "Bradley Wiggins",
            "Alejandro Valverde", "Isaac Del Toro", "Geraint Thomas"
          ],
          20: [
            "Louison Bobet", "Raymond Poulidor", "Luis Ocaña", "Greg LeMond",
            "Aleksandr Vinokurov", "Jakob Fuglsang", "Richie Porte", "Daniel Martínez"
          ],
          35: [
            "Bernard Thévenet", "Michel Pollentier", "Charly Mottet", "Luis Herrera",
            "Robert Millar", "Phil Anderson", "Tyler Hamilton", "Christophe Moreau",
            "Iban Mayo", "Janez Brajkovič", "Andrew Talansky"
          ],
          50: [
            "Edward Klabiński", "Edouard Fachleitner", "Lucien Lazaridès",
            "Nello Lauredi", "Jean Dotto", "Lucien Teisseire", "Alex Close",
            "Marcel Rohrbach", "Louis Rostollan", "Henry Anglade", "Brian Robinson",
            "Raymond Mastrotto", "Valentín Uriona", "Alain Santy", "Johan van der Velde",
            "Michel Laurent", "Martín Ramírez", "Urs Zimmermann", "Laurent Dufaux",
            "Udo Bölts", "Armand de Las Cuevas", "Iñigo Landaluze"
          ],
        }
      },
      {
        id: "d15",
        breve: "San Sebastián",
        tipo: "corridore",
        testo: "Nomina un vincitore della Clásica San Sebastián",
        risposte: {
          5: [
            "Remco Evenepoel", "Alejandro Valverde", "Julian Alaphilippe"
          ],
          10: [
            "Miguel Indurain", "Gianni Bugno", "Claudio Chiappucci", "Paolo Bettini",
            "Philippe Gilbert", "Michał Kwiatkowski", "Adam Yates", "Giulio Ciccone"
          ],
          20: [
            "Laurent Jalabert", "Davide Rebellin", "Lance Armstrong", "Bauke Mollema",
            "Marc Hirschi", "Marino Lejarreta"
          ],
          35: [
            "Claude Criquielion", "Adrie van der Poel", "Francesco Casagrande",
            "Erik Dekker", "Luis León Sánchez", "Tony Gallopin", "Neilson Powless",
            "Roman Kreuziger", "Gert-Jan Theunisse"
          ],
          50: [
            "Niki Rüttimann", "Iñaki Gastón", "Gerhard Zadrobilek", "Raúl Alcalá",
            "Armand de Las Cuevas", "Udo Bölts", "Miguel Ángel Martín Perdiguero",
            "Constantino Zaballa", "Xavier Florencio", "Juan Manuel Gárate"
          ],
        }
      },
      {
        id: "d16",
        breve: "Mondiale a cronometro",
        tipo: "corridore",
        testo: "Nomina un campione o una campionessa del mondo a cronometro (Elite)",
        risposte: {
          5: [
            "Filippo Ganna", "Remco Evenepoel", "Fabian Cancellara"
          ],
          10: [
            "Miguel Indurain", "Tony Martin", "Bradley Wiggins", "Tom Dumoulin",
            "Jan Ullrich", "Annemiek van Vleuten"
          ],
          20: [
            "Rohan Dennis", "Michael Rogers", "Chris Boardman", "Laurent Jalabert",
            "Abraham Olano", "Anna van der Breggen", "Ellen van Dijk", "Marlen Reusser"
          ],
          35: [
            "Alex Zülle", "Santiago Botero", "Serhij Hončar", "Bert Grabsch",
            "Vasil' Kiryenka", "Tobias Foss", "Jeannie Longo", "Grace Brown",
            "Chloe Dygert", "Leontien van Moorsel", "Kristin Armstrong", "Judith Arndt"
          ],
          50: [
            "Karen Kurreck", "Mari Holden", "Zul'fija Zabirova", "Joane Somarriba",
            "Karin Thürig", "Hanka Kupfernagel", "Amber Neben", "Emma Pooley",
            "Lisa Brennauer", "Linda Villumsen"
          ],
        }
      },
      {
        id: "d17",
        breve: "Tappe al Giro 2026",
        tipo: "corridore",
        testo: "Nomina chi ha vinto una tappa al Giro d'Italia 2026 (maschile o femminile)",
        risposte: {
          5: [
            "Jonas Vingegaard", "Filippo Ganna"
          ],
          10: [
            "Jonathan Milan", "Demi Vollering", "Elisa Longo Borghini", "Elisa Balsamo"
          ],
          20: [
            "Paul Magnier", "Jhonatan Narváez", "Alberto Bettiol", "Sepp Kuss",
            "Anna van der Breggen"
          ],
          35: [
            "Davide Ballerini", "Michael Valgren", "Alec Segaert", "Igor Arrieta"
          ],
          50: [
            "Thomas Silva", "Fredrik Dversnes", "Célia Gery"
          ],
        }
      },
      {
        id: "d18",
        breve: "Tre Monumento",
        tipo: "corridore",
        testo: "Nomina chi ha vinto almeno tre Classiche Monumento dal 2000, anche la stessa più volte",
        risposte: {
          5: [
            "Tadej Pogačar", "Mathieu van der Poel", "Fabian Cancellara", "Tom Boonen"
          ],
          10: [
            "Paolo Bettini", "Philippe Gilbert", "Vincenzo Nibali", "Alejandro Valverde"
          ],
          20: [
            "Lotte Kopecky", "Demi Vollering", "Annemiek van Vleuten", "Óscar Freire",
            "Elisa Longo Borghini"
          ],
          35: [
            "Damiano Cunego", "Anna van der Breggen", "Elizabeth Deignan"
          ],
          50: [
            "Zul'fija Zabirova", "Mirjam Melchers"
          ],
        }
      },
      {
        id: "d19",
        breve: "Jumbo-Visma 2023",
        tipo: "corridore",
        testo: "Nomina un corridore o una corridora della Jumbo-Visma nel 2023 (squadra maschile o femminile)",
        risposte: {
          5: [
            "Jonas Vingegaard", "Wout van Aert", "Primož Roglič", "Marianne Vos"
          ],
          10: [
            "Sepp Kuss", "Christophe Laporte", "Dylan van Baarle", "Edoardo Affini"
          ],
          20: [
            "Steven Kruijswijk", "Tiesj Benoot", "Olav Kooij", "Wilco Kelderman",
            "Robert Gesink", "Rohan Dennis", "Tobias Foss"
          ],
          35: [
            "Jan Tratnik", "Attila Valter", "Koen Bouwman", "Sam Oomen",
            "Nathan Van Hooydonck", "Fem van Empel", "Riejanne Markus", "Anna Henderson"
          ],
          50: [
            "Thomas Gloag", "Tim van Dijke", "Mick van Dijke", "Gijs Leemreize",
            "Milan Vader", "Michel Hessmann", "Lennard Hofstede", "Timo Roosen",
            "Jos van Emden", "Tosh Van der Sande", "Coryn Rivera", "Karlijn Swinkels",
            "Eva van Agt", "Carlijn Achtereekte", "Teuntje Beekhuis", "Kim Cadzow",
            "Amber Kraak", "Maud Oudeman", "Rosita Reijnhout", "Linda Riedmann",
            "Noemi Rüegg", "Nienke Veenhoven"
          ],
        }
      },
      {
        id: "d20",
        breve: "Tappe italiane al Tour",
        tipo: "corridore",
        testo: "Nomina un italiano o un'italiana che ha vinto una tappa al Tour de France",
        risposte: {
          5: [
            "Fausto Coppi", "Gino Bartali", "Marco Pantani", "Vincenzo Nibali",
            "Mario Cipollini"
          ],
          10: [
            "Felice Gimondi", "Gianni Bugno", "Claudio Chiappucci", "Francesco Moser",
            "Alessandro Petacchi", "Paolo Bettini", "Ivan Basso", "Elia Viviani",
            "Matteo Trentin", "Fabio Aru", "Jonathan Milan"
          ],
          20: [
            "Ottavio Bottecchia", "Alfredo Binda", "Fiorenzo Magni", "Gastone Nencini",
            "Franco Bitossi", "Moreno Argentin", "Gilberto Simoni", "Paolo Savoldelli",
            "Filippo Pozzato", "Daniele Bennati", "Guido Bontempi", "Maria Canins"
          ],
          35: [
            "Learco Guerra", "Raffaele Di Paco", "Nino Defilippis", "Ercole Baldini",
            "Marino Basso", "Michele Dancelli", "Italo Zilioli", "Giovanni Battaglin",
            "Wladimiro Panizza", "Massimo Ghirotto", "Franco Chioccioli", "Fabio Baldato",
            "Gianluca Bortolami", "Nicola Minali", "Giuseppe Guerini",
            "Salvatore Commesso", "Dario Frigo", "Daniele Nardello", "Fabiana Luperini"
          ],
          50: [
            "Ernesto Azzini", "Vincenzo Borgarello", "Giovanni Micheletto",
            "Luigi Lucotti", "Federico Gay", "Giovanni Brunero", "Bartolomeo Aymo",
            "Fabio Battesini", "Eugenio Gestri", "Antonio Pesenti", "Michele Orecchia",
            "Francesco Camusso", "Giuseppe Martano", "Adriano Vignoli", "Ettore Meini",
            "Vasco Bergamaschi", "Ambrogio Morelli", "Walter Generati", "Jules Rossi",
            "Glauco Servadei", "Aldo Ronconi", "Fermo Camellini", "Giuseppe Tacca",
            "Vincenzo Rossello", "Gino Sciardis", "Giovanni Corrieri", "Adolfo Leoni",
            "Alfredo Pasotti", "Serafino Biagioni", "Livio Isotti", "Alessandro Fantini",
            "Luciano Pezzi", "Arrigo Padovan", "Pierino Baffi", "Vito Favero",
            "Dino Bruni", "Graziano Battistini", "Guido Carlesi", "Imerio Massignan",
            "Mario Minieri", "Antonio Bailetti", "Rino Benedetti", "Adriano Durante",
            "Giuseppe Fezzardi", "Tommaso De Prà", "Marcello Mugnaini", "Primo Mori",
            "Pietro Guerra", "Mauro Simonetti", "Luciano Armani", "Ercole Gualazzini",
            "Giacinto Santambrogio", "Aldo Parecchini", "Serge Parsani",
            "Riccardo Magrini", "Valerio Tebaldi", "Giovanni Fidanza", "Bruno Cenghialta",
            "Marco Lietti", "Fabio Roscioli", "Eros Poli", "Roberto Conti",
            "Massimo Podenzana", "Mario Traversoni", "Rodolfo Massi", "Gianpaolo Mondini",
            "Stefano Zanini", "Lorenzo Bernucci", "Matteo Tosatto", "Roberta Bonanomi",
            "Alessandra Cappellotto", "Valeria Cappellotto", "Gabriella Pregnolato",
            "Sigrid Corneo", "Michela Fanini"
          ],
        }
      },
      {
        id: "d21",
        breve: "Saeco 2004",
        tipo: "corridore",
        testo: "Nomina un corridore della Saeco nel 2004",
        risposte: {
          5: [
            "Damiano Cunego", "Gilberto Simoni"
          ],
          10: [
            "Danilo Di Luca"
          ],
          20: [
            "Mirko Celestino", "Salvatore Commesso", "Eddy Mazzoleni", "Dario Pieri"
          ],
          35: [
            "Paolo Fornaciari", "Leonardo Bertagnolli", "Evgenij Petrov",
            "Gorazd Štangelj", "Sylwester Szmyd", "Alessandro Spezialetti",
            "Jörg Ludewig"
          ],
          50: [
            "Andrea Tonti", "David Loosli", "Andreas Matzbacher", "Antonio Bucciero",
            "Enrico Franzoi", "Gabriele Balducci", "Giosuè Bonomi", "Gerrit Glomser",
            "Gene Bates", "Marius Sabaliauskas", "Nicola Gavazzi", "Stefano Casagranda"
          ],
        }
      },
      {
        id: "d22",
        breve: "US Postal 2003",
        tipo: "corridore",
        testo: "Nomina un corridore della US Postal nel 2003",
        risposte: {
          5: [
            "Lance Armstrong"
          ],
          10: [
            "George Hincapie", "Floyd Landis", "Roberto Heras"
          ],
          20: [
            "Vjačeslav Ekimov", "David Zabriskie", "Christian Vande Velde",
            "Manuel Beltrán"
          ],
          35: [
            "José Luis Rubiera", "Víctor Hugo Peña", "Michael Barry", "Pavel Padrnos",
            "Steffen Kjærgaard"
          ],
          50: [
            "Benoît Joachim", "Antonio Cruz", "Gennadij Michajlov", "Max van Heeswijk",
            "Matthew White", "Damon Kluck", "Kenny Labbe", "Robbie Ventura"
          ],
        }
      },
      {
        id: "d23",
        breve: "Gerolsteiner 2006",
        tipo: "corridore",
        testo: "Nomina un corridore della Gerolsteiner nel 2006",
        risposte: {
          5: [
            "Davide Rebellin"
          ],
          10: [
            "Levi Leipheimer", "Stefan Schumacher", "Heinrich Haussler"
          ],
          20: [
            "Georg Totschnig", "Fabian Wegmann", "Robert Förster", "Markus Fothen"
          ],
          35: [
            "Markus Zberg", "Beat Zberg", "Michael Rich", "Sebastian Lang", "David Kopp",
            "Peter Wrolich", "Johannes Fröhlinger"
          ],
          50: [
            "Andrea Moletta", "Frank Høj", "Matthias Russ", "Marcel Strauss",
            "René Haselbacher", "Thomas Fothen", "Sven Krauß", "Ronny Scholz",
            "Sven Montgomery", "Torsten Hiekmann", "Volker Ordowski"
          ],
        }
      },
      {
        id: "d24",
        breve: "Squadre di Rebellin",
        tipo: "squadra",
        testo: "Nomina una squadra in cui ha militato Davide Rebellin",
        risposte: {
          5: [
            "Gerolsteiner"
          ],
          10: [
            "Polti"
          ],
          20: [
            "Liquigas", "Française des Jeux", "CCC"
          ],
          35: [
            "GB-MG Maglificio", "Diquigiovanni", "Miche"
          ],
          50: [
            "Meridiana", "Kuwait-Cartucho", "Sovac", "Work Service"
          ],
        }
      },
      {
        id: "d25",
        breve: "Tre Grandi Giri",
        tipo: "corridore",
        testo: "Nomina un corridore o una corridora che ha vinto una tappa in tutti e tre i Grandi Giri",
        risposte: {
          5: [
            "Eddy Merckx", "Mario Cipollini", "Vincenzo Nibali", "Tadej Pogačar",
            "Mark Cavendish"
          ],
          10: [
            "Felice Gimondi", "Bernard Hinault", "Jacques Anquetil", "Francesco Moser",
            "Alessandro Petacchi", "Alejandro Valverde", "Peter Sagan", "Chris Froome",
            "Wout van Aert", "Jonas Vingegaard", "Primož Roglič", "Remco Evenepoel",
            "Marianne Vos"
          ],
          20: [
            "Fiorenzo Magni", "Gianni Bugno", "Laurent Jalabert", "Paolo Bettini",
            "Gilberto Simoni", "Julian Alaphilippe", "Philippe Gilbert", "André Greipel",
            "Marcel Kittel", "Nairo Quintana", "Tom Dumoulin", "Egan Bernal",
            "Richard Carapaz", "Elia Viviani", "Fabio Aru", "Mads Pedersen",
            "Thor Hushovd", "Rik Van Looy", "Federico Bahamontes", "Demi Vollering",
            "Lotte Kopecky"
          ],
          35: [
            "Hugo Koblet", "Rik Van Steenbergen", "Miguel Poblet", "Nino Defilippis",
            "Rudi Altig", "Freddy Maertens", "Lucien Van Impe", "Laurent Fignon",
            "Giovanni Battaglin", "Guido Bontempi", "Tony Rominger", "Alex Zülle",
            "Joaquim Rodríguez", "Marino Basso", "Walter Godefroot", "Daniele Bennati",
            "Matteo Trentin", "Caleb Ewan", "Michael Matthews", "Simon Yates",
            "Denis Menchov", "Rigoberto Urán", "Thibaut Pinot", "Sepp Kuss",
            "Luis Herrera"
          ],
          50: [
            "Massimo Ghirotto", "Magnus Cort Nielsen", "Tim Wellens", "Marino Lejarreta",
            "Charly Mottet", "Vicente López Carril", "Aitor González", "Kaden Groves",
            "Bernardo Ruiz", "Ben O'Connor", "David Millar", "Rino Benedetti",
            "David Zabriskie", "Guido Carlesi", "Ion Izagirre", "Laudelino Cubino",
            "Tyler Hamilton", "Matej Mohorič", "Daniel Martin", "Erik Breukink",
            "Fabio Baldato", "Marcel Wüst", "Ján Svorada", "Serhij Ušakov",
            "Eddy Planckaert", "Rik Van Linden", "Thierry Marie", "Nicola Minali",
            "Simon Gerrans", "Robert Millar", "Lennard Kämna", "José Manuel Fuente",
            "Gerben Karstens", "Jean-François Bernard", "Guido Reybrouck",
            "Michel Pollentier", "Jeroen Blijlevens", "Pierino Baffi", "Julio Jiménez",
            "Jean Stablinski", "Juan Manuel Gárate", "Dietrich Thurau", "Oliverio Rincón",
            "Jean-Paul van Poppel", "Miguel María Lasa", "Pablo Lastras", "Tyler Farrar",
            "Thomas De Gendt", "Seamus Elliott", "Jesper Skibby", "Ercole Gualazzini",
            "Sam Bennett", "Rohan Dennis", "John Degenkolb"
          ],
        }
      },
      {
        id: "d26",
        breve: "Tappe italiane alla Vuelta",
        tipo: "corridore",
        testo: "Nomina un italiano o un'italiana che ha vinto una tappa alla Vuelta a España",
        risposte: {
          5: [
            "Vincenzo Nibali", "Mario Cipollini", "Alessandro Petacchi"
          ],
          10: [
            "Felice Gimondi", "Francesco Moser", "Giuseppe Saronni", "Paolo Bettini",
            "Fabio Aru", "Elia Viviani", "Filippo Ganna", "Damiano Cunego",
            "Matteo Trentin"
          ],
          20: [
            "Fiorenzo Magni", "Gianni Bugno", "Gilberto Simoni", "Danilo Di Luca",
            "Daniele Bennati", "Marino Basso", "Guido Bontempi", "Alessandro Ballan",
            "Giovanni Battaglin", "Roberto Visentini", "Gianbattista Baronchelli",
            "Damiano Caruso", "Giulio Pellizzari"
          ],
          35: [
            "Nino Defilippis", "Pierino Baffi", "Angelo Conterno", "Leonardo Piepoli",
            "Luca Paolini", "Alessandro De Marchi", "Dario Cataldo", "Massimo Ghirotto",
            "Silvio Martinello", "Nicola Minali", "Fabio Baldato", "Giovanni Lombardi",
            "Daniele Nardello", "Gianluca Brambilla", "Alberto Dainese", "Valerio Conti",
            "Paolo Rosola"
          ],
          50: [
            "Edoardo Molinar", "Antonio Bertola", "Pierre Brambilla", "Celestino Camilla",
            "Adolphe Deledda", "Félix Adriano", "Bruno Bertolucci", "Roberto Vercellone",
            "Umberto Drei", "Alighiero Ridolfi", "Antonio Uliana", "Donato Piazza",
            "Giancarlo Astrua", "Rino Benedetti", "Bruno Tognaccini", "Mario Baroni",
            "Guido Carlesi", "Nino Assirelli", "Ernesto Bono", "Bruno Sivilotti",
            "Enzo Pretolani", "Mario Zanin", "Tommaso De Prà", "Pietro Guerra",
            "Felice Salina", "Luigi Sgarbozza", "Ercole Gualazzini", "Giuseppe Perletto",
            "Salvatore Maccali", "Giuseppe Martinelli", "Alfredo Chinetti",
            "Giuseppe Petito", "Orlando Maini", "Palmiro Masciarelli", "Roberto Pagnin",
            "Ettore Pastorelli", "Stefano Allocchio", "Enrico Zaina", "Endrio Leoni",
            "Simone Biasci", "Alessio Di Basco", "Giuseppe Calcaterra",
            "Gianluca Pianegonda", "Adriano Baffi", "Biagio Conte",
            "Marco Antonio Di Renzo", "Mariano Piccoli", "Fabrizio Guidi",
            "Fabio Roscioli", "Cristian Moreni", "Paolo Bossoni", "Davide Bramati",
            "Filippo Simeoni", "Guido Trentin", "Angelo Furlan", "Leonardo Bertagnolli",
            "Francesco Gavazzi", "Daniele Ratto", "Adriano Malori", "Kristian Sbaragli",
            "Gaia Realini"
          ],
        }
      },
    ],

    alias: {
      "Gennadij Michajlov": ["Guennadi Mikhailov", "Gennady Mikhaylov", "Mikhailov", "Mikhaylov"],
      "Antonio Cruz": ["Tony Cruz"],
      "Evgenij Petrov": ["Evgeni Petrov", "Yevgeni Petrov"],
      "Serhij Ušakov": ["Sergei Outschakov", "Ushakov", "Uschakov"],
      "Gerolsteiner": ["Team Gerolsteiner"],
      "Polti": ["Team Polti"],
      "Liquigas": ["Liquigas-Pata"],
      "Française des Jeux": ["FDJ", "La Française des Jeux", "FDJeux"],
      "CCC": ["CCC Polsat", "CCC Sprandi", "CCC Sprandi Polkowice", "CCC Polsat Polkowice"],
      "GB-MG Maglificio": ["GB-MG", "GB", "MG", "MG Maglificio", "MG-Technogym", "MG Boys"],
      "Diquigiovanni": ["Androni", "Androni Giocattoli", "Serramenti Diquigiovanni", "Diquigiovanni-Androni"],
      "Miche": ["Miche-Guerciotti"],
      "Meridiana": ["Meridiana-Kamen"],
      "Kuwait-Cartucho": ["Kuwait", "Kuwait-Cartucho.es"],
      "Sovac": ["Sovac-Natura4Ever", "Natura4Ever"],
      "Work Service": ["Work Service Vitalcare", "Work Service Vitalcare Vega"],
      "Thomas Gloag": ["Tom Gloag", "Gloag"],
      "Jaroslav Popovyč": ["Popovych", "Yaroslav Popovych"],
      "Vasil' Kiryenka": ["Kiryienka", "Vasil Kiryienka"],
      "Serhij Hončar": ["Gontchar", "Gonchar", "Honchar"],
      "Miguel Ángel Martín Perdiguero": ["Perdiguero"],
      "Gustavo César Veloso": ["Veloso"],
      "Luis León Sánchez": ["Sánchez", "Luis Leon Sanchez"],
      "Robert Millar": ["Philippa York", "York"],
      "Chloe Dygert": ["Chloe Dygert Owen"],
      "Maksim Iglinskij": ["Iglinsky", "Maxim Iglinsky"],
      "Kimberley Le Court": ["Le Court Pienaar", "Kimberley Le Court Pienaar"],
      "Jean Engels": ["Jan Engels"],
      "Maurice Raes": ["Maurits Raes"],
      "Maurits Moritz": ["Maurice Moritz"],
      "Alberic Schotte": ["Briek Schotte"],
      "Coryn Rivera": ["Coryn Labecki", "Labecki"],
      "Chantal Blaak": ["Chantal van den Broek-Blaak", "Van den Broek-Blaak", "Van den Broek"],
      "Daniel Martin": ["Dan Martin"],
      "Joaquim Rodríguez": ["Purito", "Purito Rodriguez"],
      "Gianbattista Baronchelli": ["Giambattista Baronchelli", "Gibì Baronchelli"],
      "José Manuel Fuente": ["Fuente"],
      "Luis Herrera": ["Lucho Herrera"],
      "Erich Mächler": ["Maechler"],
      "Zul'fija Zabirova": ["Zulfiya Zabirova", "Zulfia Zabirova"],
      "Aleksandr Vinokurov": ["Vinokourov", "Alexandre Vinokourov"],
      "Arie den Hartog": ["Hartog"],
      "Gustaaf Deloor": ["Gustave Deloor"],
      "Alex Zülle": ["Zuelle"],
      "Chris Froome": ["Christopher Froome"],
      "Eddy Merckx": ["Merks", "Mercks", "Merx", "Eddy Merx"],
      "Evgenij Berzin": ["Eugeni Berzin", "Evgeni Berzin"],
      "Denis Menchov": ["Menshov", "Men'šov", "Mensov"],
      "Tao Geoghegan Hart": ["Geoghegan", "Tao Hart"],
      "Svetlana Bubnenkova": ["Stolbova", "Svetlana Stolbova"],
      "Claudia Häusler": ["Lichtenberg", "Claudia Lichtenberg", "Haeusler"],
      "Nicole Brändli": ["Braendli"],
      "Magnus Bäckstedt": ["Baeckstedt"],
      "Elizabeth Deignan": ["Armitstead", "Lizzie Deignan", "Lizzie Armitstead", "Elizabeth Armitstead"],
      "Cyrille Van Hauwaert": ["Van Hauwert"],
      "Gilbert Duclos-Lassalle": ["Duclos"],
      "Andrei Tchmil": ["Cmil", "Andrej Cmil", "Andrei Tschmil"],
      "Gösta Pettersson": ["Peterson", "Petterson"],
      "Pauline Ferrand-Prévot": ["Ferrand"],
      "Johan De Muynck": ["Demuynck"],
      "Alfonso Calzolari": ["Fonso Calzolari"],
      "San Marino": ["Città di San Marino", "Repubblica di San Marino"],
      "Durazzo": ["Durres", "Durrës"],
      "Monte Carlo": ["Monaco", "Principato di Monaco"],
      "Città del Vaticano": ["Vaticano", "Il Vaticano"],
      "Nizza": ["Nice"],
      "Atene": ["Athina", "Athens"],
      "Gerusalemme": ["Jerusalem"],
      "Groningen": ["Groninga"],
      "Nessebar": ["Nesebar", "Nesebăr"],
      "Lubiana": ["Ljubljana"],
    },

    // Risposta con una nazione alla domanda sulle città: "Serve una città".
    // (San Marino e Monaco valgono come città e sono tra le risposte.)
    nazioni: [
      "Italia", "Albania", "Austria", "Belgio", "Bulgaria", "Cipro",
      "Croazia", "Danimarca", "Francia", "Germania", "Grecia", "Inghilterra",
      "Irlanda", "Irlanda del Nord", "Israele", "Jugoslavia", "Lussemburgo", "Olanda",
      "Paesi Bassi", "Gran Bretagna", "Regno Unito", "Repubblica Ceca", "Scozia", "Slovacchia",
      "Slovenia", "Spagna", "Svizzera", "Turchia", "Ungheria", "Polonia",
      "Portogallo", "Norvegia", "Svezia", "Finlandia", "Romania", "Serbia",
      "Montenegro", "Bosnia", "Malta", "Andorra", "Liechtenstein", "Russia",
      "Qatar", "Emirati Arabi", "Giappone", "Stati Uniti", "America", "Canada",
      "Australia", "Argentina", "Colombia",
    ]
  };

  if (typeof module !== "undefined") module.exports = DATI;
  else root.DATI = DATI;
})(this);
