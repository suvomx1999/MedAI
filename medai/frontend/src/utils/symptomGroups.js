export const SYMPTOM_GROUPS = {
  "General": [
    "fatigue", "weight_gain", "weight_loss", "lethargy", "restlessness", "sweating", 
    "dehydration", "mild_fever", "high_fever", "malaise", "chills", "shivering",
    "obesity", "extra_marital_contacts", "family_history", "swelled_lymph_nodes",
    "puffy_face_and_eyes", "enlarged_thyroid", "toxic_look_(typhos)", "mood_swings", "anxiety", "depression", "irritability"
  ],
  "Skin": [
    "itching", "skin_rash", "nodal_skin_eruptions", "dischromic_patches", "bruising",
    "red_spots_over_body", "pus_filled_pimples", "blackheads", "scurring", "skin_peeling",
    "silver_like_dusting", "small_dents_in_nails", "inflammatory_nails", "blister",
    "red_sore_around_nose", "yellow_crust_ooze", "yellowish_skin", "yellowing_of_eyes"
  ],
  "Digestive": [
    "stomach_pain", "acidity", "ulcers_on_tongue", "vomiting", "indigestion", "nausea",
    "loss_of_appetite", "constipation", "abdominal_pain", "diarrhoea", "swelling_of_stomach",
    "stomach_bleeding", "distention_of_abdomen", "passage_of_gases", "belly_pain",
    "acute_liver_failure", "fluid_overload", "yellow_urine", "dark_urine"
  ],
  "Respiratory": [
    "continuous_sneezing", "cough", "breathlessness", "phlegm", "throat_irritation",
    "sinus_pressure", "runny_nose", "congestion", "chest_pain", "mucoid_sputum",
    "rusty_sputum", "blood_in_sputum"
  ],
  "Neurological": [
    "headache", "dizziness", "loss_of_balance", "unsteadiness", "spinning_movements",
    "altered_sensorium", "slurred_speech", "lack_of_concentration", "visual_disturbances",
    "blurred_and_distorted_vision", "weakness_of_one_body_side", "loss_of_smell"
  ],
  "Musculoskeletal": [
    "joint_pain", "muscle_wasting", "back_pain", "neck_pain", "cramps", "knee_pain",
    "hip_joint_pain", "muscle_weakness", "stiff_neck", "swelling_joints", "movement_stiffness",
    "painful_walking", "muscle_pain", "weakness_in_limbs"
  ],
  "Urinary & Reproductive": [
    "burning_micturition", "spotting_urination", "bladder_discomfort", "foul_smell_ofurine",
    "continuous_feel_of_urine", "polyuria", "abnormal_menstruation"
  ],
  "Eyes": [
    "sunken_eyes", "redness_of_eyes", "watering_from_eyes", "yellowing_of_eyes"
  ],
  "Cardiovascular": [
    "fast_heart_rate", "palpitations", "swollen_legs", "swollen_blood_vessels",
    "swollen_extremeties", "prominent_veins_on_calf"
  ]
};

export const getGroupName = (symptom) => {
  for (const [group, list] of Object.entries(SYMPTOM_GROUPS)) {
    if (list.includes(symptom)) return group;
  }
  return "Other";
};
