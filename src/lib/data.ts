export type BookingStatus = 'confirmed' | 'pending' | 'active' | 'completed' | 'cancelled';
export type VehicleStatus = 'available' | 'rented' | 'maintenance';

export interface Booking {
	id: string;
	customer: string;
	email: string;
	vehicle: string;
	category: string;
	pickup: string;
	dropoff: string;
	start: string;
	end: string;
	days: number;
	total: number;
	status: BookingStatus;
}

export interface Vehicle {
	id: string;
	name: string;
	plate: string;
	category: string;
	seats: number;
	transmission: 'Automatic' | 'Manual';
	fuel: string;
	rate: number;
	status: VehicleStatus;
	utilization: number;
	imageUrl?: string | null;
}

export interface Customer {
	id: string;
	name: string;
	email: string;
	phone: string;
	bookings: number;
	spent: number;
	joined: string;
	tier: 'New' | 'Regular' | 'VIP';
}

export interface Kpi {
	label: string;
	value: string;
	delta: number;
	hint: string;
}

// Mock figures are stored in a USD-equivalent base; present them in Indonesian Rupiah.
const IDR_PER_USD = 16000;
const money = (n: number) =>
	new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
		n * IDR_PER_USD
	);

export { money };

export const kpis: Kpi[] = [
	{ label: 'Total revenue', value: money(148620), delta: 12.4, hint: 'vs. last month' },
	{ label: 'Active bookings', value: '38', delta: 8.1, hint: 'vs. last month' },
	{ label: 'Fleet utilization', value: '72%', delta: 3.6, hint: 'vs. last month' },
	{ label: 'New customers', value: '124', delta: -2.3, hint: 'vs. last month' }
];

export const revenueByMonth = [
	{ month: 'Jan', value: 8400 },
	{ month: 'Feb', value: 9600 },
	{ month: 'Mar', value: 11200 },
	{ month: 'Apr', value: 10400 },
	{ month: 'May', value: 12800 },
	{ month: 'Jun', value: 15200 },
	{ month: 'Jul', value: 18400 },
	{ month: 'Aug', value: 19800 },
	{ month: 'Sep', value: 16600 },
	{ month: 'Oct', value: 14200 },
	{ month: 'Nov', value: 12600 },
	{ month: 'Dec', value: 13800 }
];

export const bookings: Booking[] = [
	{
		id: 'BK-1042',
		customer: 'Amara Okafor',
		email: 'amara.okafor@mail.com',
		vehicle: 'Toyota Camry',
		category: 'Sedan',
		pickup: 'Jakarta Pusat',
		dropoff: 'Bandara Halim Perdanakusuma',
		start: '2026-10-14',
		end: '2026-10-18',
		days: 4,
		total: 236,
		status: 'confirmed'
	},
	{
		id: 'BK-1041',
		customer: 'Liam Becker',
		email: 'liam.becker@mail.com',
		vehicle: 'Tesla Model 3',
		category: 'Electric',
		pickup: 'Bandara Soekarno-Hatta',
		dropoff: 'Jakarta Pusat',
		start: '2026-10-13',
		end: '2026-10-15',
		days: 2,
		total: 178,
		status: 'active'
	},
	{
		id: 'BK-1040',
		customer: 'Sofia Rossi',
		email: 'sofia.rossi@mail.com',
		vehicle: 'Jeep Wrangler',
		category: 'SUV',
		pickup: 'Stasiun Gambir',
		dropoff: 'Stasiun Gambir',
		start: '2026-10-20',
		end: '2026-10-27',
		days: 7,
		total: 623,
		status: 'pending'
	},
	{
		id: 'BK-1039',
		customer: 'Daniel Kim',
		email: 'daniel.kim@mail.com',
		vehicle: 'Ford Transit',
		category: 'Van',
		pickup: 'Bandung',
		dropoff: 'Bandung',
		start: '2026-10-10',
		end: '2026-10-12',
		days: 2,
		total: 190,
		status: 'completed'
	},
	{
		id: 'BK-1038',
		customer: 'Priya Nair',
		email: 'priya.nair@mail.com',
		vehicle: 'BMW 5 Series',
		category: 'Luxury',
		pickup: 'Jakarta Pusat',
		dropoff: 'Bandara Halim Perdanakusuma',
		start: '2026-10-08',
		end: '2026-10-11',
		days: 3,
		total: 417,
		status: 'completed'
	},
	{
		id: 'BK-1037',
		customer: 'Marco Silva',
		email: 'marco.silva@mail.com',
		vehicle: 'Honda Civic',
		category: 'Sedan',
		pickup: 'Stasiun Gambir',
		dropoff: 'Stasiun Gambir',
		start: '2026-10-05',
		end: '2026-10-06',
		days: 1,
		total: 54,
		status: 'cancelled'
	},
	{
		id: 'BK-1036',
		customer: 'Hana Suzuki',
		email: 'hana.suzuki@mail.com',
		vehicle: 'Kia Sportage',
		category: 'SUV',
		pickup: 'Bandara Soekarno-Hatta',
		dropoff: 'Bandung',
		start: '2026-10-16',
		end: '2026-10-22',
		days: 6,
		total: 492,
		status: 'confirmed'
	},
	{
		id: 'BK-1035',
		customer: 'Omar Haddad',
		email: 'omar.haddad@mail.com',
		vehicle: 'Nissan Leaf',
		category: 'Electric',
		pickup: 'Jakarta Pusat',
		dropoff: 'Jakarta Pusat',
		start: '2026-10-03',
		end: '2026-10-04',
		days: 1,
		total: 62,
		status: 'completed'
	},
	{
		id: 'BK-1034',
		customer: 'Elena Petrova',
		email: 'elena.petrova@mail.com',
		vehicle: 'Mercedes E-Class',
		category: 'Luxury',
		pickup: 'Bandung',
		dropoff: 'Bandara Halim Perdanakusuma',
		start: '2026-10-24',
		end: '2026-10-29',
		days: 5,
		total: 745,
		status: 'pending'
	},
	{
		id: 'BK-1033',
		customer: 'Noah Williams',
		email: 'noah.williams@mail.com',
		vehicle: 'Volkswagen Golf',
		category: 'Economy',
		pickup: 'Stasiun Gambir',
		dropoff: 'Jakarta Pusat',
		start: '2026-09-30',
		end: '2026-10-02',
		days: 2,
		total: 96,
		status: 'completed'
	}
];

export const vehicles: Vehicle[] = [
	{
		id: 'V-01',
		name: 'Toyota Camry',
		plate: 'B 1201 TCA',
		category: 'Sedan',
		seats: 5,
		transmission: 'Automatic',
		fuel: 'Petrol',
		rate: 59,
		status: 'available',
		utilization: 68
	},
	{
		id: 'V-02',
		name: 'Tesla Model 3',
		plate: 'B 1202 TSA',
		category: 'Electric',
		seats: 5,
		transmission: 'Automatic',
		fuel: 'Electric',
		rate: 89,
		status: 'rented',
		utilization: 91
	},
	{
		id: 'V-03',
		name: 'Jeep Wrangler',
		plate: 'B 1203 JWA',
		category: 'SUV',
		seats: 5,
		transmission: 'Manual',
		fuel: 'Petrol',
		rate: 89,
		status: 'available',
		utilization: 74
	},
	{
		id: 'V-04',
		name: 'Ford Transit',
		plate: 'B 1204 FTA',
		category: 'Van',
		seats: 9,
		transmission: 'Manual',
		fuel: 'Diesel',
		rate: 95,
		status: 'maintenance',
		utilization: 42
	},
	{
		id: 'V-05',
		name: 'BMW 5 Series',
		plate: 'B 1205 BWA',
		category: 'Luxury',
		seats: 5,
		transmission: 'Automatic',
		fuel: 'Petrol',
		rate: 139,
		status: 'rented',
		utilization: 88
	},
	{
		id: 'V-06',
		name: 'Honda Civic',
		plate: 'B 1206 HCA',
		category: 'Sedan',
		seats: 5,
		transmission: 'Automatic',
		fuel: 'Petrol',
		rate: 54,
		status: 'available',
		utilization: 79
	},
	{
		id: 'V-07',
		name: 'Kia Sportage',
		plate: 'D 1207 KSA',
		category: 'SUV',
		seats: 5,
		transmission: 'Automatic',
		fuel: 'Hybrid',
		rate: 82,
		status: 'available',
		utilization: 63
	},
	{
		id: 'V-08',
		name: 'Nissan Leaf',
		plate: 'D 1208 NLA',
		category: 'Electric',
		seats: 5,
		transmission: 'Automatic',
		fuel: 'Electric',
		rate: 62,
		status: 'available',
		utilization: 57
	},
	{
		id: 'V-09',
		name: 'Mercedes E-Class',
		plate: 'B 1209 MEA',
		category: 'Luxury',
		seats: 5,
		transmission: 'Automatic',
		fuel: 'Petrol',
		rate: 149,
		status: 'rented',
		utilization: 94
	},
	{
		id: 'V-10',
		name: 'Volkswagen Golf',
		plate: 'L 1210 VWA',
		category: 'Economy',
		seats: 5,
		transmission: 'Manual',
		fuel: 'Petrol',
		rate: 48,
		status: 'available',
		utilization: 71
	},
	{
		id: 'V-11',
		name: 'Toyota Hiace',
		plate: 'B 1211 THA',
		category: 'Van',
		seats: 12,
		transmission: 'Manual',
		fuel: 'Diesel',
		rate: 105,
		status: 'rented',
		utilization: 83
	},
	{
		id: 'V-12',
		name: 'Hyundai Ioniq 5',
		plate: 'B 1212 HNA',
		category: 'Electric',
		seats: 5,
		transmission: 'Automatic',
		fuel: 'Electric',
		rate: 99,
		status: 'maintenance',
		utilization: 38
	}
];

export const customers: Customer[] = [
	{
		id: 'C-01',
		name: 'Amara Okafor',
		email: 'amara.okafor@mail.com',
		phone: '+62 812 555 0143',
		bookings: 12,
		spent: 2840,
		joined: '2024-03-11',
		tier: 'VIP'
	},
	{
		id: 'C-02',
		name: 'Liam Becker',
		email: 'liam.becker@mail.com',
		phone: '+62 812 555 0119',
		bookings: 7,
		spent: 1290,
		joined: '2024-08-02',
		tier: 'Regular'
	},
	{
		id: 'C-03',
		name: 'Sofia Rossi',
		email: 'sofia.rossi@mail.com',
		phone: '+62 812 555 0177',
		bookings: 4,
		spent: 940,
		joined: '2025-01-19',
		tier: 'Regular'
	},
	{
		id: 'C-04',
		name: 'Daniel Kim',
		email: 'daniel.kim@mail.com',
		phone: '+62 812 555 0128',
		bookings: 15,
		spent: 3620,
		joined: '2023-11-05',
		tier: 'VIP'
	},
	{
		id: 'C-05',
		name: 'Priya Nair',
		email: 'priya.nair@mail.com',
		phone: '+62 812 555 0166',
		bookings: 2,
		spent: 480,
		joined: '2025-06-27',
		tier: 'New'
	},
	{
		id: 'C-06',
		name: 'Marco Silva',
		email: 'marco.silva@mail.com',
		phone: '+62 812 555 0132',
		bookings: 5,
		spent: 720,
		joined: '2024-10-14',
		tier: 'Regular'
	},
	{
		id: 'C-07',
		name: 'Hana Suzuki',
		email: 'hana.suzuki@mail.com',
		phone: '+62 812 555 0154',
		bookings: 3,
		spent: 610,
		joined: '2025-04-08',
		tier: 'New'
	},
	{
		id: 'C-08',
		name: 'Omar Haddad',
		email: 'omar.haddad@mail.com',
		phone: '+62 812 555 0198',
		bookings: 9,
		spent: 1730,
		joined: '2024-05-22',
		tier: 'VIP'
	}
];

export const topVehicles = [
	{ name: 'Mercedes E-Class', category: 'Luxury', bookings: 24, revenue: 3576 },
	{ name: 'Tesla Model 3', category: 'Electric', bookings: 21, revenue: 1869 },
	{ name: 'Toyota Camry', category: 'Sedan', bookings: 19, revenue: 1121 },
	{ name: 'Jeep Wrangler', category: 'SUV', bookings: 16, revenue: 1424 },
	{ name: 'Volkswagen Golf', category: 'Economy', bookings: 14, revenue: 672 }
];

export function fleetBreakdown() {
	const counts = new Map<string, number>();
	for (const v of vehicles) counts.set(v.status, (counts.get(v.status) ?? 0) + 1);
	const total = vehicles.length;
	return [...counts.entries()].map(([status, count]) => ({
		status,
		count,
		share: Math.round((count / total) * 100)
	}));
}

