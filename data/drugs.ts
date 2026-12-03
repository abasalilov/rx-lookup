// Mock formulary data for Rx Lookup. Not real coverage information.

export type Tier = 1 | 2 | 3 | 4;

export type Drug = {
  /** URL-friendly slug, e.g. "atorvastatin" */
  id: string;
  /** Display name (brand name for branded drugs) */
  name: string;
  genericName: string;
  drugClass: string;
  tier: Tier;
  requiresPriorAuth: boolean;
  /** One-sentence summary */
  description: string;
};

const drugs: Drug[] = [
  // Tier 1: generics
  {
    id: "lisinopril",
    name: "Lisinopril",
    genericName: "lisinopril",
    drugClass: "ACE inhibitor",
    tier: 1,
    requiresPriorAuth: false,
    description: "Lowers blood pressure and protects the heart and kidneys by relaxing blood vessels.",
  },
  {
    id: "atorvastatin",
    name: "Atorvastatin",
    genericName: "atorvastatin",
    drugClass: "HMG-CoA reductase inhibitor (statin)",
    tier: 1,
    requiresPriorAuth: false,
    description: "Lowers LDL cholesterol to reduce the risk of heart attack and stroke.",
  },
  {
    id: "metformin",
    name: "Metformin",
    genericName: "metformin",
    drugClass: "Biguanide",
    tier: 1,
    requiresPriorAuth: false,
    description: "First-line oral medication that improves blood sugar control in type 2 diabetes.",
  },
  {
    id: "amlodipine",
    name: "Amlodipine",
    genericName: "amlodipine",
    drugClass: "Calcium channel blocker",
    tier: 1,
    requiresPriorAuth: false,
    description: "Treats high blood pressure and chest pain by widening blood vessels.",
  },
  {
    id: "levothyroxine",
    name: "Levothyroxine",
    genericName: "levothyroxine",
    drugClass: "Thyroid hormone",
    tier: 1,
    requiresPriorAuth: false,
    description: "Replaces thyroid hormone in people with hypothyroidism.",
  },
  {
    id: "sertraline",
    name: "Sertraline",
    genericName: "sertraline",
    drugClass: "Selective serotonin reuptake inhibitor (SSRI)",
    tier: 1,
    requiresPriorAuth: false,
    description: "Treats depression, anxiety disorders, and OCD by increasing serotonin activity in the brain.",
  },

  // Tier 2: preferred brands
  {
    id: "eliquis",
    name: "Eliquis",
    genericName: "apixaban",
    drugClass: "Factor Xa inhibitor (anticoagulant)",
    tier: 2,
    requiresPriorAuth: false,
    description: "Prevents blood clots and stroke in patients with atrial fibrillation or a history of DVT/PE.",
  },
  {
    id: "januvia",
    name: "Januvia",
    genericName: "sitagliptin",
    drugClass: "DPP-4 inhibitor",
    tier: 2,
    requiresPriorAuth: false,
    description: "Once-daily oral tablet that helps the body raise insulin after meals in type 2 diabetes.",
  },
  {
    id: "symbicort",
    name: "Symbicort",
    genericName: "budesonide/formoterol",
    drugClass: "Inhaled corticosteroid / long-acting beta agonist",
    tier: 2,
    requiresPriorAuth: false,
    description: "Maintenance inhaler that controls asthma and COPD symptoms by reducing airway inflammation and opening the airways.",
  },
  {
    id: "jardiance",
    name: "Jardiance",
    genericName: "empagliflozin",
    drugClass: "SGLT2 inhibitor",
    tier: 2,
    requiresPriorAuth: true,
    description: "Lowers blood sugar by increasing glucose excretion in urine and reduces cardiovascular risk in type 2 diabetes.",
  },
  {
    id: "xarelto",
    name: "Xarelto",
    genericName: "rivaroxaban",
    drugClass: "Factor Xa inhibitor (anticoagulant)",
    tier: 2,
    requiresPriorAuth: true,
    description: "Once-daily blood thinner used to treat and prevent clots and reduce stroke risk in atrial fibrillation.",
  },

  // Tier 3: non-preferred brands
  {
    id: "ozempic",
    name: "Ozempic",
    genericName: "semaglutide",
    drugClass: "GLP-1 receptor agonist",
    tier: 3,
    requiresPriorAuth: true,
    description: "Weekly injection that improves blood sugar control and lowers cardiovascular risk in type 2 diabetes.",
  },
  {
    id: "mounjaro",
    name: "Mounjaro",
    genericName: "tirzepatide",
    drugClass: "GIP/GLP-1 receptor agonist",
    tier: 3,
    requiresPriorAuth: true,
    description: "Weekly injection that acts on two incretin hormones to lower blood sugar in type 2 diabetes.",
  },
  {
    id: "vyvanse",
    name: "Vyvanse",
    genericName: "lisdexamfetamine",
    drugClass: "CNS stimulant",
    tier: 3,
    requiresPriorAuth: true,
    description: "Long-acting stimulant used to treat ADHD and moderate-to-severe binge eating disorder.",
  },
  {
    id: "entresto",
    name: "Entresto",
    genericName: "sacubitril/valsartan",
    drugClass: "Angiotensin receptor-neprilysin inhibitor (ARNI)",
    tier: 3,
    requiresPriorAuth: false,
    description: "Reduces the risk of hospitalization and death in patients with chronic heart failure.",
  },
  {
    id: "crestor",
    name: "Crestor",
    genericName: "rosuvastatin",
    drugClass: "HMG-CoA reductase inhibitor (statin)",
    tier: 3,
    requiresPriorAuth: false,
    description: "Brand-name statin that lowers LDL cholesterol and triglycerides.",
  },

  // Tier 4: specialty
  {
    id: "humira",
    name: "Humira",
    genericName: "adalimumab",
    drugClass: "TNF blocker (biologic)",
    tier: 4,
    requiresPriorAuth: true,
    description: "Injectable biologic that treats autoimmune conditions such as rheumatoid arthritis, Crohn's disease, and psoriasis.",
  },
  {
    id: "enbrel",
    name: "Enbrel",
    genericName: "etanercept",
    drugClass: "TNF blocker (biologic)",
    tier: 4,
    requiresPriorAuth: true,
    description: "Injectable biologic that reduces inflammation in rheumatoid arthritis, psoriatic arthritis, and plaque psoriasis.",
  },
  {
    id: "stelara",
    name: "Stelara",
    genericName: "ustekinumab",
    drugClass: "IL-12/IL-23 inhibitor (biologic)",
    tier: 4,
    requiresPriorAuth: true,
    description: "Biologic injection used for plaque psoriasis, psoriatic arthritis, Crohn's disease, and ulcerative colitis.",
  },
  {
    id: "dupixent",
    name: "Dupixent",
    genericName: "dupilumab",
    drugClass: "IL-4/IL-13 inhibitor (biologic)",
    tier: 4,
    requiresPriorAuth: true,
    description: "Biologic injection that treats moderate-to-severe eczema, asthma, and other type 2 inflammatory conditions.",
  },
];

export function getDrugs(): Drug[] {
  return drugs;
}

export function getDrugById(id: string): Drug | undefined {
  return drugs.find((drug) => drug.id === id);
}
