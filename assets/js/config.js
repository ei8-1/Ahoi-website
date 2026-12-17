/* AHOi Wellness - site settings. This is the only file you edit to change contact details or products. */
window.AHOI = {
  // TODO(client): WhatsApp number, digits only with country code, e.g. "91XXXXXXXXXX".
  // While empty, WhatsApp buttons open WhatsApp with the message ready and ask who to send it to,
  // so a demo can never message a stranger.
  whatsapp: "",
  // TODO(client): confirm this inbox exists, then set emailConfirmed to true.
  email: "hello@ahoiwellness.com",
  emailConfirmed: false,

  // TODO(client): SAMPLE range and prices. Replace with confirmed products, pack sizes, SKUs and label claims.
  products: [
    { id: "greens", name: "Daily Greens Blend", cat: "Daily Essentials", benefit: "20 greens, grasses and fruits in one morning scoop to support everyday nutrition.*", use: "Mix 1 scoop (7 g) into 250 ml water or a smoothie each morning.", ingredients: "Spirulina, wheatgrass, moringa, amla, spinach, beetroot, pineapple powder.", variants: [{ label: "30 servings · 210 g", sku: "AH-GRN-030", price: 1499 }, { label: "60 servings · 420 g", sku: "AH-GRN-060", price: 2699 }] },
    { id: "multi", name: "Multivitamin Daily", cat: "Daily Essentials", benefit: "A balanced once-a-day formula to help fill everyday nutrient gaps.*", use: "Take 1 tablet with breakfast and a glass of water.", ingredients: "Vitamins A, B-complex, C, D3, E; zinc, selenium, iron, iodine.", variants: [{ label: "60 tablets", sku: "AH-MUL-060", price: 899 }, { label: "120 tablets", sku: "AH-MUL-120", price: 1599 }] },
    { id: "magnesium", name: "Magnesium Glycinate", cat: "Recovery & Sleep", benefit: "A gentle, well-absorbed magnesium to support muscle relaxation and restful evenings.*", use: "Take 2 capsules after dinner.", ingredients: "Magnesium bisglycinate, vegetable cellulose capsule.", variants: [{ label: "90 capsules", sku: "AH-MAG-090", price: 1099 }] },
    { id: "ashwa", name: "Ashwagandha Root Extract", cat: "Recovery & Sleep", benefit: "A traditional Ayurvedic herb, standardised for consistency, to support calm and stress resilience.*", use: "Take 1 capsule twice daily after meals.", ingredients: "Ashwagandha (Withania somnifera) root extract, vegetable capsule.", variants: [{ label: "60 capsules", sku: "AH-ASH-060", price: 799 }] },
    { id: "protein", name: "Plant Protein", cat: "Performance", benefit: "Pea and brown-rice protein to support muscle recovery after training.*", use: "Blend 1 scoop (32 g) with 250 ml water or milk within an hour of training.", ingredients: "Pea protein isolate, brown rice protein, cacao or natural vanilla, stevia.", variants: [{ label: "Cacao · 1 kg", sku: "AH-PRO-CAC-1K", price: 2499 }, { label: "Vanilla · 1 kg", sku: "AH-PRO-VAN-1K", price: 2499 }, { label: "Cacao · 500 g", sku: "AH-PRO-CAC-500", price: 1399 }] },
    { id: "hydrate", name: "Electrolyte Hydration Mix", cat: "Performance", benefit: "Sodium, potassium and magnesium to support hydration on long or hot training days.*", use: "Stir 1 scoop (8 g) into 500 ml water before or during exercise.", ingredients: "Sodium citrate, potassium chloride, magnesium citrate, natural flavour, stevia.", variants: [{ label: "Lemon-Mint · 200 g", sku: "AH-HYD-LEM", price: 749 }, { label: "Watermelon · 200 g", sku: "AH-HYD-WAT", price: 749 }] },
    { id: "probiotic", name: "Probiotic Daily", cat: "Gut Health", benefit: "A multi-strain probiotic to support a balanced gut.*", use: "Take 1 capsule daily before breakfast.", ingredients: "Lactobacillus and Bifidobacterium strains, inulin, vegetable capsule.", variants: [{ label: "30 capsules", sku: "AH-PRB-030", price: 999 }] },
    { id: "fibre", name: "Psyllium Fibre", cat: "Gut Health", benefit: "Natural soluble fibre to support regular, comfortable digestion.*", use: "Stir 1 teaspoon (5 g) into 250 ml water and drink straight away. Follow with another glass of water.", ingredients: "Psyllium husk (Plantago ovata).", variants: [{ label: "200 g", sku: "AH-FIB-200", price: 449 }] }
  ]
};
