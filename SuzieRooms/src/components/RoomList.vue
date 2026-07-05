<template>

    <div class="room-grid">

        <HotelRoomCard
            v-for="room in rooms"
            :key="room.id"
            :room="room"
        />

    </div>

</template>

<script setup lang="ts">

import HotelRoomCard from './HotelRoomCard.vue'
import type { Room } from '@/types/Room'

defineProps<{

    rooms: Room[]

}>()

</script>

<style scoped>

.room-grid{

    display:grid;

    grid-template-columns:repeat(auto-fit,minmax(320px,1fr));

    gap:30px;

    padding:40px;

}

</style>