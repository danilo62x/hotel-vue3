import { defineStore } from 'pinia'
import { ref } from 'vue'
import { GUESTS, RATES, RESERVATIONS, ROOMS, ROOM_TYPES, photoUrl } from '@/data/mock'
import { nights } from '@/lib/format'
import type {
  Channel,
  Guest,
  RateEntry,
  Reservation,
  ReservationStatus,
  Room,
  RoomStatus,
  RoomType,
} from '@/data/types'
import type { ReservationFilters } from '@/data/query'

interface NewReservationInput {
  guestId: number
  roomTypeId: number
  roomId?: number | null
  checkIn: string
  checkOut: string
  guests: number
  channel: Channel
  notes?: string
}

let seq = 5000
const nextId = () => ++seq

const DEFAULT_FILTERS: ReservationFilters = { query: '', status: '', channel: '', from: '', to: '' }

export const usePmsStore = defineStore(
  'ht-pms',
  () => {
    const roomTypes = ref<RoomType[]>(ROOM_TYPES)
    const rooms = ref<Room[]>(ROOMS)
    const reservations = ref<Reservation[]>(RESERVATIONS)
    const guests = ref<Guest[]>(GUESTS)
    const rates = ref<RateEntry[]>(RATES)
    const filters = ref<ReservationFilters>({ ...DEFAULT_FILTERS })

    function createReservation(input: NewReservationInput): Reservation {
      const id = nextId()
      const rt = roomTypes.value.find((r) => r.id === input.roomTypeId)
      const total = (rt?.baseRate ?? 0) * Math.max(1, nights(input.checkIn, input.checkOut))
      const reservation: Reservation = {
        id,
        code: `HT-${3000 + id}`,
        guestId: input.guestId,
        roomTypeId: input.roomTypeId,
        roomId: input.roomId ?? null,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        guests: input.guests,
        status: 'confirmada',
        channel: input.channel,
        total,
        paid: 0,
        notes: input.notes ?? '',
        createdAt: new Date().toISOString(),
      }
      reservations.value = [reservation, ...reservations.value]
      return reservation
    }

    function setReservationStatus(id: number, status: ReservationStatus) {
      reservations.value = reservations.value.map((r) => (r.id === id ? { ...r, status } : r))
    }

    function checkIn(reservationId: number, roomId: number) {
      reservations.value = reservations.value.map((r) =>
        r.id === reservationId ? { ...r, status: 'checkin', roomId } : r
      )
      rooms.value = rooms.value.map((rm) => (rm.id === roomId ? { ...rm, status: 'ocupado' } : rm))
    }

    function checkOut(reservationId: number) {
      const res = reservations.value.find((r) => r.id === reservationId)
      reservations.value = reservations.value.map((r) =>
        r.id === reservationId ? { ...r, status: 'checkout', paid: r.total } : r
      )
      if (res?.roomId) {
        rooms.value = rooms.value.map((rm) => (rm.id === res.roomId ? { ...rm, status: 'limpeza' } : rm))
      }
    }

    function setRoomStatus(roomId: number, status: RoomStatus) {
      rooms.value = rooms.value.map((rm) => (rm.id === roomId ? { ...rm, status } : rm))
    }

    function setRate(roomTypeId: number, date: string, rate: number) {
      rates.value = rates.value.map((e) =>
        e.roomTypeId === roomTypeId && e.date === date ? { ...e, rate } : e
      )
    }

    function toggleClosed(roomTypeId: number, date: string) {
      rates.value = rates.value.map((e) =>
        e.roomTypeId === roomTypeId && e.date === date ? { ...e, closed: !e.closed } : e
      )
    }

    function addGuest(g: Omit<Guest, 'id' | 'stays'> & { stays?: number }): Guest {
      const id = nextId()
      const guest: Guest = { ...g, id, stays: g.stays ?? 0 }
      guests.value = [guest, ...guests.value]
      return guest
    }

    function setFilters(patch: Partial<ReservationFilters>) {
      filters.value = { ...filters.value, ...patch }
    }
    function resetFilters() {
      filters.value = { ...DEFAULT_FILTERS }
    }

    function reset() {
      roomTypes.value = ROOM_TYPES
      rooms.value = ROOMS
      reservations.value = RESERVATIONS
      guests.value = GUESTS
      rates.value = RATES
      filters.value = { ...DEFAULT_FILTERS }
    }

    return {
      roomTypes,
      rooms,
      reservations,
      guests,
      rates,
      filters,
      createReservation,
      setReservationStatus,
      checkIn,
      checkOut,
      setRoomStatus,
      setRate,
      toggleClosed,
      addGuest,
      setFilters,
      resetFilters,
      reset,
    }
  },
  {
    persist: {
      key: 'ht-pms',
      // persist mutable data + filters; room types/rates regenerated from mock are large but fine for a template
      pick: ['rooms', 'reservations', 'guests', 'rates', 'filters'],
    },
  }
)

export { photoUrl }
