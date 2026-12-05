const topics = [
  ['öffentliche Verkehrsmittel', 'Sollten Innenstädte weitgehend autofrei sein?', 'einen Aktionstag zur Mobilität'],
  ['digitales Lernen', 'Sollten Schulen häufiger Onlineunterricht anbieten?', 'einen digitalen Lernabend'],
  ['nachhaltiges Einkaufen', 'Sollten Geschäfte für Einwegverpackungen extra Geld verlangen?', 'eine Tauschbörse'],
  ['Ehrenamt im Stadtteil', 'Sollte ehrenamtliche Arbeit in der Schule stärker gefördert werden?', 'einen Nachbarschaftstag'],
  ['gesunde Gewohnheiten', 'Sollte es in Schulkantinen nur gesunde Gerichte geben?', 'einen Gesundheitstag'],
  ['Reisen mit der Bahn', 'Sollten kurze Flüge seltener angeboten werden?', 'eine Gruppenreise']
];
const germanInterview = [
  ['Wie kommen Sie normalerweise zur Schule oder zur Arbeit?', 'Was gefällt Ihnen an Ihrem Wohnort?', 'Erzählen Sie von einem Ausflug, den Sie gemacht haben.'],
  ['Was lernen Sie gerne?', 'Wo machen Sie Ihre Hausaufgaben?', 'Wer hilft Ihnen bei schwierigen Aufgaben?'],
  ['Wo kaufen Sie am liebsten ein?', 'Was benutzen Sie oft mehrmals?', 'Was haben Sie zuletzt für sich gekauft?'],
  ['Was unternehmen Sie gern mit Freunden?', 'Welche Veranstaltungen gibt es in Ihrer Nähe?', 'Erzählen Sie von einem schönen Tag in Ihrer Stadt.'],
  ['Was essen Sie gern zum Frühstück?', 'Wie entspannen Sie sich am Abend?', 'Welche Sportart macht Ihnen Spaß?'],
  ['Wohin sind Sie zuletzt gereist?', 'Mit wem reisen Sie am liebsten?', 'Welchen Ort möchten Sie einmal besuchen?']
];
const englishTopics = [
  ['people using buses or bicycles to commute', 'Bus', 'Bicycle', [35, 39, 48], [12, 21, 30], 'Cities should make all local public transport free. To what extent do you agree or disagree?'],
  ['students taking in-person or online courses', 'In person', 'Online', [70, 53, 62], [15, 41, 33], 'Some people prefer online courses while others believe learning in a classroom is more effective. Discuss both views and give your opinion.'],
  ['households repairing or replacing broken appliances', 'Repair', 'Replace', [52, 49, 60], [38, 43, 29], 'Many people replace household items that could be repaired. Why does this happen, and what measures could reduce unnecessary waste?'],
  ['residents attending concerts or community workshops', 'Concerts', 'Workshops', [28, 42, 39], [19, 24, 37], 'Local governments often fund cultural events. Do the advantages of this spending outweigh the disadvantages?'],
  ['adults walking or cycling regularly', 'Walking', 'Cycling', [48, 57, 60], [20, 31, 28], 'Some people argue that schools should take more responsibility for students’ health. To what extent do you agree or disagree?'],
  ['visitors travelling by train or by plane', 'Train', 'Plane', [28, 36, 47], [54, 49, 39], 'Travel has become easier and cheaper. Do you think this is mainly a positive or negative development?']
];
const cueCards = [
  ['a journey you took by public transport', 'where you went', 'why you chose that form of transport', 'what happened on the way', 'whether you would make the same choice again'],
  ['a skill you learned online', 'what the skill was', 'where you found the learning materials', 'how often you practised', 'how useful the skill has been'],
  ['something you repaired instead of replacing', 'what the item was', 'why it needed repairing', 'how you fixed it or who helped', 'what you learned from the experience'],
  ['a local event you attended', 'where the event took place', 'what people did there', 'who went with you', 'what made the event memorable'],
  ['a healthy habit you recently started', 'what the habit is', 'why you began it', 'how you fit it into your routine', 'what difference it has made'],
  ['a place you would recommend to a visitor', 'where it is', 'how to get there', 'what visitors can do there', 'why you would recommend it']
];
const telcExperiences = ['ein Buch, das Sie gelesen haben', 'einen Film, den Sie gesehen haben', 'eine Reise, die Sie gemacht haben', 'eine Veranstaltung, die Sie besucht haben', 'ein Sportereignis, das Sie erlebt haben', 'eine wichtige Person aus Ihrem Leben'];
const writingScenarios = [
  ['Ihre Praktikumsstelle ändert kurzfristig den Dienstplan.', 'Frau Keller, Ihrer Teamleiterin', 'Erklären Sie, welche Schicht Sie nicht übernehmen können.', 'Begründen Sie, warum Sie verhindert sind.', 'Schlagen Sie einen Tausch vor.', 'Bitten Sie um eine kurze Rückmeldung.'],
  ['Für einen beruflichen Onlinekurs fehlen Ihnen die Zugangsdaten.', 'Herrn Veit, dem Kursleiter', 'Nennen Sie den gebuchten Kurs.', 'Beschreiben Sie, was beim Anmelden passiert.', 'Bitten Sie um neue Zugangsdaten.', 'Fragen Sie nach den Unterlagen für die erste Stunde.'],
  ['Bei einem Betriebsprojekt zur Abfallvermeidung fehlen geeignete Behälter.', 'Frau Roth, Ihrer Vorgesetzten', 'Beschreiben Sie die aktuelle Situation.', 'Erklären Sie die Folgen für das Team.', 'Machen Sie einen konkreten Lösungsvorschlag.', 'Schlagen Sie einen kurzen Gesprächstermin vor.'],
  ['Ihr Betrieb plant einen Tag für ehrenamtliche Arbeit.', 'Herrn Berg aus der Personalabteilung', 'Erklären Sie, warum Sie teilnehmen möchten.', 'Stellen Sie eine mögliche Aufgabe vor.', 'Nennen Sie die Unterstützung, die Sie benötigen.', 'Fragen Sie nach dem Anmeldeverfahren.'],
  ['Sie können an einer gebuchten Fortbildung nicht teilnehmen.', 'Frau Fuchs aus der Fortbildungsabteilung', 'Entschuldigen Sie sich für die Absage.', 'Schildern Sie den Grund für den Ausfall.', 'Fragen Sie nach einem Ersatztermin.', 'Bieten Sie an, Unterlagen an Ihr Team weiterzugeben.'],
  ['Die Anreise zu einer Tagung wurde umgebucht.', 'Herrn Braun, Ihrem Projektleiter', 'Beschreiben Sie die Änderung der Reise.', 'Erklären Sie, wann Sie nun ankommen.', 'Schlagen Sie eine Lösung für Ihre Abwesenheit vor.', 'Bitten Sie um eine Bestätigung.']
];

const bullets = items => items.map(item => '• '+item).join('\n');
const goetheTalk = topic => 'Kurzvortrag im Seminar\nThema: '+topic+'\n'+bullets([
  'Stellen Sie mehrere Möglichkeiten oder Beispiele vor.',
  'Erläutern Sie die Stärken und Schwächen der Möglichkeiten.',
  'Beschreiben Sie eine Möglichkeit ausführlicher und ziehen Sie ein Fazit.',
  'Beantworten Sie danach eine Rückfrage zum Vortrag.'
]);
const promptNotice = 'Juftlik mashqi. Sherik bilan bajaring yoki yakka holda ikki tomonning fikrlarini mashq qiling.';
export function examTask(format, mode, index, variant, german) {
  const [topic, question, plan] = topics[variant];
  const [scenario, recipient, ...points] = writingScenarios[variant];
  if (format === 'IELTS' && mode === 'Writing') {
    const [subject, first, second, values1, values2, essay] = englishTopics[variant];
    if (index === 1) return {questions:[essay+'\nGive reasons for your answer and include relevant examples.']};
    return {
      questions:['The table shows the percentage of '+subject+' in one city in three different years.\nSummarise the information by selecting and reporting the key features, and make comparisons where relevant.'],
      table:{headers:['Year', first, second], rows:[2010,2015,2025].map((year,i)=>[year,values1[i]+'%',values2[i]+'%'])}
    };
  }
  if (format === 'IELTS' && mode === 'Speaking' && index === 1) {
    const [subject, ...items] = cueCards[variant];
    return {questions:['Describe '+subject+'.\nYou should say:\n'+bullets(items.slice(0,3))+'\nand explain '+items[3]+'.'],prep:60};
  }
  if (format === 'Goethe') {
    if (mode === 'Writing') return {questions:[index===0
      ? 'Schreiben Sie einen Forumsbeitrag zum Thema „'+topic+'“.\n'+bullets(['Vertreten Sie Ihren eigenen Standpunkt.', 'Erklären Sie, warum das Thema heute wichtig ist.', 'Stellen Sie mögliche Alternativen vor.', 'Beurteilen Sie die Vorteile einer Alternative.'])
      : scenario+' Schreiben Sie eine formelle Nachricht an '+recipient+'.\n'+bullets(points)]};
    if (index === 0) return {questions:[goetheTalk(topic),goetheTalk(topics[(variant+2)%topics.length][0])],prep:900,alternatives:true,note:'Ikki mavzudan birini tanlang. 15 daqiqa — butun Speaking modulining rasmiy tayyorgarlik vaqti.'};
    return {questions:[question+'\n'+bullets(['Tauschen Sie Argumente aus und reagieren Sie auf Gegenargumente.', 'Fassen Sie am Ende zusammen, ob und worauf Sie sich einigen konnten.'])],note:promptNotice};
  }
  if (format === 'TELC') {
    if (mode === 'Writing') {
      const tasks=[
        'Anzeige: Das Bildungszentrum Kiesel bietet einen Samstagskurs zu „'+topic+'“ an. Kursbeginn: 10 Uhr. Die Anzeige erwähnt Übungen, aber weder die Kosten noch das benötigte Material.\nSchreiben Sie eine Anfrage an das Bildungszentrum.\n'+bullets(['Beschreiben Sie Ihr Interesse.', 'Fragen Sie nach Dauer und Gebühren.', 'Erklären Sie, welche Vorkenntnisse Sie haben.', 'Fragen Sie nach den Materialien.']),
        'Anzeige: Der Verein Stadtblick verspricht einen begleiteten Workshop zum Thema „'+topic+'“, kleine Gruppen und ausführliche Unterlagen. Vor Ort gab es keine Einführung und kaum Material.\nSchreiben Sie eine Beschwerde an den Verein.\n'+bullets(['Beschreiben Sie Ihre Erwartungen.', 'Berichten Sie, was vor Ort passiert ist.', 'Erklären Sie die Folgen für Sie.', 'Fordern Sie eine passende Lösung.'])
      ];
      return {questions:tasks.map(task=>task+'\nBearbeiten Sie drei Punkte oder zwei Punkte und einen eigenen Aspekt.'),alternatives:true,note:'A yoki B topshiriqdan birini tanlang.'};
    }
    if (index === 0) return {questions:['Berichten Sie über '+telcExperiences[variant]+'.\nErklären Sie, was Ihnen besonders in Erinnerung geblieben ist und warum. Beantworten Sie danach Rückfragen Ihrer Partnerin oder Ihres Partners.'],note:'Shaxsiy hikoya uchun 1,5 daqiqa. So‘ng sherik savollar beradi.'};
    if (index === 1) return {questions:['Lesen Sie diesen Impuls: In einem Stadtteil wird über '+topic+' diskutiert. Manche wünschen sich ein größeres Angebot. Andere halten die Kosten für zu hoch und schlagen vor, zuerst eine kleine Lösung zu testen.\nDiskutieren Sie den Text. Vergleichen Sie die Positionen, bringen Sie eigene Erfahrungen ein und reagieren Sie auf Ihren Gesprächspartner.'],prep:1200,note:'20 daqiqa — butun Speaking modulining rasmiy tayyorgarlik vaqti. '+promptNotice};
    return {questions:['Planen Sie gemeinsam '+plan+'. Legen Sie Termin und Ort fest, verteilen Sie die Aufgaben und einigen Sie sich auf einen Plan bei Schwierigkeiten.'],note:promptNotice};
  }
  if (format === 'Multilevel' && german) {
    if (mode === 'Writing') return {questions:[
      'Ein Jugendzentrum bittet um Ideen zum Thema „'+topic+'“. Schreiben Sie einem Freund. Sagen Sie, was Sie von der Idee halten, und machen Sie einen Vorschlag.',
      'Ein Jugendzentrum bittet um Ideen zum Thema „'+topic+'“. Schreiben Sie eine formelle E-Mail an die Leitung. Erklären Sie Ihren Vorschlag, den Nutzen und die benötigte Unterstützung.',
      'Verfassen Sie einen Forumsbeitrag zum Thema „'+topic+'“. Begründen Sie Ihre Meinung und führen Sie Beispiele an.'
    ].slice(index,index+1)};
    if (index === 0) return {questions:germanInterview[variant],seconds:[30,30,30]};
    if (index === 1) return {questions:['Was sehen Sie auf den beiden Bildern?','Welche der beiden Situationen würden Sie bevorzugen? Warum?','Welche Vorteile haben die beiden Möglichkeiten?'],seconds:[45,30,30]};
    if (index === 2) return {questions:['Thema: '+topic+'\nWelche Bedeutung hat dieses Thema für Ihre Umgebung?\nWelche Chancen und Schwierigkeiten sehen Sie?\nWelche Maßnahme wäre aus Ihrer Sicht sinnvoll?'],prep:60};
    return {questions:[question+'\nErläutern Sie Argumente dafür und dagegen und begründen Sie Ihre Meinung.'],prep:60};
  }
  return null;
}
