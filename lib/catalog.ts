export interface FlavorProfile {
  key: string;
  name: string;
  swatchClass: string;
  kcal: string;
  protein: string;
  carbs: string;
  fat: string;
  sugar: string;
  ingredients: string;
}

export interface AminoRow {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortTitle: string;
  category: 'Protein' | 'Creatine' | 'Pre-Workout' | 'Recovery' | 'Vitamins';
  tag: string;
  subtitle: string;
  price: number;
  subPrice: number;
  rating: number;
  reviews: number;
  stock: number;
  servings: string;
  servingSize: string;
  lotCode: string;
  image?: string;
  visualVariant?: 'multivitamin' | 'mass-gainer';
  summary: string;
  description: string;
  gallery?: { src?: string; visualVariant?: 'multivitamin' | 'mass-gainer'; label: string }[];
  stats: { value: string; label: string; accent?: boolean }[];
  flavors: FlavorProfile[];
  details: AminoRow[];
  protocol: { step: string; title: string; body: string }[];
}

export interface BatchAssay {
  parameter: string;
  method: string;
  specification: string;
  result: string;
  status: 'PASS';
}

export interface BatchRecord {
  lotCode: string;
  category: string;
  productId: string;
  productName: string;
  flavor: string;
  servings: string;
  image?: string;
  visualVariant?: 'multivitamin' | 'mass-gainer';
  mfgDate: string;
  expDate: string;
  labName: string;
  potencySummary: string;
  heavyMetalsSummary: string;
  microbialSummary: string;
  assays: BatchAssay[];
}

export const HERO_IMAGE = '/images/hero_shaker_burst.jpg';
export const ATHLETE_IMAGE = '/images/athlete_training_editorial.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'whey-isolate-01',
    slug: 'whey-isolate-01',
    name: 'Whey Isolate 01',
    shortTitle: 'Whey Isolate',
    category: 'Protein',
    tag: 'Bestseller',
    subtitle: 'Grass-Fed Isolate · 30 Servings',
    price: 54.0,
    subPrice: 45.9,
    rating: 4.9,
    reviews: 412,
    stock: 38,
    servings: '30 servings',
    servingSize: '1 Scoop (31g)',
    lotCode: 'IV-2026-084',
    image: '/images/product_whey_obsidian.jpg',
    summary: '25g grass-fed whey isolate, 5.5g BCAAs, zero proprietary blends.',
    description:
      '25g cold-filtered whey protein isolate with 5.5g naturally occurring BCAAs per scoop. Zero gums, zero amino spiking, every milligram disclosed.',
    gallery: [
      { src: '/images/product_whey_obsidian.jpg', label: 'Studio Front — Whey Isolate 01' },
      { src: '/images/product_creatine_tub.jpg', label: 'Micro-Filtered Texture & Scoop' },
      { src: '/images/hero_shaker_burst.jpg', label: 'Instant Mixability Test' },
    ],
    stats: [
      { value: '25g', label: 'Whey Protein' },
      { value: '5.5g', label: 'Natural BCAAs' },
      { value: '0', label: 'Hidden Blends', accent: true },
    ],
    flavors: [
      {
        key: 'obsidian-cocoa',
        name: 'Obsidian Cocoa',
        swatchClass: 'bg-obsidian border border-bone/40',
        kcal: '120 kcal',
        protein: '25g',
        carbs: '2g',
        fat: '1g',
        sugar: '0g',
        ingredients:
          'Ingredients: Cold-Filtered Grass-Fed Whey Protein Isolate, Dutch-Process Organic Cocoa, Sunflower Lecithin, Sea Salt, Monk Fruit Extract.',
      },
      {
        key: 'cold-brew',
        name: 'Cold Brew Espresso',
        swatchClass: 'bg-surface-container border border-ember',
        kcal: '115 kcal',
        protein: '25g',
        carbs: '1.5g',
        fat: '0.5g',
        sugar: '0g',
        ingredients:
          'Ingredients: Cold-Filtered Grass-Fed Whey Protein Isolate, Freeze-Dried Arabica Coffee Extract (45mg natural caffeine), Sunflower Lecithin, Sea Salt, Monk Fruit Extract.',
      },
      {
        key: 'vanilla-bean',
        name: 'Vanilla Bean',
        swatchClass: 'bg-bone border border-steel',
        kcal: '110 kcal',
        protein: '25g',
        carbs: '1g',
        fat: '0.5g',
        sugar: '0g',
        ingredients:
          'Ingredients: Cold-Filtered Grass-Fed Whey Protein Isolate, Madagascar Vanilla Bean Powder, Sunflower Lecithin, Sea Salt, Monk Fruit Extract.',
      },
    ],
    details: [
      { label: 'L-Leucine (BCAA)', value: '2,750 mg' },
      { label: 'L-Isoleucine (BCAA)', value: '1,420 mg' },
      { label: 'L-Valine (BCAA)', value: '1,330 mg' },
      { label: 'Sodium', value: '110 mg' },
      { label: 'Potassium', value: '190 mg' },
    ],
    protocol: [
      {
        step: '01',
        title: 'Measure 1 Level Scoop',
        body: '31g delivers 25g complete whey isolate and 5.5g naturally occurring BCAAs.',
      },
      {
        step: '02',
        title: 'Shake 15 Seconds',
        body: 'Mix with 8–10 oz cold water or milk. Cold-filtered isolate dissolves without clumping.',
      },
      {
        step: '03',
        title: 'Post-Training or Daily',
        body: 'Consume within 30 minutes after your final working set or anytime to hit daily protein targets.',
      },
    ],
  },
  {
    id: 'creatine-mono-02',
    slug: 'creatine-mono-02',
    name: 'Creatine Monohydrate',
    shortTitle: 'Creatine',
    category: 'Creatine',
    tag: 'Bestseller',
    subtitle: 'Micronized 200-Mesh · 60 Servings',
    price: 32.0,
    subPrice: 27.2,
    rating: 4.9,
    reviews: 589,
    stock: 64,
    servings: '60 servings',
    servingSize: '1 Scoop (5g)',
    lotCode: 'IV-2026-109',
    image: '/images/product_creatine_tub.jpg',
    summary: '5g pure micronized creatine monohydrate per scoop. Zero fillers.',
    description:
      'Pure, ultra-fine 200-mesh creatine monohydrate assayed to 99.8% purity via HPLC. Unflavored to stack cleanly in water, oats, or post-workout protein.',
    gallery: [
      { src: '/images/product_creatine_tub.jpg', label: 'Studio Front — Creatine Monohydrate' },
      { src: '/images/hero_shaker_burst.jpg', label: 'Rapid Dissolution Test' },
      { src: '/images/product_whey_obsidian.jpg', label: 'Stack Pair: Whey Isolate 01' },
    ],
    stats: [
      { value: '5g', label: 'Per Scoop' },
      { value: '99.8%', label: 'HPLC Purity', accent: true },
      { value: '60', label: 'Servings' },
    ],
    flavors: [
      {
        key: 'unflavored',
        name: 'Unflavored',
        swatchClass: 'bg-bone border border-steel',
        kcal: '0 kcal',
        protein: '0g',
        carbs: '0g',
        fat: '0g',
        sugar: '0g',
        ingredients: 'Ingredients: 100% Pure Micronized Creatine Monohydrate (200-Mesh). Zero fillers or anti-caking agents.',
      },
    ],
    details: [
      { label: 'Creatine Monohydrate', value: '5,000 mg' },
      { label: 'Particle Size', value: '200 Mesh' },
      { label: 'Dicyandiamide (DCD)', value: 'Not Detected' },
      { label: 'Moisture Content', value: '< 12%' },
    ],
    protocol: [
      { step: '01', title: 'Measure 5g Daily', body: 'One level stainless scoop provides the full research-backed 5,000 mg dose.' },
      { step: '02', title: 'Mix With Anything', body: 'Stir into cold water, your post-workout Whey Isolate 01, or morning electrolytes.' },
      { step: '03', title: 'Never Skip Rest Days', body: 'Take consistently every day to keep intramuscular phosphocreatine stores saturated.' },
    ],
  },
  {
    id: 'pre-ignition-03',
    slug: 'pre-ignition-03',
    name: 'Pre-Workout Ignition',
    shortTitle: 'Pre-Workout',
    category: 'Pre-Workout',
    tag: '18+ · 250mg',
    subtitle: 'Full Clinical Dose · 25 Servings',
    price: 46.0,
    subPrice: 39.1,
    rating: 4.8,
    reviews: 276,
    stock: 19,
    servings: '25 servings',
    servingSize: '1 Scoop (16g)',
    lotCode: 'IV-2026-142',
    image: '/images/product_preworkout_tub.jpg',
    summary: '6g L-citrulline, 3.2g beta-alanine, 250mg natural caffeine.',
    description:
      'High-output pre-training formula built around full peer-reviewed dosages. Clean blood flow, sustained endurance, and sharp focus paired with L-theanine.',
    gallery: [
      { src: '/images/product_preworkout_tub.jpg', label: 'Studio Front — Pre-Workout Ignition' },
      { src: '/images/hero_shaker_burst.jpg', label: 'Dispersion & Foam Control' },
      { src: '/images/product_electrolytes_tub.jpg', label: 'Hydration Companion' },
    ],
    stats: [
      { value: '6g', label: 'L-Citrulline' },
      { value: '3.2g', label: 'Beta-Alanine' },
      { value: '250mg', label: 'Nat. Caffeine', accent: true },
    ],
    flavors: [
      {
        key: 'blood-orange',
        name: 'Blood Orange',
        swatchClass: 'bg-ember border border-bone/30',
        kcal: '10 kcal',
        protein: '0g',
        carbs: '2g',
        fat: '0g',
        sugar: '0g',
        ingredients:
          'Ingredients: L-Citrulline, Beta-Alanine, Betaine Anhydrous, Natural Caffeine (Green Coffee Bean), L-Theanine, Citric Acid, Natural Blood Orange Flavor, Monk Fruit.',
      },
      {
        key: 'sour-lime',
        name: 'Acid Lime',
        swatchClass: 'bg-lime border border-steel',
        kcal: '10 kcal',
        protein: '0g',
        carbs: '2g',
        fat: '0g',
        sugar: '0g',
        ingredients:
          'Ingredients: L-Citrulline, Beta-Alanine, Betaine Anhydrous, Natural Caffeine (Green Coffee Bean), L-Theanine, Malic Acid, Natural Key Lime Flavor, Monk Fruit.',
      },
    ],
    details: [
      { label: 'L-Citrulline (Pure)', value: '6,000 mg' },
      { label: 'Beta-Alanine', value: '3,200 mg' },
      { label: 'Betaine Anhydrous', value: '2,500 mg' },
      { label: 'Natural Caffeine', value: '250 mg' },
      { label: 'L-Theanine', value: '100 mg' },
    ],
    protocol: [
      { step: '01', title: 'Start With 1/2 Scoop', body: 'Assess caffeine tolerance first, then move to 1 full scoop (16g) before heavy sessions.' },
      { step: '02', title: 'Drink 20 Min Prior', body: 'Shake in 10–12 oz chilled water on the way to the platform.' },
      { step: '03', title: 'Respect Sleep Window', body: 'Avoid taking within 6 hours of sleep. Adults 18+ only.' },
    ],
  },
  {
    id: 'recovery-electrolytes-04',
    slug: 'recovery-electrolytes-04',
    name: 'Recovery Electrolytes',
    shortTitle: 'Electrolytes',
    category: 'Recovery',
    tag: 'New',
    subtitle: 'High-Sodium Hydration · 30 Servings',
    price: 36.0,
    subPrice: 30.6,
    rating: 4.8,
    reviews: 148,
    stock: 42,
    servings: '30 servings',
    servingSize: '1 Scoop (6.5g)',
    lotCode: 'IV-2026-177',
    image: '/images/product_electrolytes_tub.jpg',
    summary: '1000mg sodium, 400mg potassium, 120mg magnesium malate.',
    description:
      'Formulated for heavy sweaters and two-a-day training blocks. Zero sugar, balanced mineral ratios, and clean citrus salinity for rapid cellular hydration.',
    gallery: [
      { src: '/images/product_electrolytes_tub.jpg', label: 'Studio Front — Recovery Electrolytes' },
      { src: '/images/hero_shaker_burst.jpg', label: 'Clear Hydration Mix' },
      { src: '/images/product_preworkout_tub.jpg', label: 'Pre-Session Stack Partner' },
    ],
    stats: [
      { value: '1000mg', label: 'Sodium' },
      { value: '400mg', label: 'Potassium' },
      { value: '120mg', label: 'Magnesium', accent: true },
    ],
    flavors: [
      {
        key: 'salted-citrus',
        name: 'Salted Citrus',
        swatchClass: 'bg-lime border border-steel',
        kcal: '5 kcal',
        protein: '0g',
        carbs: '1g',
        fat: '0g',
        sugar: '0g',
        ingredients:
          'Ingredients: Solar Sea Salt (Sodium Chloride), Potassium Chloride, Magnesium Malate, Citric Acid, Natural Lemon-Lime Oil, Stevia Leaf Extract.',
      },
      {
        key: 'charred-grapefruit',
        name: 'Charred Grapefruit',
        swatchClass: 'bg-ember/80 border border-bone/30',
        kcal: '5 kcal',
        protein: '0g',
        carbs: '1g',
        fat: '0g',
        sugar: '0g',
        ingredients:
          'Ingredients: Solar Sea Salt (Sodium Chloride), Potassium Chloride, Magnesium Malate, Citric Acid, Natural Grapefruit Essence, Stevia Leaf Extract.',
      },
    ],
    details: [
      { label: 'Sodium (Sea Salt)', value: '1,000 mg' },
      { label: 'Potassium Chloride', value: '400 mg' },
      { label: 'Magnesium Malate', value: '120 mg' },
      { label: 'Added Sugar', value: '0 g' },
    ],
    protocol: [
      { step: '01', title: '1 Scoop in 16–24 oz', body: 'Dilute to taste depending on how crisp you prefer the mineral profile.' },
      { step: '02', title: 'Intra-Workout or Morning', body: 'Sip during high-sweat sessions or immediately after waking.' },
      { step: '03', title: 'Stack With Creatine', body: 'Pairs seamlessly with unflavored Creatine Monohydrate.' },
    ],
  },
  {
    id: 'daily-multi-05',
    slug: 'daily-multi-05',
    name: 'Daily Multivitamin',
    shortTitle: 'Multivitamin',
    category: 'Vitamins',
    tag: 'Tested',
    subtitle: 'Chelated Micronutrients · 30 Servings',
    price: 28.0,
    subPrice: 23.8,
    rating: 4.7,
    reviews: 193,
    stock: 51,
    servings: '30 servings',
    servingSize: '2 Capsules',
    lotCode: 'IV-2026-084',
    visualVariant: 'multivitamin',
    summary: 'Chelated minerals and methylated B-complex for daily training.',
    description:
      'Built to fill real micronutrient gaps for high-output athletes without megadose filler blends. Bioavailable methylated folate, B12, vitamin D3+K2, and zinc bisglycinate.',
    gallery: [
      { visualVariant: 'multivitamin', label: 'Daily Multivitamin — Matte Glass Bottle' },
      { src: '/images/product_whey_obsidian.jpg', label: 'Daily Baseline Stack' },
      { src: '/images/product_electrolytes_tub.jpg', label: 'Mineral Synergy' },
    ],
    stats: [
      { value: '2000IU', label: 'Vitamin D3' },
      { value: '15mg', label: 'Zinc Chelate' },
      { value: '100%', label: 'Methylated', accent: true },
    ],
    flavors: [
      {
        key: 'capsules',
        name: '2 Veg Capsules',
        swatchClass: 'bg-steel border border-bone/30',
        kcal: '0 kcal',
        protein: '0g',
        carbs: '0g',
        fat: '0g',
        sugar: '0g',
        ingredients:
          'Ingredients: Vitamin D3 (Lichen), Vitamin K2 (MK-7), Methylcobalamin (B12), L-5-MTHF Folate, Zinc Bisglycinate, Selenium Glycinate, Hypromellose Capsule.',
      },
    ],
    details: [
      { label: 'Vitamin D3 + K2 (MK-7)', value: '2,000 IU / 90 mcg' },
      { label: 'Zinc Bisglycinate', value: '15 mg' },
      { label: 'Methylcobalamin (B12)', value: '50 mcg' },
      { label: 'Magnesium Glycinate', value: '80 mg' },
    ],
    protocol: [
      { step: '01', title: 'Take With First Meal', body: 'Fat-soluble D3 and K2 absorb best alongside dietary fats.' },
      { step: '02', title: '2 Capsules Daily', body: 'No horse-pill handfuls—designed for daily consistency.' },
      { step: '03', title: 'Third-Party Verified', body: 'Screened for heavy metals and label accuracy every batch.' },
    ],
  },
  {
    id: 'mass-gainer-06',
    slug: 'mass-gainer-06',
    name: 'Clean Mass Gainer',
    shortTitle: 'Mass Gainer',
    category: 'Protein',
    tag: 'High Cal',
    subtitle: 'Whole-Food Oat Carbs · 15 Servings',
    price: 68.0,
    subPrice: 57.8,
    rating: 4.8,
    reviews: 114,
    stock: 14,
    servings: '15 servings',
    servingSize: '2 Scoops (185g)',
    lotCode: 'IV-2026-084',
    visualVariant: 'mass-gainer',
    summary: '50g whey & oat complex carbs, 720 kcal. No maltodextrin.',
    description:
      'Clean caloric surplus fuel without cheap maltodextrin sugar spikes. Powered by grass-fed whey isolate, organic stone-ground oats, sweet potato flour, and MCT oil powder.',
    gallery: [
      { visualVariant: 'mass-gainer', label: 'Clean Mass Gainer — 6.1 lb Pouch' },
      { src: '/images/product_whey_obsidian.jpg', label: 'Whey Isolate Protein Base' },
      { src: '/images/hero_shaker_burst.jpg', label: 'Smooth Shake Consistency' },
    ],
    stats: [
      { value: '720', label: 'Clean Kcal' },
      { value: '50g', label: 'Protein' },
      { value: '0g', label: 'Maltodextrin', accent: true },
    ],
    flavors: [
      {
        key: 'dark-cacao-oat',
        name: 'Dark Cacao Oat',
        swatchClass: 'bg-obsidian border border-ember/50',
        kcal: '720 kcal',
        protein: '50g',
        carbs: '104g',
        fat: '11g',
        sugar: '4g',
        ingredients:
          'Ingredients: Organic Rolled Oat Flour, Grass-Fed Whey Protein Isolate, Sweet Potato Powder, MCT Oil Powder, Dutch-Process Cocoa, Sea Salt, Monk Fruit.',
      },
      {
        key: 'salted-vanilla',
        name: 'Salted Vanilla Oat',
        swatchClass: 'bg-bone border border-steel',
        kcal: '710 kcal',
        protein: '50g',
        carbs: '102g',
        fat: '11g',
        sugar: '3g',
        ingredients:
          'Ingredients: Organic Rolled Oat Flour, Grass-Fed Whey Protein Isolate, Sweet Potato Powder, MCT Oil Powder, Madagascar Vanilla Bean, Sea Salt, Monk Fruit.',
      },
    ],
    details: [
      { label: 'Organic Oat Flour', value: '82 g' },
      { label: 'Grass-Fed Whey Isolate', value: '50 g Protein' },
      { label: 'MCT Oil Powder', value: '8 g' },
      { label: 'Maltodextrin', value: '0 g' },
    ],
    protocol: [
      { step: '01', title: 'Blend 2 Scoops', body: 'Combine with 14–16 oz cold water or whole milk in a shaker or blender.' },
      { step: '02', title: 'Post-Session Surplus', body: 'Ideal immediately after high-volume hypertrophy blocks.' },
      { step: '03', title: 'Split Servings Optional', body: 'Use 1 scoop twice daily for steadier digestion.' },
    ],
  },
];

export const BATCH_RECORDS: Record<string, BatchRecord> = {
  'IV-2026-084': {
    lotCode: 'IV-2026-084',
    category: 'Protein · Lot #IV-2026-084',
    productId: 'whey-isolate-01',
    productName: 'Whey Isolate 01',
    flavor: 'Obsidian Cocoa · 30 Servings',
    servings: '30 Servings',
    image: '/images/product_whey_obsidian.jpg',
    mfgDate: '2026-09-14',
    expDate: '2028-09-14',
    labName: 'Apex Analytical Labs — ISO/IEC 17025',
    potencySummary: '101.2% Label Claim',
    heavyMetalsSummary: 'Pass (<0.05 ppm)',
    microbialSummary: 'Negative',
    assays: [
      { parameter: 'Protein Content', method: 'AOAC 991.20', specification: '>= 25.0 g / scoop', result: '25.3 g (101.2%)', status: 'PASS' },
      { parameter: 'Lead (Pb)', method: 'ICP-MS', specification: '< 0.50 ppm', result: '< 0.05 ppm', status: 'PASS' },
      { parameter: 'Arsenic (As)', method: 'ICP-MS', specification: '< 1.50 ppm', result: '< 0.02 ppm', status: 'PASS' },
      { parameter: 'Mercury / Cadmium', method: 'ICP-MS', specification: '< 0.30 ppm', result: '< 0.01 ppm', status: 'PASS' },
      { parameter: 'Total Plate Count', method: 'USP <2021>', specification: '< 1,000 CFU/g', result: '< 10 CFU/g', status: 'PASS' },
      { parameter: 'E. coli / Salmonella', method: 'USP <2022>', specification: 'Absent / 10g', result: 'Negative', status: 'PASS' },
    ],
  },
  'IV-2026-109': {
    lotCode: 'IV-2026-109',
    category: 'Creatine · Lot #IV-2026-109',
    productId: 'creatine-mono-02',
    productName: 'Creatine Monohydrate',
    flavor: 'Unflavored · 60 Servings',
    servings: '60 Servings',
    image: '/images/product_creatine_tub.jpg',
    mfgDate: '2026-10-02',
    expDate: '2029-10-02',
    labName: 'Apex Analytical Labs — ISO/IEC 17025',
    potencySummary: '99.8% Purity (HPLC)',
    heavyMetalsSummary: 'Pass (<0.02 ppm)',
    microbialSummary: 'Negative',
    assays: [
      { parameter: 'Creatine Monohydrate', method: 'HPLC', specification: '>= 99.5%', result: '99.8% (5.01 g)', status: 'PASS' },
      { parameter: 'Lead (Pb)', method: 'ICP-MS', specification: '< 0.50 ppm', result: '< 0.02 ppm', status: 'PASS' },
      { parameter: 'Dicyandiamide (DCD)', method: 'HPLC', specification: '< 50 ppm', result: 'Not Detected', status: 'PASS' },
      { parameter: 'Microbial Screen', method: 'USP <2021>', specification: '< 1,000 CFU/g', result: '< 10 CFU/g', status: 'PASS' },
    ],
  },
  'IV-2026-142': {
    lotCode: 'IV-2026-142',
    category: 'Pre-Workout · Lot #IV-2026-142',
    productId: 'pre-ignition-03',
    productName: 'Pre-Workout Ignition',
    flavor: 'Blood Orange · 25 Servings',
    servings: '25 Servings',
    image: '/images/product_preworkout_tub.jpg',
    mfgDate: '2026-10-18',
    expDate: '2028-10-18',
    labName: 'Apex Analytical Labs — ISO/IEC 17025',
    potencySummary: '100.4% Active Assay',
    heavyMetalsSummary: 'Pass (<0.04 ppm)',
    microbialSummary: 'Negative',
    assays: [
      { parameter: 'L-Citrulline', method: 'HPLC', specification: '6,000 mg', result: '6,024 mg (100.4%)', status: 'PASS' },
      { parameter: 'Beta-Alanine', method: 'HPLC', specification: '3,200 mg', result: '3,210 mg (100.3%)', status: 'PASS' },
      { parameter: 'Natural Caffeine', method: 'HPLC', specification: '250 mg', result: '251 mg (100.4%)', status: 'PASS' },
      { parameter: 'Heavy Metals (Pb, As, Hg, Cd)', method: 'ICP-MS', specification: 'USP <232>', result: '< 0.04 ppm', status: 'PASS' },
      { parameter: 'Microbial Screen', method: 'USP <2022>', specification: 'Absent', result: 'Negative', status: 'PASS' },
    ],
  },
  'IV-2026-177': {
    lotCode: 'IV-2026-177',
    category: 'Recovery · Lot #IV-2026-177',
    productId: 'recovery-electrolytes-04',
    productName: 'Recovery Electrolytes',
    flavor: 'Salted Citrus · 30 Servings',
    servings: '30 Servings',
    image: '/images/product_electrolytes_tub.jpg',
    mfgDate: '2026-11-05',
    expDate: '2028-11-05',
    labName: 'Apex Analytical Labs — ISO/IEC 17025',
    potencySummary: '100.9% Mineral Assay',
    heavyMetalsSummary: 'Pass (<0.03 ppm)',
    microbialSummary: 'Negative',
    assays: [
      { parameter: 'Sodium (Sea Salt)', method: 'ICP-OES', specification: '1,000 mg', result: '1,009 mg (100.9%)', status: 'PASS' },
      { parameter: 'Potassium', method: 'ICP-OES', specification: '400 mg', result: '404 mg (101.0%)', status: 'PASS' },
      { parameter: 'Magnesium Malate', method: 'ICP-OES', specification: '120 mg', result: '121 mg (100.8%)', status: 'PASS' },
      { parameter: 'Heavy Metals', method: 'ICP-MS', specification: 'USP <232>', result: '< 0.03 ppm', status: 'PASS' },
    ],
  },
};

export const FORMULA_HOTSPOTS = [
  {
    id: 0,
    label: '1',
    name: 'L-Citrulline (Pure)',
    dose: '6,000 mg',
    range: '3,000 – 6,000 mg',
    pct: 100,
    summary:
      'Research suggests L-citrulline supports nitric oxide production and blood flow during high-volume resistance sets.',
    source: 'Source: Journal of Strength & Conditioning Research (2020)',
    positionClass: 'top-[28%] left-[34%]',
  },
  {
    id: 1,
    label: '2',
    name: 'Beta-Alanine',
    dose: '3,200 mg',
    range: '3,200 – 6,400 mg',
    pct: 85,
    summary:
      'Research suggests beta-alanine supports muscle carnosine levels, helping buffer fatigue in sets lasting 60–240 seconds.',
    source: 'Source: ISSN Position Stand on Beta-Alanine',
    positionClass: 'top-[48%] right-[28%]',
  },
  {
    id: 2,
    label: '3',
    name: 'Natural Caffeine + L-Theanine',
    dose: '250 mg / 100 mg',
    range: '150 – 300 mg',
    pct: 92,
    summary:
      'Research suggests pairing caffeine with L-theanine supports focus and alertness with fewer jitters.',
    source: 'Source: Nutritional Neuroscience',
    positionClass: 'bottom-[24%] left-[44%]',
  },
];

export const JOURNAL_ARTICLES = [
  {
    id: 'progressive-overload',
    category: 'Training',
    readTime: '5 min read',
    title: 'Progressive Overload Without Burnout',
    excerpt: 'How to structure 12-week strength blocks around recovery markers instead of chasing failure every session.',
    body: [
      'Most lifters stall not because they fail to work hard, but because they confuse fatigue accumulation with strength adaptation. True progressive overload works across mesocycles—adding weight, reps, or cleaner bar speed while keeping systemic stress bounded.',
      'Start by anchoring two primary compounds per block at RPE 7–8 for working sets. Reserve near-maximal lifts for the final week before a structured deload. Track sleep quality, morning resting heart rate, and grip readiness alongside total tonnage.',
      'Pair high-output training days with adequate carbohydrate intake, 1.6–2.2g/kg daily protein from complete sources like cold-filtered whey isolate, and consistent electrolyte replenishment during heavy sweat sessions.',
    ],
    image: '/images/athlete_training_editorial.jpg',
  },
  {
    id: 'ban-proprietary-blends',
    category: 'Nutrition',
    readTime: '4 min read',
    title: 'Why We Ban Proprietary Blends',
    excerpt: 'When a supplement label groups ingredients under a single weight, the active dose can legally hide behind filler.',
    body: [
      'Proprietary blends let brands list clinically studied ingredients like L-citrulline or beta-alanine on the label while withholding the exact milligram weight of each compound. A 10,000 mg "Performance Matrix" could contain 9,000 mg of cheap taurine and barely a trace of the primary active.',
      'IRONVEIL uses a strict open-label policy: every active ingredient and excipient appears with its exact weight per serving right on the panel. You can compare our dosages directly against peer-reviewed sports nutrition literature before buying.',
      'Open labeling only works when backed by verification. That is why every production lot carries a stamped batch code linked to independent ISO/IEC 17025 potency, heavy metal, and microbial screening summaries.',
    ],
    image: '/images/product_creatine_tub.jpg',
  },
  {
    id: 'sodium-potassium-output',
    category: 'Recovery',
    readTime: '6 min read',
    title: 'Sodium, Potassium, and Output',
    excerpt: 'Why drinking plain water during two-a-day training sessions dilutes plasma sodium and hurts force production.',
    body: [
      'Losing just 2% of bodyweight in sweat during intense conditioning or hot warehouse lifting degrades repeated sprint output, focus, and neuromuscular firing. Replacing fluids with plain water alone can leave athletes under-sodiumed and prone to cramping.',
      'Research on sweat rates in strength and sprint athletes frequently highlights sodium losses between 800 mg and 1,500 mg per hour. Pairing 1,000 mg sodium with 400 mg potassium and 120 mg magnesium malate restores osmotic balance faster without relying on heavy sugar loads.',
      'Mix one scoop into 16–24 oz cold water intra-workout on high-volume days or first thing in the morning before fasted sessions.',
    ],
    image: '/images/product_electrolytes_tub.jpg',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Zero chalky aftertaste, mixes in three shakes, and I can actually pull up the batch report on my phone.',
    author: 'Jordan K.',
    role: 'Strength Coach · Chicago',
  },
  {
    quote:
      'Switching to Whey Isolate 01 and 5g Creatine cut out the bloating I used to get before heavy morning squats.',
    author: 'Marcus T.',
    role: 'Powerlifter · 105 kg Class',
  },
  {
    quote:
      'Recovery Electrolytes kept cramping completely out of August two-a-day track sessions. Sharp flavor, zero sugar crash.',
    author: 'Elena R.',
    role: 'Track & Sprints · 100m / 200m',
  },
];

export function formatUSD(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
