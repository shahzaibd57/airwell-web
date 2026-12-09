// All catalog prices and inventory below are demonstration values, not client quotations.
const svc = (slug, name, image, shortDescription, description, category, priceMinor, inclusions) => ({
  slug,
  name,
  image: `/images/${image}.jpg`,
  shortDescription,
  description,
  category,
  priceMinor,
  inclusions,
  exclusions: ['Replacement parts and additional repairs unless quoted.'],
  duration: 'Confirmed after inspection',
  featured: true,
  status: 'published'
});
export const seedServices = [
  svc('ac-repair', 'AC Repair', 'repair', 'Diagnose and fix cooling issues quickly and effectively.', 'Troubleshooting for ACs that are not cooling, leaking, making noise or failing to start. Our team will inspect the system and confirm the repair scope before work begins.', 'Repair', 250000, ['Fault diagnosis', 'Electrical and cooling checks', 'Repair recommendation']),
  svc('ac-installation', 'AC Installation', 'install', 'Professional installation for a comfortable space.', 'Request installation of a compatible split AC unit. We review the installation location, equipment requirements and final quote with you.', 'Installation', 500000, ['Site assessment', 'Installation planning', 'Operational checks']),
  svc('ac-maintenance', 'AC Maintenance', 'maintenance', 'Regular servicing to keep your AC running efficiently.', 'Preventive maintenance for indoor and outdoor cooling equipment, with inspection and recommended service.', 'Maintenance', 180000, ['Filter inspection', 'Coil and drain checks', 'Performance assessment']),
  svc('ac-cleaning', 'AC Cleaning (Filter Service)', 'clean', 'Deep cleaning for filters, coils and indoor units.', 'Request cleaning of accessible filters, coils and indoor AC components. Scope depends on the equipment and its condition.', 'Maintenance', 150000, ['Filter cleaning', 'Accessible coil inspection', 'Airflow checks']),
  svc('ac-gas-refilling', 'AC Gas Refilling', 'gas', 'Inspect refrigerant levels and restore cooling performance.', 'A technician will check refrigerant pressure and assess potential leaks before recommending a compatible refill.', 'Repair', 300000, ['Pressure assessment', 'Leak inspection', 'Refrigerant recommendation']),
  svc('commercial-hvac', 'Commercial HVAC Support', 'commercial', 'Cooling support for offices, retail and commercial buildings.', 'Request an assessment for commercial cooling systems and preventive maintenance requirements. Equipment and site scope are confirmed individually.', 'Commercial', null, ['System assessment', 'Maintenance planning', 'Custom quotation'])
];
const product = (slug, name, image, category, priceMinor, stock, sku, description) => ({
  slug,
  name,
  image: `/images/${image}.jpg`,
  category,
  priceMinor,
  stock,
  sku,
  brand: 'Unspecified',
  modelNumber: '',
  description,
  compatibility: 'Confirm model and specifications before purchase.',
  galleryImages: [],
  technicalSpecifications: [],
  warranty: '',
  returnConditions: '',
  deliveryCoverage: '',
  deliveryEstimate: '',
  featured: true,
  status: 'published'
});
export const seedProducts = [
  product('ac-compressor', 'AC Compressor', 'compressor', 'Compressors', 3850000, 10, 'AW-COMP-01', 'Replacement compressor for compatible AC units.'),
  product('capacitor', 'Capacitor', 'capacitor', 'Capacitors', 145000, 24, 'AW-CAP-01', 'Replacement run capacitor. Confirm capacitance and voltage.'),
  product('fan-motor', 'Fan Motor', 'motor', 'Fan Motors', 620000, 15, 'AW-MOT-01', 'Replacement fan motor for compatible assemblies.'),
  product('pcb-board', 'PCB Board', 'pcb', 'PCB Boards', 1280000, 8, 'AW-PCB-01', 'Replacement electronic control board. Confirm model compatibility.'),
  product('copper-pipe', 'Copper Pipe', 'copper', 'Copper Pipes', 275000, 20, 'AW-PIPE-01', 'Copper tubing for compatible cooling installations.'),
  product('ac-remote', 'AC Remote Control', 'remote', 'Remotes', 125000, 30, 'AW-REM-01', 'Replacement AC remote. Check compatibility before ordering.')
];
export const seedCategories = [...new Set(seedServices.map(x => x.category))].map(name => ({ name, type: 'service' })).concat([...new Set(seedProducts.map(x => x.category))].map(name => ({ name, type: 'product' })));
export const defaultSettings = {
  brand: 'Airwell',
  tagline: 'Cooling Services',
  phone: '',
  email: '',
  hours: 'Contact us for opening hours',
  address: '',
  areas: [],
  deliveryAreas: [],
  deliveryEstimate: '',
  companyStory: '',
  teamIntroduction: '',
  qualifications: [],
  qualificationsVerified: false,
  brandPartners: [],
  partnershipsVerified: false,
  currency: 'PKR',
  shippingMinor: 0,
  demoMode: true,
  bookingsEnabled: false,
  checkoutEnabled: false,
  policiesApproved: false,
  privacyPolicy: '',
  termsPolicy: '',
  shippingPolicy: '',
  refundPolicy: ''
};
export const faqs = [
  [
    'How often should I service my AC?',
    'Service frequency depends on usage, climate and the manufacturer’s guidance. Contact our team for a maintenance recommendation.'
  ],
  ['How do I book an AC service?', 'Choose a service and submit your name and phone number. Our team contacts you to confirm the quote and visit.'],
  ['Can I purchase spare parts without an account?', 'Yes. Guest checkout is supported. Check product compatibility before placing an order.'],
  [
    'Do you provide commercial AC services?',
    'You can request an assessment for office, retail and commercial cooling systems. Scope and availability are confirmed individually.'
  ],
  [
    'How much does AC service cost?',
    'The final cost depends on the system, diagnosis and parts required. Our team will confirm the quote before work begins.'
  ]
];

export const serviceFaqs = faqs.filter((_, index) => index !== 2);
export const purchaseFaqs = [
  faqs[2],
  ['How do I choose a compatible spare part?', 'Check your AC model, part number and electrical specifications. If you are unsure, ask our team before ordering. Compatibility must be confirmed for your equipment.'],
  ['When are delivery charges confirmed?', 'Available delivery charges are shown during checkout. Delivery coverage and timing depend on your location and must be confirmed by the business.'],
  ['What payment methods are available?', 'The current checkout supports cash on delivery. Additional payment options will be listed only when available.'],
  ['Where can I check warranty and return conditions?', 'Read the approved product warranty and return policy before buying. Ask the team about any missing details; do not assume every part has the same warranty.']
];
