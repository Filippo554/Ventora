// I Mondi: a door on the title screen straight into any of the little worlds of the valley, without finishing the story
// first. They live in a save of their own (slot 4), which starts with sword, shield and bow, ten hearts and the valley already
// safe; the three ordinary adventures are never touched. Each card leads to whoever keeps that world, who opens it as always.
import { wait } from './flute.js';

export const SLOT = 4;
const V0 = (n) => [n.pos.x, n.pos.z];
// id, name, what it is, the flag that says it is done, hour of the day, who to stand in front of, what to do
export const MONDI = [
  { id: 'officina', nome: 'L\'Officina delle Baracche', t: 'Costruisci un veicolo pezzo per pezzo e portalo in cima alla collina', fine: 'officinaFine', ora: 0.6, chi: (g) => g.officina.bru, fa: async (g) => { await g.officina.talk(); if (g.level === g.overworld && g.save.flags.brugola) g.officina.enter(); } },
  { id: 'polvere', nome: 'Mille Anni di Polvere', t: 'In groppa a un\'elefantessa che ha dimenticato un nome, con la proboscide lavi sei ricordi fino a farli brillare: un tram, una giostra, la Luna. E poi rivedi tutto, veloce', fine: 'polvereFine', ora: 0.45, chi: (g) => g.polvere.npc, fa: async (g) => { await g.polvere.talk(); if (g.level === g.overworld && g.save.flags.polvere && !g.transitioning) g.polvere.enter(); } },
  { id: 'freccia', nome: 'Una Freccia Sola', t: 'La pioggia si è fermata a mezz\'aria. Un colpo d\'arco solo, guidato con gli occhi tra le gocce, accende ogni lampione del borgo. E poi lo rivedi tutto, in un\'unica ripresa', fine: 'frecciaFine', ora: 0.8, chi: (g) => g.freccia.npc, fa: async (g) => { await g.freccia.talk(); if (g.level === g.overworld && g.save.flags.freccia && !g.transitioning) g.freccia.enter(); } },
  { id: 'drago', nome: 'Il Drago e le Stelle Spente', t: 'In groppa a un drago di carbone: agganci otto luci, lasci, e ogni colpo cade a tempo e suona la sua nota. Lassù dormono cinque animali fatti di stelle', fine: 'dragoFine', ora: 0.82, chi: (g) => g.drago.npc, fa: async (g) => { await g.drago.talk(); if (g.level === g.overworld && g.save.flags.drago && !g.transitioning) g.drago.enter(); } },
  { id: 'scacchi', nome: 'La Partita del Giovedì', t: 'Una scacchiera lasciata a metà da quarant\'anni, e la polvere che si è svegliata: vedi ogni colpo prima che arrivi, e lo mandi altrove', fine: 'scacchiFine', ora: 0.44, chi: (g) => g.scacchi.npc, fa: async (g) => { await g.scacchi.talk(); if (g.level === g.overworld && g.save.flags.scacchi && !g.transitioning) g.scacchi.enter(); } },
  { id: 'cortile', nome: 'La Coppa del Cortile', t: 'Calcio tre contro tre: sponde, gol al volo, tiri pazzi, replay e due radiocronisti. Da soli o in due', fine: 'cortileFine', ora: 0.42, chi: (g) => g.cortile.npc, fa: async (g) => { await g.cortile.talk(); if (g.level === g.overworld && g.save.flags.cortile && !g.transitioning) g.cortile.enter(); } },
  { id: 'ponte', nome: 'Il Ponte Muto', t: 'Due popoli, due alfabeti e nessuno che traduca: guarda, indovina i segni, e porta le frasi dall\'altra parte', fine: 'ponteFine', ora: 0.45, chi: (g) => g.ponte.npc, fa: async (g) => { await g.ponte.talk(); if (g.level === g.overworld && g.save.flags.ponte && !g.transitioning) g.ponte.enter(); } },
  { id: 'strappo', nome: 'Il Cielo Strappato', t: 'Il cielo è di stoffa e si è scucito: un aquilone fa da ago, e tu lo ricuci col filo d\'oro, punto per punto', fine: 'strappoFine', ora: 0.4, chi: (g) => g.strappo.npc, fa: async (g) => { await g.strappo.talk(); if (g.level === g.overworld && g.save.flags.strappo && !g.transitioning) g.strappo.enter(); } },
  { id: 'grinza', nome: 'La Lettera Piegata', t: 'Un mondo disegnato sulle due facce di un foglio: pieghi la carta col mouse, e le strade lontane si toccano', fine: 'grinzaFine', ora: 0.45, chi: (g) => g.grinza.npc, fa: async (g) => { await g.grinza.talk(); if (g.level === g.overworld && g.save.flags.grinza && !g.transitioning) g.grinza.enter(); } },
  { id: 'carillon', nome: 'Il Carillon', t: 'Un giro dura dodici secondi, poi una statuina rifà tutto quello che hai fatto: la compagnia sei tu, sei volte', fine: 'carillonFine', ora: 0.4, chi: (g) => g.carillon.npc, fa: async (g) => { await g.carillon.talk(); if (g.level === g.overworld && g.save.flags.carillon && !g.transitioning) g.carillon.enter(); } },
  { id: 'vespera', nome: 'Il Faro di Vespera', t: 'La luce la muovi tu: le navi nella notte vanno dove va il fascio, e chi tiene il faro non può guardarlo', fine: 'vesperaFine', ora: 0.36, chi: (g) => g.vespera.npc, fa: async (g) => { await g.vespera.talk(); if (g.level === g.overworld && g.save.flags.vespera && !g.transitioning) g.vespera.enter(); } },
  { id: 'corda', nome: 'In Due sulla Corda', t: 'Una parete da salire mano dopo mano, sopra le nuvole, legati a un geco che ha paura dell\'altezza', fine: 'cordaFine', ora: 0.36, chi: (g) => g.corda.npc, fa: async (g) => { await g.corda.talk(); if (g.level === g.overworld && g.save.flags.corda && !g.transitioning) g.corda.enter(); } },
  { id: 'crepe', nome: 'La Bottega delle Crepe', t: 'Un tornio, sei smalti e un forno: i vasi che fai con le mani restano nella valle, crepe comprese', fine: 'crepeFine', ora: 0.42, chi: (g) => g.crepe.npc, fa: async (g) => { await g.crepe.talk(); if (g.level === g.overworld && g.save.flags.crepe && !g.transitioning) g.crepe.enter(); } },
  { id: 'gregge', nome: 'Il Gregge di Nuvole', t: 'Quaranta pecore di nuvola, un cane e i pascoli sopra il cielo: riportale a chi non riesce a dormire', fine: 'greggeFine', ora: 0.33, chi: (g) => g.gregge.npc, fa: async (g) => { await g.gregge.talk(); if (g.level === g.overworld && g.save.flags.gregge && !g.transitioning) g.gregge.enter(); } },
  { id: 'barchetta', nome: 'La Barchetta di Carta', t: 'Una pala, un fiume asciutto e acqua vera: scavi la strada, e dove passa la terra rifiorisce', fine: 'barchettaFine', ora: 0.4, chi: (g) => g.barchetta.npc, fa: async (g) => { await g.barchetta.talk(); if (g.level === g.overworld && g.save.flags.barchetta && !g.transitioning) g.barchetta.enter(); } },
  { id: 'fila', nome: 'La Lunga Fila', t: 'Cammini e le tessere si alzano dietro di te: poi dai la spinta alla prima, e guardi cadere una casa intera', fine: 'filaFine', ora: 0.42, chi: (g) => g.fila.npc, fa: async (g) => { await g.fila.talk(); if (g.level === g.overworld && g.save.flags.fila && !g.transitioning) g.fila.enter(); } },
  { id: 'mazzo', nome: 'Il Mazzo dei Venti', t: 'Un gioco di carte in cima a un mulino: quattro posti, cinque turni, e il vento che le porta via', fine: 'mazzoFine', ora: 0.42, chi: (g) => g.mazzo.npc, fa: async (g) => { await g.mazzo.talk(); if (g.level === g.overworld && g.save.flags.mazzo && !g.transitioning) g.mazzo.enter(); } },
  { id: 'stormo', nome: 'La Grande Traversata', t: 'In volo sulla groppa di una vecchia gru: lo stormo è il tuo corpo, largo o stretto', fine: 'stormoFine', ora: 0.3, chi: (g) => g.stormo.npc, fa: async (g) => { await g.stormo.talk(); if (g.level === g.overworld && g.save.flags.stormo && !g.transitioning) g.stormo.enter(); } },
  { id: 'traslochi', nome: 'Le Cinque Case', t: 'Scatoloni da aprire: ogni cosa al suo posto canta, e racconta di chi era', fine: 'traslochiFine', ora: 0.42, chi: (g) => g.traslochi.npc, fa: async (g) => { await g.traslochi.talk(); if (g.level === g.overworld && g.save.flags.traslochi && !g.transitioning) g.traslochi.enter(); } },
  { id: 'cuscini', nome: 'Il Gran Torneo dei Cuscini', t: 'Duelli a cuscinate: leggi la mossa, scansati, metti tutti a nanna', fine: 'cusciniFine', ora: 0.9, chi: (g) => g.cuscini.npc, fa: async (g) => { await g.cuscini.talk(); if (g.level === g.overworld && g.save.flags.cuscini && !g.transitioning) g.cuscini.enter(); } },
  { id: 'seta', nome: 'La Via della Seta', t: 'Srotola la strada fino alla festa dove arrivano tutti', fine: 'setaFine', ora: 0.7, chi: (g) => g.seta.npc, fa: async (g) => { await g.seta.talk(); if (g.level === g.overworld && g.save.flags.seta && !g.transitioning) g.seta.enter(); } },
  { id: 'alba', nome: 'Chi ha rubato l\'Alba', t: 'Un giallo sopra le nuvole: lente, bugie e filo rosso', fine: 'albaFine', ora: 0.94, chi: (g) => g.alba.npc, fa: async (g) => { await g.alba.talk(); if (g.level === g.overworld && g.save.flags.alba && !g.transitioning) g.alba.enter(); } },
  { id: 'tasca', nome: 'La Valle in Tasca', t: 'Costruisci una valle, tessera dopo tessera, per chi l\'ha persa', fine: 'tascaFine', ora: 0.6, chi: (g) => g.tasca.npc, fa: async (g) => { await g.tasca.talk(); if (g.level === g.overworld && g.save.flags.tasca && !g.transitioning) g.tasca.enter(); } },
  { id: 'golf', nome: 'Le Nove Buche', t: 'Minigolf nella valle in miniatura, da soli o in due', fine: 'golfFine', ora: 0.62, chi: (g) => g.golf.npc, fa: async (g) => { await g.golf.talk(); if (g.level === g.overworld && g.save.flags.golf && !g.transitioning) g.golf.enter(); } },
  { id: 'cena', nome: 'La Cena dei Cattivi', t: 'I mostri battuti vengono a cena: si cucina, anche in due', fine: 'cenaFine', ora: 0.8, chi: (g) => g.cena.npc, fa: async (g) => { await g.cena.talk(); if (g.level === g.overworld && g.save.flags.cena && !g.transitioning) g.cena.enter(); } },
  { id: 'guardia', nome: 'La Guardia dei Sogni', t: 'Giocattoli contro brutti sogni, sulla coperta di Pia', fine: 'guardiaFine', ora: 0.8, chi: (g) => g.guardia.npc, fa: async (g) => { await g.guardia.talk(); if (g.level === g.overworld && g.save.flags.guardia && !g.transitioning) g.guardia.enter(); } },
  { id: 'flipper', nome: 'Il Flipper del Temporale', t: 'Un temporale vero chiuso in un flipper del 1958, e tu dentro la biglia', fine: 'flipperFine', ora: 0.79, chi: (g) => g.flipper.npc, fa: async (g) => { await g.flipper.talk(); if (g.level === g.overworld && g.save.flags.flipper) g.flipper.enter(); } },
  { id: 'minuto', nome: 'L\'Ultimo Minuto', t: 'Un ballo dentro una palla di neve, sessanta secondi da riavvolgere a mano', fine: 'minutoFine', ora: 0.8, chi: (g) => g.minuto.npc, fa: async (g) => { await g.minuto.talk(); if (g.level === g.overworld && g.save.flags.lancetta) g.minuto.enter(); } },
  { id: 'timidi', nome: 'Il Fiume dei Timidi', t: 'Un safari fotografico in mezza noce, tra creature che si nascondono', fine: 'timidiFine', ora: 0.36, chi: (g) => g.timidi.npc, fa: async (g) => { await g.timidi.talk(); if (g.level === g.overworld && g.save.flags.fotocamera) g.timidi.enter(); } },
  { id: 'torta', nome: 'Il Compleanno del Gigante', t: 'Una torta grande come una collina, da scavare col cucchiaio', fine: 'tortaFine', ora: 0.42, chi: (g) => g.torta.npc, fa: async (g) => { await g.torta.talk(); if (g.level === g.overworld && g.save.flags.cucchiaio) g.torta.enter(); } },
  { id: 'grotta', nome: 'La Grotta che Ascolta', t: 'Buio totale: si vede solo dove arriva il suono', fine: 'grottaFine', ora: 0.72, chi: (g) => g.grotta.npc, fa: async (g) => { await g.grotta.talk(); if (g.level === g.overworld && g.save.flags.diapason) g.grotta.enter(); } },
  { id: 'vicolo', nome: 'Nove Vite', t: 'Una notte da gatto, nove dispetti, tre vicini', fine: 'vicoloFine', ora: 0.8, chi: (g) => g.vicolo.npc, fa: async (g) => { await g.vicolo.talk(); if (g.level === g.overworld && g.save.flags.campanello) g.vicolo.enter(); } },
  { id: 'palazzo', nome: 'Il Palazzo che Mente', t: 'Gira la pagina: se due cose sembrano unite, lo sono', fine: 'palazzoFine', ora: 0.7, chi: (g) => g.palazzo.npc, fa: async (g) => { await g.palazzo.talk(); if (g.level === g.overworld && g.save.flags.compasso) g.palazzo.enter(); } },
  { id: 'sospeso', nome: 'Il Bosco Sospeso', t: 'Sopra le nuvole si vola appesi a un filo, di campanula in campanula', fine: 'sospesoFine', ora: 0.3, chi: (g) => g.sospeso.npc, fa: async (g) => { await g.sospeso.talk(); if (g.level === g.overworld && g.save.flags.filo) g.sospeso.enter(); } },
  { id: 'discesa', nome: 'La Grande Discesa', t: 'Una tavola, otto lettere da lanciare al volo e una valanga alle spalle', fine: 'discesaFine', ora: 0.45, chi: (g) => g.discesa.npc, fa: async (g) => { await g.discesa.talk(); if (g.level === g.overworld && g.save.flags.bernarda) g.discesa.enter(); } },
  { id: 'citta', nome: 'La Città Senza Porte', t: 'Un gesso con due punte: disegna due porte, entra da una, esci dall\'altra', fine: 'cittaFine', ora: 0.68, chi: (g) => g.citta.comp, fa: async (g) => { await g.citta.talk(); if (g.level === g.overworld && g.save.flags.compasso) g.citta.enter(); } },
  { id: 'lana', nome: 'Il Paese di Lana', t: 'Fai rotolare il gomitolo: raccoglie bottoni, poi pecore, poi case', fine: 'lanaFine', ora: 0.68, chi: (g) => g.gomitolo.topE, fa: async (g) => { await g.gomitolo.talk(); if (g.level === g.overworld) await g.gomitolo.enter(); } },
  { id: 'ghiande', nome: 'Il Popolo delle Ghiande', t: 'Un fischio, un buon braccio e sessanta ghiande', fine: 'ghiandeFine', ora: 0.45, chi: (g) => g.ghiande.cocE, fa: async (g) => { await g.ghiande.talk(); if (g.level === g.overworld) await g.ghiande.enter(); } },
  { id: 'hotel', nome: 'Il Grand Hotel Penombra', t: 'Una casa di bambole, nove stanze e troppi ospiti', fine: 'hotelFine', ora: 0.7, chi: (g) => g.hotel.ambE, fa: (g) => g.hotel.talk() },
  { id: 'zucche', nome: 'Il Gran Premio delle Zucche', t: 'Kart per uno o per due, e una lumaca con molta fretta', fine: 'zuccheFine', ora: 0.42, chi: (g) => g.zucche.ruz, fa: (g) => g.zucche.talk() },
  { id: 'fuochi', nome: 'La Notte dei Fuochi', t: 'Componi lo spettacolo, poi alza gli occhi', fine: 'fuochiFine', ora: 0.86, chi: (g) => g.fuochi.mic, fa: (g) => g.fuochi.talk() },
  { id: 'giostre', nome: 'Il Luna Park spento', t: 'Autoscontri, montagne russe, specchi che mentono', fine: 'giostreFine', ora: 0.79, chi: (g) => g.giostre.gir, fa: (g) => g.giostre.talk() },
  { id: 'occhio', nome: 'Il Museo del Colpo d\'Occhio', t: 'Le cose sono grandi quanto ti sembrano', fine: 'occhioFine', ora: 0.42, chi: (g) => g.occhio.pal, fa: (g) => g.occhio.talk() },
  { id: 'treno', nome: 'Il Treno delle Cose Perdute', t: 'Di corsa sui tetti, fino alle stelle', fine: 'trenoFine', ora: 0.78, chi: (g) => g.treno.adele, fa: (g) => g.treno.talk() },
  { id: 'organo', nome: 'Il Grande Organo', t: 'Un mondo che si muove a tempo di musica', fine: 'organoFine', ora: 0.62, chi: (g) => g.organo.cel, fa: (g) => g.organo.talk() },
  { id: 'tela', nome: 'La Tela Bianca', t: 'È tutto bianco, finché non lo dipingi', fine: 'telaFine', ora: 0.4, chi: (g) => g.tela.iride, fa: (g) => g.tela.talk() },
  { id: 'lune', nome: 'L\'Orto delle Lune', t: 'Mondi rotondi, e il giù che gira con te', fine: 'luneFine', ora: 0.76, chi: (g) => g.lune.nonna, fa: (g) => g.lune.talk() },
  { id: 'gigante', nome: 'Il Gigante nel sonno', t: 'Una montagna che cammina, da scalare', fine: 'giganteFine', ora: 0.4, chi: (g) => g.gigante.nives, fa: (g) => g.gigante.talk() },
  { id: 'teatro', nome: 'Il Teatro delle Ombre', t: 'Sagome di carta e una lanterna', fine: 'teatroFine', ora: 0.77, chi: (g) => g.teatro.fosco, fa: (g) => g.teatro.talk() },
  { id: 'libro', nome: 'Il Libro delle Parole', t: 'Cambi una parola, cambia il mondo', fine: 'libroFine', ora: 0.4, chi: (g) => g.libro.ottavia, fa: (g) => g.libro.talk() },
  { id: 'ora', nome: 'L\'Ora Zero', t: 'Dentro l\'orologio, il tempo torna indietro', fine: 'oraFine', ora: 0.99, dove: (g) => [g.ora.door.x, g.ora.door.z], fa: (g) => { g.save.flags.tredici = true; return g.ora.enter(); } },
  { id: 'erba', nome: 'Il Regno nell\'Erba', t: 'Arin è alto come una formica', fine: 'erbaFine', ora: 0.4, dove: (g) => g.meadow.C, fa: (g) => g.meadow.shrink() },
  { id: 'deserto', nome: 'Il Mare di Sabbia', t: 'Dune da scivolare e un tempio sepolto', fine: 'sabbiaFine', ora: 0.45, chi: (g) => g.desert.guide, fa: (g) => g.desert.valleyTalk(g.desert.guide) },
  { id: 'miniera', nome: 'La Miniera di Monte Brace', t: 'Una corsa in carrello tra i cristalli', ora: 0.45, dove: (g) => { const e = porta(g, 'La miniera'); return V0(e); }, fa: (g) => g.mine.ask() },
  { id: 'torre', nome: 'La Torre degli Echi', t: 'Dodici piani, ogni volta diversi', ora: 0.7, dove: (g) => V0(porta(g, 'Entra nella Torre degli Echi')), fa: (g) => g.tower.ask() },
];
// what each world writes down, so that it can be played again from its first page: its own drawer in the save, and its flags.
// People one has already met stay met, and presents stay given.
export const PAGINE = {
  officina: ['officina', 'officina officinaFine'],
  polvere: ['polvere', 'polvere polvereFine polvereDono polvereStelle polvereSerie'], freccia: ['freccia', 'freccia frecciaFine frecciaDono frecciaStelle frecciaSerie'], drago: ['drago', 'drago dragoFine dragoDono dragoStelle dragoSerie'], scacchi: ['scacchi', 'scacchi scacchiFine scacchiDono scacchiStelle scacchiSerie'], cortile: ['cortile', 'cortile cortileFine cortileStelle cortileSerie'], ponte: ['ponte', 'ponte ponteFine ponteStelle ponteSerie'], strappo: ['strappo', 'strappo strappoFine strappoStelle strappoSerie'], grinza: ['grinza', 'grinza grinzaFine grinzaStelle grinzaSerie'], carillon: ['carillon', 'carillon carillonFine carillonStelle carillonFolla'], vespera: ['vespera', 'vespera vesperaFine vesperaStelle vesperaLunga'], corda: ['corda', 'corda cordaFine cordaStelle cordaAlta'], crepe: ['crepe', 'crepe crepeFine crepeStelle crepeScaffale'], gregge: ['gregge', 'gregge greggeFine greggeStelle greggeConta'], barchetta: ['barchetta', 'barchetta barchettaFine barchettaStelle'], fila: ['fila', 'fila filaFine filaStelle'], mazzo: ['mazzo', 'mazzo mazzoFine mazzoTutte'], stormo: ['stormo', 'stormo stormoFine stormoStelle'], traslochi: ['traslochi', 'traslochi traslochiFine traslochiStelle'], cuscini: ['colombaia', 'cuscini cusciniFine cusciniStelle'], seta: ['seta', 'seta setaFine setaStelle'], alba: ['alba', 'alba albaFine albaStelle'], tasca: ['tasca', 'tasca tascaFine tascaStelle'], golf: ['golf', 'golf golfFine golfStelle'], cena: ['cena', 'cena cenaFine cenaStelle'], guardia: ['guardia', 'guardia guardiaFine guardiaStelle'], flipper: ['flipper', 'flipper flipperFine flipperMilione'], minuto: ['minuto', 'lancetta minutoFine minutoCarte'], timidi: ['timidi', 'fotocamera timidiFine timidiTutte'], torta: ['torta', 'torta tortaFine tortaPrima tortaVoglia'], grotta: ['grotta', 'grotta grottaFine grottaPrimo grottaCoro'], vicolo: ['vicolo', 'vicolo vicoloFine vicoloPrimo vicoloGatti'], palazzo: ['palazzo', 'palazzo palazzoFine palazzoPrimo'], citta: ['citta', 'citta cittaFine'], discesa: ['discesa', 'discesa discesaFine'], sospeso: ['sospeso', 'sospeso sospesoFine sospesoFilo'],
  lana: ['lana', 'lana lanaFine'],
  ghiande: ['ghiande', 'ghiande ghiandeFine'],
  hotel: ['hotel', 'hotel hotelFine hotelCart vCuoco vGem vDiva vConto'], zucche: ['zucche', 'zucche zuccheFine'], giostre: ['giostre', 'giostre giostreFine giostreGettoni giostreRuota brucoTutte specchiNessuno'], occhio: ['occhio', 'occhio occhioFine occhioStelle'], treno: ['treno', 'treno trenoFine'],
  organo: ['organo', 'organo organoFine organoFila organoNote'], tela: ['tela', 'tela telaFine'], lune: ['lune', 'lune luneFine'], gigante: ['gigante', 'gigante giganteFine scosse capreNives'],
  teatro: ['teatro', 'teatro teatroFine stelleTeatro levaOmbre'], libro: ['libro', 'libro libroFine dragoAmico finali frasi parole'], ora: ['ora', 'ora oraFine oraPorta cucu cucuVisto oraCuore rispedito toc'],
  erba: [null, 'erba erbaFine briciola mirtilla damafalce polline0 polline1 polline2 polline3 polline4'], deserto: [null, 'sabbia sabbiaFine surf sabir piramide corno mordisabbia'],
};
// forty doors are many: what kind of evening is it?
export const GENERI = [
  ['tutti', 'Tutti'],
  ['avventura', 'Avventura', 'erba deserto ora libro teatro lune treno gigante tela hotel organo torre ghiande corda vespera'],
  ['corse', 'Corse e voli', 'freccia drago discesa stormo sospeso zucche miniera lana giostre officina treno gigante'],
  ['rompicapo', 'Rompicapo', 'palazzo citta occhio grotta vicolo minuto alba libro ora officina fila barchetta gregge crepe carillon grinza strappo ponte'],
  ['sfide', 'Sfide', 'freccia drago scacchi cortile corda mazzo cuscini golf flipper guardia cena torre organo zucche'],
  ['calma', 'Con calma', 'polvere scacchi vespera crepe gregge fila barchetta traslochi timidi torta tasca fuochi seta lana tela'],
  ['due', 'In due', 'polvere drago scacchi cortile zucche golf tasca cena'],
  ['fare', 'Da finire'],
].map(([id, nome, q]) => ({ id, nome, q: q ? q.split(' ') : null }));
export const minuti = (s) => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, z = (n) => String(n).padStart(2, '0'); return h ? `${h}:${z(m)}:${z(s % 60)}` : `${m}:${z(s % 60)}`; };
const STELLE = ['Arriva in fondo', 'Arriva in fondo senza finire mai i cuori', 'Batti il tuo tempo'];
const stelle = (r) => [0, 1, 2].map((i) => `<em class="${r && r.s & (1 << i) ? 'si' : ''}">★</em>`).join('');
const porta = (g, l) => g.overworld.staticEntities.find((e) => e.interact && e.interact.label === l);

export class Mondi {
  constructor(game) { this.game = game; this.qui = null; }
  // save.mondiR = { id: { n: times finished, best: seconds, s: stars (bits) } }; save.corse = { id: { t, ko, sfida } } while one is being played
  get R() { return (this.game.save.mondiR ||= {}); }
  get corse() { return (this.game.save.corse ||= {}); }
  static conta(S) { return Object.values(S?.mondiR || {}).reduce((n, r) => n + [1, 2, 4].filter((b) => r.s & b).length, 0); }
  ko() { const c = this.on && this.qui && this.corse[this.qui]; if (c) c.ko = (c.ko || 0) + 1; }
  get on() { return this.game._slot === SLOT; }
  html() {
    const S = this.game.readSlot(SLOT), F = S?.flags || {}, R = S?.mondiR || {}, n = MONDI.filter((m) => m.fine && (F[m.fine] || R[m.id])).length, tot = MONDI.filter((m) => m.fine).length, st = Mondi.conta(S);
    return `<p class="slotlead">Scegli e parti. È una partita a sé, già pronta: spada, scudo, arco e dieci cuori. Le tue avventure non cambiano.</p><div class="mondi-f">${GENERI.map((q) => `<button class="mf" data-g="${q.id}">${q.nome}</button>`).join('')}<button class="mf caso" id="b-mcaso">Sorprendimi</button></div><div class="mondi">${MONDI.map((m) => `<button class="mondo" data-m="${m.id}"><img src="assets/mondi/${m.id}.webp" alt="" loading="lazy" width="432" height="243"><b>${m.nome}</b><span>${m.t}</span>${R[m.id] ? `<i class="st">${stelle(R[m.id])}<s>${minuti(R[m.id].best)}</s></i>` : F[m.fine] ? '<i>Completato</i>' : ''}</button>`).join('')}</div><p id="mondi-zero" style="display:none">Qui li hai finiti tutti. Restano le stelle.</p>${S ? `<p class="mondi-fondo">Completati ${n} di ${tot} · ★ ${st} di ${Object.keys(PAGINE).length * 3} <button class="btn small" id="b-mondi0">Ricomincia da capo</button></p>` : ''}`;
  }
  open() {
    const g = this.game; g.ui.openModal('I Mondi', this.html(), (r) => {
      r.querySelectorAll('.mondo').forEach((b) => b.addEventListener('click', () => { g.audio.play('select'); const id = b.dataset.m; if (PAGINE[id] && (g.readSlot(SLOT)?.mondiR || {})[id]) return this.scheda(id); g.ui.hide('menuModal'); this.go(id); }));
      const S = g.readSlot(SLOT), F = S?.flags || {}, R = S?.mondiR || {}, K = S?.corse || {}, fatto = (m) => !!(R[m.id] || F[m.fine]), carte = [...r.querySelectorAll('.mondo')];
      const filtra = (id) => { const G = GENERI.find((q) => q.id === id) || GENERI[0]; this.genere = G.id; let n = 0; r.querySelectorAll('.mf[data-g]').forEach((b) => { b.classList.toggle('si', b.dataset.g === G.id); b.setAttribute('aria-pressed', b.dataset.g === G.id); }); for (const b of carte) { const m = MONDI.find((q) => q.id === b.dataset.m), si = G.q ? G.q.includes(m.id) : G.id === 'fare' ? !!m.fine && !fatto(m) : true; b.style.display = si ? '' : 'none'; b.style.order = G.id === 'fare' && K[m.id]?.t > 0 ? -1 : 0; if (si) n++; } r.querySelector('#mondi-zero').style.display = n ? 'none' : ''; };
      r.querySelectorAll('.mf[data-g]').forEach((b) => b.addEventListener('click', () => { g.audio.play('menu'); filtra(b.dataset.g); })); filtra(this.genere);
      r.querySelector('#b-mcaso').addEventListener('click', () => { const v = carte.filter((b) => b.style.display !== 'none').map((b) => MONDI.find((q) => q.id === b.dataset.m)), nuovi = v.filter((m) => m.fine && !fatto(m)), L = nuovi.length ? nuovi : v.length ? v : MONDI; g.audio.play('select'); g.ui.hide('menuModal'); this.go(L[Math.floor(Math.random() * L.length)].id); });
      const z = r.querySelector('#b-mondi0'); if (z) z.addEventListener('click', () => { if (!z.dataset.ok) { z.dataset.ok = 1; z.textContent = 'Cancello tutto? Premi ancora'; g.audio.play('menu'); return; } g.clearSlot(SLOT); g.audio.play('back'); this.open(); });
    }); document.querySelector('#menuModal .card').classList.add('largo');
  }
  // a world already finished: its stars, its best time, and the way to play it again from the start
  scheda(id) {
    const g = this.game, m = MONDI.find((q) => q.id === id), S = g.readSlot(SLOT), r = S.mondiR[id], c = (S.corse || {})[id], viva = c && !S.flags[m.fine];
    g.ui.openModal(m.nome, `<div class="mondo-s"><img src="assets/mondi/${id}.webp" alt="" width="432" height="243"><div><p class="mondo-t">${minuti(r.best)}<small>il tuo tempo migliore${r.n > 1 ? ` · finito ${r.n} volte` : ''}</small></p><ul>${STELLE.map((t, i) => `<li class="${r.s & (1 << i) ? 'si' : ''}">★ ${t}</li>`).join('')}</ul>
      <div class="mondo-b"><button class="btn" id="b-msfida">Da capo, a tempo</button><button class="btn small" id="b-mentra">${viva ? 'Continua' : 'Entra e basta'}</button><button class="btn small" id="b-mtorna">Gli altri mondi</button></div></div></div>`, (k) => {
      const f = (b, h) => k.querySelector(b).addEventListener('click', () => { g.audio.play('select'); h(); });
      f('#b-msfida', () => { g.ui.hide('menuModal'); this.go(id, true); }); f('#b-mentra', () => { g.ui.hide('menuModal'); this.go(id); }); f('#b-mtorna', () => this.open());
    }); document.querySelector('#menuModal .card').classList.add('largo');
  }
  // back to the first page of one world: nothing else in the save changes
  daCapo(id) { const S = this.game.save, [k, fl] = PAGINE[id]; for (const f of fl.split(' ')) delete S.flags[f]; if (k && S[k]) { const rec = S[k].rec; delete S[k]; if (rec && id === 'giostre') S[k] = { acc: {}, rec, gett: [] }; } this.corse[id] = { t: 0, ko: 0, sfida: true }; }
  // the last page: the stars earned, and a card that says so
  arrivo(id) {
    const g = this.game, m = MONDI.find((q) => q.id === id), c = this.corse[id], v = this.R[id], r = (this.R[id] = { n: (v?.n || 0) + 1, best: v ? Math.min(v.best, c.t) : c.t, s: v?.s || 0 }), rec = v && c.t < v.best, prima = r.s;
    r.s |= 1 | (c.ko ? 0 : 2) | (rec ? 4 : 0); delete this.corse[id]; const el = document.getElementById('mondo-fine'), nuove = [0, 1, 2].filter((i) => r.s & ~prima & (1 << i));
    el.innerHTML = `<b>${m.nome}</b><div class="gr">${stelle(r)}</div><p>${minuti(c.t)}</p><span>${rec ? `Nuovo record: prima era ${minuti(v.best)}` : v ? `Il tuo record resta ${minuti(v.best)}` : 'Primo tempo registrato'}</span>${nuove.map((i) => `<small>★ ${STELLE[i]}</small>`).join('')}`; el.classList.remove('su'); void el.offsetWidth; el.classList.add('su'); clearTimeout(this.elT); this.elT = setTimeout(() => el.classList.remove('su'), 9000);
    g.audio.play('fanfare'); g.saveGame();
  }
  tempo(c) { const el = document.getElementById('mondo-tempo'), t = c && c.sfida ? minuti(c.t) : ''; if (t === this.scritto) return; this.scritto = t; el.textContent = t; el.classList.toggle('su', !!t); const b = c && this.R[this.qui]?.best; el.classList.toggle('tardi', !!(b && c.t > b)); }
  // the first time: a valley already saved, and what is needed to go anywhere
  seme(S) {
    Object.assign(S.items, { sword: true, shield: true, bow: true, flute: true }); Object.assign(S.songs, { awake: true, sun: true, breeze: true }); S.hp = S.maxHp = 40; S.arrows = 30; S.potions = 1; S.gems = 100;
    Object.assign(S.flags, { gotGear: true, swordTaken: true, templeOpen: true, bossDead: true, ending: true, cirillo: true, morvathIntro: true, usedSun: true, bowHint: true, mineKey: true }); S.borgo = { done: { torre: true }, stars: {}, on: null, t: 0 }; S.mondi = true; return S;
  }
  async go(id, sfida) {
    const g = this.game, m = MONDI.find((q) => q.id === id); if (!m) return; if (this.on && g.sessionPlayed && g.mode !== 'title') g.saveGame(); g._slot = SLOT; this.qui = null; this.dentro = false; if (await g.reloadFor('mondo:' + id + (sfida ? '!' : ''))) return;
    if (!g.readSlot(SLOT)) { g.album.forget(SLOT); g.save = this.seme(g.freshSave()); } else g.adopt(g.readSlot(SLOT)); const S = g.save; if (sfida && PAGINE[id]) this.daCapo(id); else if (PAGINE[id] && !S.flags[m.fine]) this.corse[id] ||= { t: 0, ko: 0 }; S.objective = ''; S.flags.ending = true; g.overworld.sky.time = m.ora; g.overworld.openSeal(true); g.overworld.greatTree.userData.bloom();
    for (const e of g.overworld.entities) if (e.flag && e.lid) { e.opened = !!S.flags[e.flag]; e.lid.rotation.x = e.opened ? -1.9 : 0; }
    await g.startPlaying('village', true, true); g.overworld.sky.time = m.ora; const n = m.chi && m.chi(g), p = g.player, C = g.overworld.collision; let x, z, yaw;
    if (n) { const a = n.yaw || 0; x = n.pos.x + Math.sin(a) * 1.9; z = n.pos.z + Math.cos(a) * 1.9; yaw = a + Math.PI; } else { [x, z] = m.dove(g); yaw = p.yaw; }
    p.setPos(x, n ? C.heightAt(x, z, n.pos.y + 1.2) : g.overworld.terrain.heightAt(x, z), z, yaw); p.lastSafe.copy(p.pos); g.camRig.snapBehind(p); g.camRig.pivot.copy(p.pos); this.qui = id; g.saveGame(); await wait(500); g.mode = 'play'; await g.ui.fade(false, 700); g.ui.areaTitle(m.nome, m.t); await wait(1500); if (g.mode === 'play' && g.level === g.overworld) await m.fa(g);
  }
  // back in the valley: how to go to another one
  update(dt = 0) { const g = this.game; if (!this.on || !this.qui) { if (this.scritto) this.tempo(null); return; }
    const c = this.corse[this.qui], m = MONDI.find((q) => q.id === this.qui), dentro = g.level !== g.overworld; if (c && dentro && g.mode === 'play' && !g.transitioning) c.t += dt;
    if (c && g.mode === 'play' && !g.transitioning && g.save.flags[m.fine]) this.arrivo(this.qui); this.tempo(dentro && g.mode !== 'title' ? this.corse[this.qui] : null);
    if (g.level !== g.overworld) this.dentro = true; else if (this.dentro && g.mode === 'play' && !g.transitioning) { this.dentro = false; if (!g.save.flags.mondiVisti) { g.save.flags.mondiVisti = true; g.ui.tip('mondi', 'Sei nella valle: puoi girarla quanto vuoi. Per cambiare mondo apri la <b>Pausa</b> e scegli <b>I Mondi</b>.', 12); } } }
}
