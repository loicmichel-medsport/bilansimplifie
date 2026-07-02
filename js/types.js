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
  }
];
