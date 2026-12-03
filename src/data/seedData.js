export const PET_TYPES = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Hamster', 'Fish', 'Other'];

export const OWNER_STATUSES = ['Active', 'Inactive'];

export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export const PRODUCT_CATEGORIES = [
  'Pet Food',
  'Toys',
  'Shampoo',
  'Soap',
  'Grooming Products',
  'Accessories',
];

export const REORDER_STATUSES = [
  'Pending',
  'Approved',
  'Ordered',
  'Received',
  'Cancelled',
];

export const SERVICE_PROVIDERS = [
  'Maya Lin (Senior Groomer)',
  'Dr. Elena Vance (Veterinarian)',
  'Dr. Marcus Bennett (Veterinarian)',
  'Carlos Rivera (Certified Trainer)',
  'Chloe Adams (Boarding Specialist)',
  'Samira Patel (Pet Care Technician)',
];

export const PRESET_PET_IMAGES = [
  { label: 'Golden Retriever', url: '/images/pet-dog-golden.jpg' },
  { label: 'Ginger Tabby Cat', url: '/images/pet-cat-tabby.jpg' },
  { label: 'Pastel Budgie', url: '/images/pet-bird-budgie.svg' },
  { label: 'Cream Poodle', url: '/images/pet-dog-poodle.svg' },
  { label: 'Fluffy Rabbit', url: '/images/pet-rabbit.svg' },
];

export const PRESET_PRODUCT_IMAGES = [
  { label: 'Pet Food', url: '/images/prod-food.jpg' },
  { label: 'Pet Toy', url: '/images/prod-toy.jpg' },
  { label: 'Pet Shampoo', url: '/images/prod-shampoo.jpg' },
  { label: 'Pet Soap', url: '/images/prod-soap.svg' },
  { label: 'Grooming Brush', url: '/images/prod-grooming.svg' },
  { label: 'Collar & Leash', url: '/images/prod-accessory.svg' },
];

export const LOW_STOCK_THRESHOLD = 5;

export const INITIAL_OWNERS = [
  {
    id: 'owner-1',
    ownerCode: 'OWN-1001',
    ownerName: 'Sophia Bennett',
    email: 'sophia.bennett@example.com',
    phoneNumber: '+1 (555) 234-8910',
    address: '412 Willow Creek Lane, Portland, OR',
    status: 'Active',
  },
  {
    id: 'owner-2',
    ownerCode: 'OWN-1002',
    ownerName: 'Liam Carter',
    email: 'liam.carter@example.com',
    phoneNumber: '+1 (555) 391-4421',
    address: '89 Maplewood Avenue, Seattle, WA',
    status: 'Active',
  },
  {
    id: 'owner-3',
    ownerCode: 'OWN-1003',
    ownerName: 'Aria Patel',
    email: 'aria.patel@example.com',
    phoneNumber: '+1 (555) 748-1129',
    address: '1507 Meadowbrook Dr, Austin, TX',
    status: 'Active',
  },
  {
    id: 'owner-4',
    ownerCode: 'OWN-1004',
    ownerName: 'Noah Alvarez',
    email: 'noah.alvarez@example.com',
    phoneNumber: '+1 (555) 602-7745',
    address: '234 Oakridge Terrace, Denver, CO',
    status: 'Inactive',
  },
];

export const INITIAL_PETS = [
  {
    id: 'pet-1',
    petId: 'PET-2001',
    petName: 'Sunny',
    petType: 'Dog',
    breed: 'Golden Retriever',
    age: '3 years',
    gender: 'Male',
    weight: '29 kg',
    petPhoto: '/images/pet-dog-golden.jpg',
    ownerId: 'owner-1',
  },
  {
    id: 'pet-2',
    petId: 'PET-2002',
    petName: 'Mochi',
    petType: 'Cat',
    breed: 'Orange Tabby',
    age: '2 years',
    gender: 'Female',
    weight: '4.3 kg',
    petPhoto: '/images/pet-cat-tabby.jpg',
    ownerId: 'owner-1',
  },
  {
    id: 'pet-3',
    petId: 'PET-2003',
    petName: 'Kiwi',
    petType: 'Bird',
    breed: 'Budgerigar',
    age: '1 year',
    gender: 'Female',
    weight: '0.04 kg',
    petPhoto: '/images/pet-bird-budgie.svg',
    ownerId: 'owner-2',
  },
  {
    id: 'pet-4',
    petId: 'PET-2004',
    petName: 'Biscuit',
    petType: 'Dog',
    breed: 'Miniature Poodle',
    age: '4 years',
    gender: 'Male',
    weight: '7.5 kg',
    petPhoto: '/images/pet-dog-poodle.svg',
    ownerId: 'owner-3',
  },
  {
    id: 'pet-5',
    petId: 'PET-2005',
    petName: 'Clover',
    petType: 'Rabbit',
    breed: 'Holland Lop',
    age: '1.5 years',
    gender: 'Female',
    weight: '1.8 kg',
    petPhoto: '/images/pet-rabbit.svg',
    ownerId: 'owner-4',
  },
];

export const INITIAL_SERVICE_CATEGORIES = [
  {
    id: 'cat-1',
    categoryName: 'Pet Grooming',
    description: 'Full coat trim, nail clipping, ear cleaning, and gentle styling.',
    basePrice: 55,
    duration: '60 mins',
    status: 'Active',
  },
  {
    id: 'cat-2',
    categoryName: 'Veterinary Consultation',
    description: 'Comprehensive physical checkup, vitals review, and wellness advice.',
    basePrice: 75,
    duration: '30 mins',
    status: 'Active',
  },
  {
    id: 'cat-3',
    categoryName: 'Vaccination',
    description: 'Scheduled core & lifestyle immunizations with digital record update.',
    basePrice: 45,
    duration: '20 mins',
    status: 'Active',
  },
  {
    id: 'cat-4',
    categoryName: 'Pet Boarding',
    description: 'Cozy climate-controlled stay with supervised playtime and meals.',
    basePrice: 65,
    duration: '24 hours',
    status: 'Active',
  },
  {
    id: 'cat-5',
    categoryName: 'Pet Training',
    description: 'Positive-reinforcement obedience and socialization sessions.',
    basePrice: 60,
    duration: '45 mins',
    status: 'Active',
  },
  {
    id: 'cat-6',
    categoryName: 'Pet Bathing',
    description: 'Warm botanical oatmeal wash, blow-dry, and coat conditioning.',
    basePrice: 35,
    duration: '40 mins',
    status: 'Active',
  },
];

export const INITIAL_BOOKINGS = [
  {
    id: 'book-1',
    bookingId: 'BK-3001',
    ownerId: 'owner-1',
    petId: 'pet-1',
    serviceCategoryId: 'cat-1',
    bookingDate: '2026-12-04',
    bookingTime: '10:30',
    serviceProvider: 'Maya Lin (Senior Groomer)',
    bookingStatus: 'Confirmed',
    notes: 'Sensitive paws — please use gentle clippers.',
  },
  {
    id: 'book-2',
    bookingId: 'BK-3002',
    ownerId: 'owner-2',
    petId: 'pet-3',
    serviceCategoryId: 'cat-2',
    bookingDate: '2026-12-05',
    bookingTime: '14:00',
    serviceProvider: 'Dr. Elena Vance (Veterinarian)',
    bookingStatus: 'Pending',
    notes: 'Annual beak and wing wellness check.',
  },
  {
    id: 'book-3',
    bookingId: 'BK-3003',
    ownerId: 'owner-3',
    petId: 'pet-4',
    serviceCategoryId: 'cat-6',
    bookingDate: '2026-12-06',
    bookingTime: '11:15',
    serviceProvider: 'Samira Patel (Pet Care Technician)',
    bookingStatus: 'Pending',
    notes: 'Hypoallergenic oatmeal wash requested.',
  },
  {
    id: 'book-4',
    bookingId: 'BK-3004',
    ownerId: 'owner-1',
    petId: 'pet-2',
    serviceCategoryId: 'cat-3',
    bookingDate: '2026-11-28',
    bookingTime: '09:30',
    serviceProvider: 'Dr. Marcus Bennett (Veterinarian)',
    bookingStatus: 'Completed',
    notes: 'FVRCP annual booster completed.',
  },
];

export const INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    productName: 'MeadowHarvest Organic Kibble',
    productImage: '/images/prod-food.jpg',
    productCategory: 'Pet Food',
    price: 38.5,
    stockAvailability: 24,
    productDescription:
      'Wholesome grain-balanced salmon & sweet potato recipe enriched with omega-3s for glossy coats.',
  },
  {
    id: 'prod-2',
    productName: 'Mint & Cotton Rope Bone Toy',
    productImage: '/images/prod-toy.jpg',
    productCategory: 'Toys',
    price: 14.99,
    stockAvailability: 18,
    productDescription:
      'Durable braided organic cotton tug rope with a soft plush squeaker bone for active play.',
  },
  {
    id: 'prod-3',
    productName: 'Botanical Oatmeal & Aloe Shampoo',
    productImage: '/images/prod-shampoo.jpg',
    productCategory: 'Shampoo',
    price: 19.0,
    stockAvailability: 4,
    productDescription:
      'Soap-free, pH-balanced colloidal oatmeal and aloe vera shampoo that soothes dry skin.',
  },
  {
    id: 'prod-4',
    productName: 'Chamomile Paw Cleansing Bar Soap',
    productImage: '/images/prod-soap.svg',
    productCategory: 'Soap',
    price: 11.5,
    stockAvailability: 3,
    productDescription:
      'Hand-poured chamomile and shea butter cleansing bar formulated for muddy paws and gentle baths.',
  },
  {
    id: 'prod-5',
    productName: 'Bamboo Slicker & Detangling Set',
    productImage: '/images/prod-grooming.svg',
    productCategory: 'Grooming Products',
    price: 26.0,
    stockAvailability: 12,
    productDescription:
      'Eco-friendly bamboo handle slicker brush paired with a rounded-tip stainless steel comb.',
  },
  {
    id: 'prod-6',
    productName: 'Sage Woven Collar & Brass Tag',
    productImage: '/images/prod-accessory.svg',
    productCategory: 'Accessories',
    price: 29.5,
    stockAvailability: 2,
    productDescription:
      'Soft breathable woven sage collar with brushed gold hardware, matching leash, and heart ID tag.',
  },
];

export const INITIAL_REORDERS = [
  {
    id: 'ro-1',
    reorderId: 'RO-4001',
    ownerId: 'owner-1',
    productId: 'prod-3',
    quantity: 2,
    requestDate: '2026-12-01',
    requestStatus: 'Pending',
    notes: 'Auto-reorder for monthly bath routine.',
    restocked: false,
  },
  {
    id: 'ro-2',
    reorderId: 'RO-4002',
    ownerId: 'owner-3',
    productId: 'prod-6',
    quantity: 1,
    requestDate: '2026-11-30',
    requestStatus: 'Approved',
    notes: 'Medium size sage collar restock requested.',
    restocked: false,
  },
  {
    id: 'ro-3',
    reorderId: 'RO-4003',
    ownerId: 'owner-2',
    productId: 'prod-4',
    quantity: 3,
    requestDate: '2026-11-26',
    requestStatus: 'Received',
    notes: 'Delivered and added to clinic inventory.',
    restocked: true,
  },
];

export const INITIAL_VET_RECORDS = [
  {
    id: 'vet-1',
    recordId: 'VET-5001',
    petId: 'pet-1',
    doctorName: 'Dr. Elena Vance',
    appointmentDate: '2026-11-20',
    diagnosis: 'Healthy annual exam; mild seasonal paw itchiness.',
    prescription: 'Omega-3 Fish Oil 1 softgel daily for 30 days',
    vaccinationDetails: 'Rabies Booster (1-Year) & DHPP — Batch #RB-882',
    nextVisitDate: '2027-05-20',
  },
  {
    id: 'vet-2',
    recordId: 'VET-5002',
    petId: 'pet-2',
    doctorName: 'Dr. Marcus Bennett',
    appointmentDate: '2026-11-28',
    diagnosis: 'Routine immunization visit; ideal weight and dental health.',
    prescription: 'None required; continue hairball control diet',
    vaccinationDetails: 'FVRCP Annual Booster — Batch #FV-310',
    nextVisitDate: '2027-11-28',
  },
  {
    id: 'vet-3',
    recordId: 'VET-5003',
    petId: 'pet-4',
    doctorName: 'Dr. Elena Vance',
    appointmentDate: '2026-11-12',
    diagnosis: 'Minor ear canal irritation (left ear).',
    prescription: 'Soothing Veterinary Ear Drops — 3 drops twice daily for 7 days',
    vaccinationDetails: 'Bordetella Oral Vaccine — Batch #BD-419',
    nextVisitDate: '2026-12-15',
  },
];
