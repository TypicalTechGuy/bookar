import type { BookingStatus, VehicleStatus } from './data';

export type Tone = 'brand' | 'green' | 'amber' | 'rose' | 'slate' | 'sky';

const bookingMap: Record<BookingStatus, { label: string; tone: Tone }> = {
	confirmed: { label: 'Confirmed', tone: 'brand' },
	pending: { label: 'Pending', tone: 'amber' },
	active: { label: 'Active', tone: 'green' },
	completed: { label: 'Completed', tone: 'slate' },
	cancelled: { label: 'Cancelled', tone: 'rose' }
};

const vehicleMap: Record<VehicleStatus, { label: string; tone: Tone }> = {
	available: { label: 'Available', tone: 'green' },
	rented: { label: 'Rented', tone: 'brand' },
	maintenance: { label: 'Maintenance', tone: 'amber' }
};

export function bookingStatus(s: BookingStatus) {
	return bookingMap[s];
}

export function vehicleStatus(s: VehicleStatus) {
	return vehicleMap[s];
}

export const toneClasses: Record<Tone, string> = {
	brand: 'bg-brand-50 text-brand-700 ring-brand-200',
	green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
	amber: 'bg-amber-50 text-amber-700 ring-amber-200',
	rose: 'bg-rose-50 text-rose-700 ring-rose-200',
	slate: 'bg-ink-100 text-ink-600 ring-ink-200',
	sky: 'bg-sky-50 text-sky-700 ring-sky-200'
};
