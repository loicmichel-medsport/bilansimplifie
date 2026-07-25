/* types.js — Générateur simplifié : Consultation générale + Traumatologie uniquement.
   Les types traumato ont `simple: true` → les sections Antécédents et Traitements
   sont masquées et retirées du compte rendu.
   Chaque champ : { id, label, type, options?, suffix?, placeholder? }
   Types de champ : 'date', 'number', 'text', 'select', 'radio', 'oui-non', 'multicheck'
*/

// Champs communs à tous les traumatismes
var TRAUMA_BASE = [
  { id: 'cote', label: 'Côté', type: 'radio', options: ['Droit', 'Gauche', 'Bilatéral'] },
  { id: 'date_trauma', label: 'Date du trauma', type: 'date', default: 'today' },
  { id: 'circonstances', label: 'Circonstances', type: 'text', placeholder: 'Sport, geste, contexte…' }
];

// Champs communs après le mécanisme
var TRAUMA_SIGNES = [
  { id: 'craquement', label: 'Craquement audible', type: 'oui-non' },
  { id: 'oedeme', label: 'Œdème / gonflement', type: 'select', options: ['Non', 'Immédiat', 'Différé'] },
  { id: 'hematome', label: 'Hématome / ecchymose', type: 'oui-non' },
  { id: 'impotence', label: 'Impotence fonctionnelle', type: 'select', options: ['Non', 'Partielle', 'Totale'] },
  { id: 'appui', label: 'Appui possible', type: 'select', options: ['Immédiat', 'Possible mais douloureux', 'Impossible'] },
  { id: 'instabilite', label: 'Instabilité / dérobement', type: 'oui-non' },
  { id: 'eva', label: 'Douleur (EVA)', type: 'number', suffix: '/10' },
  { id: 'examens', label: 'Examens déjà réalisés', type: 'text', placeholder: 'Radio, écho, IRM…' }
];

function traumaType(id, label, motif, mecanismeOptions) {
  return {
    id: id,
    label: label,
    group: 'Traumatologie',
    simple: true,
    defaultMotif: motif,
    freeLabel: 'Complément d\'anamnèse / examen clinique',
    fields: TRAUMA_BASE.concat([
      { id: 'mecanisme', label: 'Mécanisme', type: 'select', options: mecanismeOptions }
    ]).concat(TRAUMA_SIGNES)
  };
}

window.CONSULTATION_TYPES = [
  {
    id: 'general',
    label: 'Consultation générale',
    group: 'Général',
    freeLabel: 'Histoire de la maladie / anamnèse',
    fields: []
  },

  traumaType('trauma-cheville', 'Trauma — Cheville', 'Traumatisme de la cheville', [
    'Inversion (varus)', 'Éversion (valgus)', 'Torsion', 'Choc direct',
    'Hyperflexion plantaire', 'Hyperflexion dorsale', 'Autre'
  ]),

  traumaType('trauma-genou', 'Trauma — Genou', 'Traumatisme du genou', [
    'Torsion / pivot', 'Valgus', 'Varus', 'Hyperextension',
    'Choc direct (tableau de bord)', 'Hyperflexion', 'Réception de saut', 'Autre'
  ]),

  traumaType('trauma-epaule', 'Trauma — Épaule', 'Traumatisme de l\'épaule', [
    'Chute sur le moignon', 'Chute bras en abduction-rotation externe',
    'Choc direct', 'Mouvement d\'armer contré', 'Traction', 'Autre'
  ]),

  {
    id: 'trauma-autre',
    label: 'Trauma — Autre localisation',
    group: 'Traumatologie',
    simple: true,
    defaultMotif: 'Traumatisme',
    freeLabel: 'Complément d\'anamnèse / examen clinique',
    fields: [
      { id: 'localisation', label: 'Localisation', type: 'text', placeholder: 'Poignet, doigt, hanche…' }
    ].concat(TRAUMA_BASE.filter(function (f) { return f.id !== 'cote'; }))
     .concat([
       { id: 'cote', label: 'Côté', type: 'radio', options: ['Droit', 'Gauche', 'Bilatéral', 'Sans objet'] },
       { id: 'mecanisme', label: 'Mécanisme', type: 'text', placeholder: 'Décrire le mécanisme…' }
     ]).concat(TRAUMA_SIGNES.filter(function (f) { return f.id !== 'appui'; }))
  },

  {
    id: 'trauma-muscle',
    label: 'Trauma — Lésion musculaire',
    group: 'Traumatologie',
    simple: true,
    defaultMotif: 'Lésion musculaire',
    freeLabel: 'Complément d\'anamnèse / examen clinique',
    fields: [
      { id: 'localisation', label: 'Muscle / localisation', type: 'text', placeholder: 'Ischio-jambiers, mollet, quadriceps, adducteurs…' },
      { id: 'cote', label: 'Côté', type: 'radio', options: ['Droit', 'Gauche', 'Bilatéral'] },
      { id: 'date_trauma', label: 'Date du trauma', type: 'date', default: 'today' },
      { id: 'circonstances', label: 'Circonstances / geste', type: 'text', placeholder: 'Sprint, démarrage, shoot, étirement…' },
      { id: 'mecanisme', label: 'Mécanisme', type: 'select', options: ['Étirement / élongation', 'Contraction excentrique', 'Sprint / démarrage', 'Choc direct (contusion)', 'Reprise brutale', 'Autre'] },
      { id: 'claquement', label: 'Sensation de claquement', type: 'oui-non' },
      { id: 'arret_immediat', label: 'Arrêt immédiat de l\'activité', type: 'oui-non' },
      { id: 'hematome', label: 'Hématome / ecchymose', type: 'select', options: ['Non', 'Immédiat', 'Différé'] },
      { id: 'oedeme', label: 'Œdème / tuméfaction', type: 'oui-non' },
      { id: 'encoche', label: 'Encoche / défect palpable', type: 'oui-non' },
      { id: 'impotence', label: 'Impotence fonctionnelle', type: 'select', options: ['Non', 'Partielle', 'Totale'] },
      { id: 'etirement_douloureux', label: 'Étirement passif douloureux', type: 'oui-non' },
      { id: 'contraction_douloureuse', label: 'Contraction résistée douloureuse', type: 'oui-non' },
      { id: 'eva', label: 'Douleur (EVA)', type: 'number', suffix: '/10' },
      { id: 'classification', label: 'Classification (si connue)', type: 'select', options: ['Stade 0', 'Stade 1', 'Stade 2', 'Stade 3', 'Stade 4'] },
      { id: 'examens', label: 'Examens déjà réalisés', type: 'text', placeholder: 'Échographie, IRM…' }
    ]
  },

  {
    id: 'douleur-thoracique-effort',
    label: 'Douleur thoracique d\'effort',
    group: 'Médical',
    simple: true,
    defaultMotif: 'Douleur thoracique d\'effort',
    freeLabel: 'Complément d\'anamnèse / examen clinique',
    fields: [
      { id: 'moment', label: 'Moment de survenue', type: 'select', options: ['En course (à l\'effort)', 'En côte / effort intense', 'À l\'arrêt de l\'effort', 'Au repos post-effort', 'Au ravitaillement'] },
      { id: 'distance', label: 'Distance / temps de course', type: 'text', placeholder: 'Ex : km 32, 4 h de course…' },
      { id: 'conditions', label: 'Conditions', type: 'multicheck', options: ['Chaleur', 'Froid', 'Altitude', 'Déshydratation suspectée', 'Hypoglycémie suspectée'] },
      { id: 'type_douleur', label: 'Type de douleur', type: 'select', options: ['Constrictive / oppression', 'Serrement', 'Brûlure', 'Point de côté', 'Pariétale (respiration/palpation)', 'Atypique'] },
      { id: 'localisation', label: 'Localisation', type: 'select', options: ['Rétrosternale', 'Précordiale', 'Latéro-thoracique', 'Épigastrique', 'Diffuse'] },
      { id: 'irradiation', label: 'Irradiation', type: 'multicheck', options: ['Bras gauche', 'Bras droit', 'Mâchoire', 'Dos', 'Épaules', 'Aucune'] },
      { id: 'regression_arret', label: 'Régression à l\'arrêt de l\'effort', type: 'oui-non' },
      { id: 'signes_associes', label: 'Signes associés', type: 'multicheck', options: ['Dyspnée', 'Palpitations', 'Sueurs', 'Lipothymie / malaise', 'Syncope', 'Nausées', 'Aucun'] },
      { id: 'gravite', label: 'Signes de gravité', type: 'multicheck', options: ['Persistance > 20 min', 'Douleur au repos', 'Syncope', 'Dyspnée aiguë', 'Trouble du rythme perçu', 'Marbrures / choc', 'Cyanose', 'Aucun'] },
      { id: 'constantes', label: 'Constantes', type: 'text', placeholder: 'FC, TA, SpO2, glycémie, T°…' },
      { id: 'eva', label: 'Douleur (EVA)', type: 'number', suffix: '/10' },
      { id: 'fdrcv', label: 'ATCD / FDR cardio-vasculaires connus', type: 'multicheck', options: ['Aucun connu', 'Tabac', 'HTA', 'Dyslipidémie', 'Diabète', 'Hérédité coronarienne', 'ATCD cardiaque'] },
      { id: 'ecg', label: 'ECG (si disponible)', type: 'select', options: ['Non disponible', 'Normal', 'Anomalies ST/T', 'Trouble du rythme'] },
      { id: 'orientation', label: 'Décision / orientation', type: 'multicheck', options: ['Arrêt de la course', 'Repos et surveillance au poste de secours', 'Autorisation de reprise', 'Mise en condition / médicalisation sur place', 'Appel SAMU — Centre 15', 'Évacuation médicalisée (ambulance / héli)', 'Transfert aux urgences'] }
    ]
  },

  {
    id: 'evaluation-rapide',
    label: 'Évaluation rapide (ABCDE)',
    group: 'Médical',
    simple: true,
    defaultMotif: 'Évaluation rapide',
    anamneseHeading: 'Évaluation ABCDE',
    freeLabel: 'Complément / gestes / évolution',
    fields: [
      // A — Airway (voies aériennes)
      { id: 'a_vas', label: 'A — Voies aériennes', type: 'radio', options: ['Libres', 'Menacées (stridor / encombrement)', 'Obstruées'] },
      // B — Breathing (ventilation)
      { id: 'b_resp', label: 'B — Respiration', type: 'radio', options: ['Normale', 'Détresse respiratoire', 'Arrêt respiratoire'] },
      { id: 'b_fr', label: 'B — Fréquence respiratoire', type: 'text', suffix: '/min' },
      { id: 'b_spo2', label: 'B — SpO2', type: 'text', suffix: '%' },
      { id: 'b_signes', label: 'B — Signes', type: 'multicheck', options: ['Aucun', 'Polypnée', 'Bradypnée', 'Tirage', 'Cyanose', 'Sibilants', 'Crépitants', 'Abolition unilatérale'] },
      // C — Circulation
      { id: 'c_etat', label: 'C — Circulation', type: 'radio', options: ['Stable', 'Signes de choc', 'Arrêt circulatoire'] },
      { id: 'c_fc', label: 'C — Fréquence cardiaque', type: 'text', suffix: 'bpm' },
      { id: 'c_ta', label: 'C — Pression artérielle', type: 'text', suffix: 'mmHg' },
      { id: 'c_trc', label: 'C — Temps de recoloration', type: 'radio', options: ['< 3 s', '≥ 3 s'] },
      { id: 'c_signes', label: 'C — Signes', type: 'multicheck', options: ['Aucun', 'Pâleur', 'Marbrures', 'Extrémités froides', 'Pouls filant', 'Hémorragie extériorisée'] },
      // D — Disability (neuro)
      { id: 'd_avpu', label: 'D — Conscience (AVPU)', type: 'radio', options: ['A — Alerte', 'V — réponse à la Voix', 'P — réponse à la Douleur', 'U — Inconsciente'] },
      { id: 'd_gcs', label: 'D — Glasgow', type: 'text', suffix: '/15' },
      { id: 'd_pupilles', label: 'D — Pupilles', type: 'radio', options: ['Symétriques réactives', 'Anisocorie', 'Mydriase', 'Myosis'] },
      { id: 'd_glycemie', label: 'D — Glycémie capillaire', type: 'text', placeholder: 'g/L ou mmol/L' },
      { id: 'd_deficit', label: 'D — Déficit neurologique focal', type: 'oui-non' },
      // E — Exposure (exposition / environnement)
      { id: 'e_temp', label: 'E — Température', type: 'text', suffix: '°C' },
      { id: 'e_env', label: 'E — Exposition / environnement', type: 'multicheck', options: ['Aucun', 'Hyperthermie / coup de chaleur', 'Hypothermie', 'Déshydratation', 'Plaies / lésions cutanées', 'Autre lésion'] },
      // Synthèse
      { id: 'gestes', label: 'Gestes réalisés', type: 'multicheck', options: ['Aucun', 'O2', 'LVA / aspiration', 'Voie veineuse', 'Remplissage', 'Compression / garrot', 'PLS', 'Immobilisation', 'RCP'] },
      { id: 'gravite', label: 'Niveau de gravité', type: 'radio', options: ['P3 — stable', 'P2 — urgent', 'P1 — détresse vitale'] },
      { id: 'orientation', label: 'Orientation / conduite à tenir', type: 'multicheck', options: ['Surveillance au poste de secours', 'Reprise autorisée', 'Médicalisation sur place', 'Appel SAMU — Centre 15', 'Évacuation médicalisée (ambulance / héli)', 'Transfert aux urgences'] }
    ]
  }
];
