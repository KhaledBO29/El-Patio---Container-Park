import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { initialReservations, type Reservation } from './data'

type Store = { reservations: Reservation[]; nextCode: number; addReservation: (reservation: Omit<Reservation, 'code' | 'status'>) => Reservation; updateStatus: (code: string, status: Reservation['status']) => void; reset: () => void }
export const useStore = create<Store>()(persist((set, get) => ({
  reservations: initialReservations,
  nextCode: 104,
  addReservation: (reservation) => {
    const created: Reservation = { ...reservation, code: `PATIO-${get().nextCode}`, status: 'Pendiente' }
    set((state) => ({ reservations: [created, ...state.reservations], nextCode: state.nextCode + 1 }))
    return created
  },
  updateStatus: (code, status) => set((state) => ({ reservations: state.reservations.map((r) => r.code === code ? { ...r, status } : r) })),
  reset: () => set({ reservations: initialReservations, nextCode: 104 }),
}), { name: 'elpatio.beta.v1' }))
