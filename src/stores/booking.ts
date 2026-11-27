import { defineStore } from 'pinia'
import { ref } from 'vue'
import { addDays, todayISO } from '@/lib/format'

const initialCheckIn = todayISO()
const initialCheckOut = addDays(initialCheckIn, 2)

/** Public-site booking draft: persisted so the search survives navigation. */
export const useBookingStore = defineStore(
  'ht-booking',
  () => {
    const checkIn = ref(initialCheckIn)
    const checkOut = ref(initialCheckOut)
    const guests = ref(2)
    /** room type slug selected for the current booking flow */
    const roomTypeSlug = ref<string | null>(null)

    function setDates(ci: string, co: string) {
      checkIn.value = ci
      checkOut.value = co
    }
    function setGuests(g: number) {
      guests.value = Math.max(1, g)
    }
    function selectRoomType(slug: string | null) {
      roomTypeSlug.value = slug
    }
    function reset() {
      checkIn.value = todayISO()
      checkOut.value = addDays(todayISO(), 2)
      guests.value = 2
      roomTypeSlug.value = null
    }

    return { checkIn, checkOut, guests, roomTypeSlug, setDates, setGuests, selectRoomType, reset }
  },
  {
    persist: {
      key: 'ht-booking',
    },
  }
)
