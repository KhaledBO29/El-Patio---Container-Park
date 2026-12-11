import { create } from "zustand";
import { persist } from "zustand/middleware";
import { initialReservations, type Reservation } from "./data";

type Store = {
  reservations: Reservation[];
  nextCode: number;
  addReservation: (
    reservation: Omit<Reservation, "code" | "status">,
  ) => Reservation;
  upsertReservation: (reservation: Reservation) => void;
  syncReservations: (reservations: Reservation[], nextCode?: number) => void;
  updateStatus: (code: string, status: Reservation["status"]) => void;
  reset: () => void;
};
export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      reservations: initialReservations,
      nextCode: 104,
      addReservation: (reservation) => {
        const created: Reservation = {
          ...reservation,
          code: `PATIO-${get().nextCode}`,
          status: "Pendiente",
        };
        set((state) => ({
          reservations: [created, ...state.reservations],
          nextCode: state.nextCode + 1,
        }));
        return created;
      },
      upsertReservation: (reservation) =>
        set((state) => ({
          reservations: [
            reservation,
            ...state.reservations.filter(
              (item) => item.code !== reservation.code,
            ),
          ],
          nextCode: Math.max(
            state.nextCode,
            Number(reservation.code.split("-")[1]) + 1,
          ),
        })),
      syncReservations: (reservations, nextCode) =>
        set((state) => ({
          reservations,
          nextCode: nextCode ?? state.nextCode,
        })),
      updateStatus: (code, status) =>
        set((state) => ({
          reservations: state.reservations.map((r) =>
            r.code === code ? { ...r, status } : r,
          ),
        })),
      reset: () => set({ reservations: initialReservations, nextCode: 104 }),
    }),
    { name: "elpatio.beta.v1" },
  ),
);
