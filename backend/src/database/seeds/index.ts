import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'travel_saas',
  synchronize: true,
  entities: ['src/**/*.entity.ts'],
});

async function seed() {
  await AppDataSource.initialize();
  console.log('🌱 Starting database seed...');

  const tenantRepo = AppDataSource.getRepository('tenants');
  const userRepo = AppDataSource.getRepository('users');
  const flightRepo = AppDataSource.getRepository('flights');
  const hotelRepo = AppDataSource.getRepository('hotels');
  const tourRepo = AppDataSource.getRepository('tours');

  // --- TENANT ---
  let tenant = await tenantRepo.findOne({ where: { slug: 'demo' } });
  if (!tenant) {
    tenant = tenantRepo.create({
      slug: 'demo',
      name: 'Demo Travel Agency',
      email: 'admin@demo.com',
      phone: '+62-21-5551234',
      address: 'Jl. Sudirman No. 1, Jakarta Pusat',
      primaryColor: '#2563eb',
      secondaryColor: '#1d4ed8',
      status: 'active',
      plan: 'professional',
      settings: {
        currency: 'IDR',
        timezone: 'Asia/Jakarta',
        language: 'id',
        enableFlights: true,
        enableHotels: true,
        enableTours: true,
        markupPercentage: 5,
      },
    });
    tenant = await tenantRepo.save(tenant);
    console.log('✅ Tenant created:', tenant.slug);
  }

  // --- USERS ---
  const hashedPass = await bcrypt.hash('password123', 12);

  const users = [
    { email: 'superadmin@travelsaas.com', firstName: 'Super', lastName: 'Admin', role: 'super_admin', tenantId: null },
    { email: 'admin@demo.com', firstName: 'Admin', lastName: 'Demo', role: 'tenant_admin', tenantId: tenant.id },
    { email: 'staff@demo.com', firstName: 'Staff', lastName: 'Demo', role: 'tenant_staff', tenantId: tenant.id },
    { email: 'user@demo.com', firstName: 'Budi', lastName: 'Santoso', role: 'customer', tenantId: tenant.id },
    { email: 'siti@demo.com', firstName: 'Siti', lastName: 'Rahayu', role: 'customer', tenantId: tenant.id },
  ];

  for (const u of users) {
    const exists = await userRepo.findOne({ where: { email: u.email } });
    if (!exists) {
      await userRepo.save(userRepo.create({ ...u, password: hashedPass, isActive: true, isEmailVerified: true }));
      console.log('✅ User created:', u.email);
    }
  }

  // --- FLIGHTS ---
  const flights = [
    {
      flightNumber: 'GA-401', airline: 'Garuda Indonesia',
      originCode: 'CGK', originCity: 'Jakarta', originAirport: 'Soekarno Hatta', originCountry: 'Indonesia',
      destinationCode: 'DPS', destinationCity: 'Bali', destinationAirport: 'Ngurah Rai', destinationCountry: 'Indonesia',
      departureTime: new Date('2026-07-15T06:00:00'), arrivalTime: new Date('2026-07-15T08:05:00'),
      class: 'economy', basePrice: 850000, tax: 85000, totalSeats: 180, availableSeats: 145,
      aircraftType: 'Boeing 737-800', status: 'active',
      amenities: { baggage: '20kg', meal: 'Snack', wifi: false },
    },
    {
      flightNumber: 'GA-403', airline: 'Garuda Indonesia',
      originCode: 'CGK', originCity: 'Jakarta', originAirport: 'Soekarno Hatta', originCountry: 'Indonesia',
      destinationCode: 'DPS', destinationCity: 'Bali', destinationAirport: 'Ngurah Rai', destinationCountry: 'Indonesia',
      departureTime: new Date('2026-07-15T09:30:00'), arrivalTime: new Date('2026-07-15T11:35:00'),
      class: 'business', basePrice: 2500000, tax: 250000, totalSeats: 36, availableSeats: 20,
      aircraftType: 'Airbus A330', status: 'active',
      amenities: { baggage: '30kg', meal: 'Full Meal', wifi: true, entertainment: true },
    },
    {
      flightNumber: 'ID-7502', airline: 'Batik Air',
      originCode: 'CGK', originCity: 'Jakarta', originAirport: 'Soekarno Hatta', originCountry: 'Indonesia',
      destinationCode: 'JOG', destinationCity: 'Yogyakarta', destinationAirport: 'Adisutjipto', destinationCountry: 'Indonesia',
      departureTime: new Date('2026-07-16T07:15:00'), arrivalTime: new Date('2026-07-16T08:20:00'),
      class: 'economy', basePrice: 650000, tax: 65000, totalSeats: 162, availableSeats: 88,
      aircraftType: 'Boeing 737 MAX', status: 'active',
      amenities: { baggage: '20kg', meal: 'Snack' },
    },
    {
      flightNumber: 'QG-170', airline: 'Citilink',
      originCode: 'CGK', originCity: 'Jakarta', originAirport: 'Halim Perdanakusuma', originCountry: 'Indonesia',
      destinationCode: 'PLM', destinationCity: 'Palembang', destinationAirport: 'Sultan Mahmud Badaruddin II', destinationCountry: 'Indonesia',
      departureTime: new Date('2026-07-17T11:00:00'), arrivalTime: new Date('2026-07-17T12:15:00'),
      class: 'economy', basePrice: 450000, tax: 45000, totalSeats: 180, availableSeats: 120,
      aircraftType: 'Airbus A320', status: 'active',
      amenities: { baggage: '15kg' },
    },
    {
      flightNumber: 'SQ-954', airline: 'Singapore Airlines',
      originCode: 'CGK', originCity: 'Jakarta', originAirport: 'Soekarno Hatta', originCountry: 'Indonesia',
      destinationCode: 'SIN', destinationCity: 'Singapore', destinationAirport: 'Changi Airport', destinationCountry: 'Singapore',
      departureTime: new Date('2026-07-20T13:45:00'), arrivalTime: new Date('2026-07-20T17:00:00'),
      class: 'economy', basePrice: 3200000, tax: 320000, totalSeats: 200, availableSeats: 60,
      aircraftType: 'Airbus A380', status: 'active',
      amenities: { baggage: '30kg', meal: 'Full Meal', wifi: true, entertainment: true },
    },
    {
      flightNumber: 'JT-581', airline: 'Lion Air',
      originCode: 'CGK', originCity: 'Jakarta', originAirport: 'Soekarno Hatta', originCountry: 'Indonesia',
      destinationCode: 'BPN', destinationCity: 'Balikpapan', destinationAirport: 'Sultan Aji Muhammad Sulaiman', destinationCountry: 'Indonesia',
      departureTime: new Date('2026-07-18T14:20:00'), arrivalTime: new Date('2026-07-18T17:10:00'),
      class: 'economy', basePrice: 980000, tax: 98000, totalSeats: 189, availableSeats: 150,
      aircraftType: 'Boeing 737-900', status: 'active',
      amenities: { baggage: '20kg' },
    },
  ];

  for (const f of flights) {
    const exists = await flightRepo.findOne({ where: { flightNumber: f.flightNumber, tenantId: tenant.id } });
    if (!exists) {
      await flightRepo.save(flightRepo.create({ ...f, tenantId: tenant.id }));
      console.log('✅ Flight created:', f.flightNumber);
    }
  }

  // --- HOTELS ---
  const hotels = [
    {
      name: 'The Mulia Bali', city: 'Bali', country: 'Indonesia',
      address: 'Jl. Raya Nusa Dua Selatan, Nusa Dua, Bali',
      description: 'Resort mewah bintang 5 di tepi pantai Nusa Dua dengan pemandangan laut yang menakjubkan.',
      starRating: 5, reviewScore: 9.4, reviewCount: 1250, isActive: true,
      checkInTime: '15:00', checkOutTime: '12:00',
      amenities: ['WiFi Gratis', 'Kolam Renang', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Pantai Pribadi', 'Concierge 24 Jam'],
      rooms: [
        { type: 'Deluxe Room', description: 'Kamar deluxe dengan pemandangan taman', basePrice: 2500000, maxOccupancy: 2, availableRooms: 20, amenities: ['AC', 'TV', 'Mini Bar', 'Bathtub'] },
        { type: 'Ocean Suite', description: 'Suite mewah menghadap lautan', basePrice: 6500000, maxOccupancy: 2, availableRooms: 8, amenities: ['AC', 'TV', 'Jacuzzi', 'Butler Service', 'Balkon'] },
        { type: 'Villa Pool', description: 'Villa pribadi dengan kolam renang', basePrice: 12000000, maxOccupancy: 4, availableRooms: 4, amenities: ['Private Pool', 'AC', 'TV', 'Dapur', 'Butler'] },
      ],
    },
    {
      name: 'Ayana Resort Bali', city: 'Bali', country: 'Indonesia',
      address: 'Jl. Karang Mas Sejahtera, Jimbaran, Bali',
      description: 'Resort ikonik di atas tebing Jimbaran dengan rock bar terkenal di dunia.',
      starRating: 5, reviewScore: 9.1, reviewCount: 890, isActive: true,
      checkInTime: '14:00', checkOutTime: '12:00',
      amenities: ['WiFi Gratis', 'Kolam Renang', 'Spa', 'Rock Bar', 'Restaurant', 'Pantai Privat'],
      rooms: [
        { type: 'Deluxe Ocean View', description: 'Kamar dengan view samudra Hindia', basePrice: 3200000, maxOccupancy: 2, availableRooms: 15, amenities: ['AC', 'TV', 'Balkon', 'Mini Bar'] },
        { type: 'Cliff Suite', description: 'Suite di tepi tebing', basePrice: 8500000, maxOccupancy: 2, availableRooms: 5, amenities: ['AC', 'TV', 'Jacuzzi', 'Balkon Laut'] },
      ],
    },
    {
      name: 'Hyatt Regency Yogyakarta', city: 'Yogyakarta', country: 'Indonesia',
      address: 'Jl. Palagan Tentara Pelajar, Yogyakarta',
      description: 'Hotel bintang 5 modern di Yogyakarta dengan pemandangan Gunung Merapi.',
      starRating: 5, reviewScore: 8.8, reviewCount: 654, isActive: true,
      checkInTime: '14:00', checkOutTime: '12:00',
      amenities: ['WiFi Gratis', 'Kolam Renang', 'Spa', 'Gym', 'Restaurant', 'Shuttle Bandara'],
      rooms: [
        { type: 'Standard Room', description: 'Kamar modern dengan view kota', basePrice: 1200000, maxOccupancy: 2, availableRooms: 40, amenities: ['AC', 'TV', 'Work Desk'] },
        { type: 'Regency Club', description: 'Kamar premium dengan akses lounge eksklusif', basePrice: 2200000, maxOccupancy: 2, availableRooms: 12, amenities: ['AC', 'TV', 'Lounge Access', 'Breakfast'] },
      ],
    },
    {
      name: 'Four Points by Sheraton Jakarta', city: 'Jakarta', country: 'Indonesia',
      address: 'Jl. Gatot Subroto, Jakarta Selatan',
      description: 'Hotel bisnis bintang 4 di jantung Jakarta Selatan dekat pusat bisnis.',
      starRating: 4, reviewScore: 8.3, reviewCount: 1100, isActive: true,
      checkInTime: '15:00', checkOutTime: '12:00',
      amenities: ['WiFi Gratis', 'Kolam Renang', 'Gym', 'Restaurant', 'Business Center', 'Meeting Room'],
      rooms: [
        { type: 'Superior Room', description: 'Kamar nyaman untuk perjalanan bisnis', basePrice: 800000, maxOccupancy: 2, availableRooms: 60, amenities: ['AC', 'TV', 'Work Desk', 'Safe'] },
        { type: 'Junior Suite', description: 'Suite untuk keluarga', basePrice: 1500000, maxOccupancy: 3, availableRooms: 10, amenities: ['AC', 'TV', 'Sofa Bed', 'Bathtub'] },
      ],
    },
  ];

  for (const h of hotels) {
    const exists = await hotelRepo.findOne({ where: { name: h.name, tenantId: tenant.id } });
    if (!exists) {
      await hotelRepo.save(hotelRepo.create({ ...h, tenantId: tenant.id }));
      console.log('✅ Hotel created:', h.name);
    }
  }

  // --- TOURS ---
  const tours = [
    {
      name: 'Bali Romantic Escape 4H3M',
      destination: 'Bali', country: 'Indonesia', type: 'beach',
      durationDays: 4, durationNights: 3,
      pricePerPerson: 3500000, priceChild: 2500000,
      minPersons: 2, maxPersons: 20, availableSlots: 18,
      shortDescription: 'Nikmati keindahan Bali dengan paket romantis terbaik.',
      description: 'Paket wisata Bali lengkap yang mencakup kunjungan ke Tanah Lot, Tegalalang Rice Terrace, Uluwatu, dan pantai-pantai eksotis Bali. Cocok untuk bulan madu dan pasangan.',
      includes: ['Tiket PP Jakarta-Bali', 'Hotel Bintang 4 (3 malam)', 'Airport Transfer', 'Tour Guide lokal', 'Makan 3x sehari', 'Tiket masuk objek wisata'],
      excludes: ['Biaya pribadi', 'Tips guide', 'Oleh-oleh', 'Pengeluaran di luar itinerary'],
      isFeatured: true, isActive: true,
      tags: ['Romantis', 'Pantai', 'Honeymoon', 'Bali'],
      departureDates: ['2026-07-20', '2026-07-27', '2026-08-03', '2026-08-10'],
      itinerary: [
        { day: 1, title: 'Tiba di Bali', description: 'Tiba di Bandara Ngurah Rai, check-in hotel, makan malam di Jimbaran Beach.', meals: ['Makan Malam'], accommodation: 'Hotel Bintang 4 Kuta' },
        { day: 2, title: 'Wisata Ubud', description: 'Tegalalang Rice Terrace, Monkey Forest, Pasar Seni Ubud, Kecak Dance di Uluwatu.', meals: ['Sarapan', 'Makan Siang', 'Makan Malam'], accommodation: 'Hotel Bintang 4 Kuta' },
        { day: 3, title: 'Tanah Lot & Pantai', description: 'Kunjungi Tanah Lot, bermain di Pantai Seminyak dan Pantai Kuta.', meals: ['Sarapan', 'Makan Siang', 'Makan Malam'], accommodation: 'Hotel Bintang 4 Kuta' },
        { day: 4, title: 'Kepulangan', description: 'Sarapan, check-out, transfer ke bandara.', meals: ['Sarapan'], accommodation: '' },
      ],
    },
    {
      name: 'Raja Ampat Adventure 5H4M',
      destination: 'Raja Ampat', country: 'Indonesia', type: 'adventure',
      durationDays: 5, durationNights: 4,
      pricePerPerson: 8500000, priceChild: 6000000,
      minPersons: 4, maxPersons: 12, availableSlots: 8,
      shortDescription: 'Jelajahi surga bawah laut Raja Ampat yang menakjubkan.',
      description: 'Paket snorkeling dan diving di Raja Ampat, Papua Barat. Nikmati keindahan bawah laut terbaik di dunia dengan spot-spot diving kelas dunia.',
      includes: ['Tiket PP Jakarta-Sorong', 'Speed Boat Tour', 'Penginapan di Homestay lokal (4 malam)', 'Peralatan snorkeling', 'Makan 3x sehari', 'Guide lokal berpengalaman'],
      excludes: ['Peralatan diving', 'Biaya diving', 'Asuransi perjalanan', 'Biaya pribadi'],
      isFeatured: true, isActive: true,
      tags: ['Diving', 'Snorkeling', 'Adventure', 'Papua', 'Nature'],
      departureDates: ['2026-08-01', '2026-08-15', '2026-09-01'],
      itinerary: [
        { day: 1, title: 'Tiba di Sorong', description: 'Tiba di Sorong, transfer ke Raja Ampat via speedboat.', meals: ['Makan Malam'], accommodation: 'Homestay Coral View' },
        { day: 2, title: 'Misool Island', description: 'Snorkeling di Misool, Blue Water Mangrove, Laguna.', meals: ['Sarapan', 'Makan Siang', 'Makan Malam'], accommodation: 'Homestay Coral View' },
        { day: 3, title: 'Wayag Island', description: 'Pendakian Wayag untuk view panorama Raja Ampat.', meals: ['Sarapan', 'Makan Siang', 'Makan Malam'], accommodation: 'Homestay Coral View' },
        { day: 4, title: 'Cape Kri Diving', description: 'Spot diving Cape Kri dengan ikan terbanyak di dunia.', meals: ['Sarapan', 'Makan Siang', 'Makan Malam'], accommodation: 'Homestay Coral View' },
        { day: 5, title: 'Kepulangan', description: 'Sarapan, transfer ke Sorong, penerbangan pulang.', meals: ['Sarapan'], accommodation: '' },
      ],
    },
    {
      name: 'Yogyakarta Cultural Tour 3H2M',
      destination: 'Yogyakarta', country: 'Indonesia', type: 'cultural',
      durationDays: 3, durationNights: 2,
      pricePerPerson: 1800000, priceChild: 1200000,
      minPersons: 2, maxPersons: 25, availableSlots: 22,
      shortDescription: 'Jelajahi kekayaan budaya dan sejarah Kota Jogja.',
      description: 'Wisata budaya lengkap ke Yogyakarta mencakup Borobudur, Prambanan, Keraton Yogyakarta, dan Malioboro. Cocok untuk keluarga.',
      includes: ['Tiket PP Jakarta-Yogyakarta', 'Hotel Bintang 3 (2 malam)', 'Transport AC', 'Guide lokal', 'Tiket masuk semua objek wisata', 'Makan 2x sehari'],
      excludes: ['Biaya pribadi', 'Oleh-oleh', 'Makan malam hari pertama'],
      isFeatured: false, isActive: true,
      tags: ['Budaya', 'Sejarah', 'Keluarga', 'Jogja', 'Borobudur'],
      departureDates: ['2026-07-18', '2026-07-25', '2026-08-01', '2026-08-08', '2026-08-15'],
      itinerary: [
        { day: 1, title: 'Tiba & Malioboro', description: 'Tiba di Yogyakarta, check-in, jalan-jalan di Malioboro dan Keraton Yogyakarta.', meals: ['Makan Siang'], accommodation: 'Hotel Bintang 3 Malioboro' },
        { day: 2, title: 'Borobudur & Prambanan', description: 'Sunrise di Borobudur, lanjut ke Candi Prambanan, makan siang khas Jogja.', meals: ['Sarapan', 'Makan Siang', 'Makan Malam'], accommodation: 'Hotel Bintang 3 Malioboro' },
        { day: 3, title: 'Kepulangan', description: 'Sarapan, belanja oleh-oleh Bakpia, transfer ke bandara.', meals: ['Sarapan'], accommodation: '' },
      ],
    },
    {
      name: 'Singapore City Break 4H3M',
      destination: 'Singapore', country: 'Singapura', type: 'city',
      durationDays: 4, durationNights: 3,
      pricePerPerson: 6500000, priceChild: 4500000,
      minPersons: 2, maxPersons: 20, availableSlots: 15,
      shortDescription: 'Liburan seru ke negara singa yang modern dan bersih.',
      description: 'Paket wisata internasional ke Singapura mencakup Gardens by the Bay, Universal Studios, Marina Bay Sands, Sentosa Island, dan Orchard Road.',
      includes: ['Tiket PP Jakarta-Singapore', 'Hotel Bintang 4 (3 malam)', 'Airport Transfer', 'Tiket Universal Studios', 'Tour Guide', 'Makan 2x sehari'],
      excludes: ['Visa (jika diperlukan)', 'Biaya pribadi', 'Belanja', 'Makanan di luar itinerary'],
      isFeatured: true, isActive: true,
      tags: ['Internasional', 'City Tour', 'Keluarga', 'Singapore', 'Universal Studios'],
      departureDates: ['2026-07-25', '2026-08-08', '2026-08-22', '2026-09-05'],
      itinerary: [
        { day: 1, title: 'Tiba di Singapore', description: 'Tiba di Changi Airport, check-in, makan malam di Clarke Quay.', meals: ['Makan Malam'], accommodation: 'Hotel Bintang 4 Orchard' },
        { day: 2, title: 'Universal Studios', description: 'Seharian di Universal Studios Sentosa Island.', meals: ['Sarapan', 'Makan Siang'], accommodation: 'Hotel Bintang 4 Orchard' },
        { day: 3, title: 'Marina Bay & Gardens', description: 'Marina Bay Sands, Gardens by the Bay, Merlion Park, Orchard Road.', meals: ['Sarapan', 'Makan Malam'], accommodation: 'Hotel Bintang 4 Orchard' },
        { day: 4, title: 'Kepulangan', description: 'Sarapan, Chinatown, transfer ke Changi Airport.', meals: ['Sarapan'], accommodation: '' },
      ],
    },
  ];

  for (const t of tours) {
    const exists = await tourRepo.findOne({ where: { name: t.name, tenantId: tenant.id } });
    if (!exists) {
      await tourRepo.save(tourRepo.create({ ...t, tenantId: tenant.id }));
      console.log('✅ Tour created:', t.name);
    }
  }

  console.log('\n🎉 Database seeded successfully!');
  console.log('📧 Login credentials:');
  console.log('   Super Admin : superadmin@travelsaas.com / password123');
  console.log('   Admin Demo  : admin@demo.com / password123');
  console.log('   Staff Demo  : staff@demo.com / password123');
  console.log('   Customer    : user@demo.com / password123');
  console.log('\n🔑 Demo Tenant ID:', tenant.id);
  console.log('🌐 Subdomain: demo.travelsaas.com\n');

  await AppDataSource.destroy();
}

seed().catch(err => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
