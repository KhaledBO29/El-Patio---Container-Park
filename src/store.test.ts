import { beforeEach, describe, expect, it } from 'vitest'
import { useStore } from './store'

describe('reservation store', () => {
  beforeEach(() => useStore.getState().reset())
  it('starts with the demonstration records and code sequence', () => {
    expect(useStore.getState().reservations.map((r) => r.code)).toEqual(['PATIO-101', 'PATIO-102', 'PATIO-103'])
  })
  it('creates sequential pending reservations', () => {
    const input = { name: 'Demo Visitor', phone: '3000000000', date: '2026-12-12', time: '19:00', guests: 2, zone: 'Central / Tarima', occasion: 'Salida con amigos' }
    expect(useStore.getState().addReservation(input)).toMatchObject({ code: 'PATIO-104', status: 'Pendiente' })
    expect(useStore.getState().addReservation(input).code).toBe('PATIO-105')
  })
  it('updates the selected reservation status', () => {
    useStore.getState().updateStatus('PATIO-102', 'Confirmada')
    expect(useStore.getState().reservations.find((r) => r.code === 'PATIO-102')?.status).toBe('Confirmada')
    expect(useStore.getState().reservations.find((r) => r.code === 'PATIO-101')?.status).toBe('Confirmada')
  })
})
