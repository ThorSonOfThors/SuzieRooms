<template>
    <div class="room-card">

        <img
            :src="room.imageUrl"
            :alt="room.title"
            class="room-image"
        >

        <div class="room-content">

            <h2>{{ room.title }}</h2>

            <p class="description">
                {{ room.description }}
            </p>

            <div class="details">

                <span>👥 {{ room.capacity }} Guests</span>

                <span>🛏 {{ room.beds }} Bed<span v-if="room.beds > 1">s</span></span>

                <span>🛁 {{ room.bathrooms }} Bathroom<span v-if="room.bathrooms > 1">s</span></span>

                <span>📐 {{ room.size }} m²</span>

            </div>

            <div class="footer">

                <div class="price">
                    ${{ room.pricePerNight }}
                    <span>/ night</span>
                </div>

                <RouterLink
                    class="details-button"
                    :to="`/rooms/${room.id}`"
                >
                    View Details
                </RouterLink>

            </div>

        </div>

    </div>
</template>

<script setup lang="ts">
import type { Room } from '@/types/Room'

defineProps<{
    room: Room
}>()
</script>

<style scoped>

.room-card{
    background:white;
    border-radius:12px;
    overflow:hidden;
    box-shadow:0 2px 10px rgba(0,0,0,.1);

    display:flex;
    flex-direction:column;

    transition:.2s;
}

.room-card:hover{
    transform:translateY(-4px);
}

.room-image{
    width:100%;
    height:220px;
    object-fit:cover;
}

.room-content{
    padding:20px;

    display:flex;
    flex-direction:column;
    gap:15px;
}

.description{
    color:#555;
}

.details{

    display:grid;

    grid-template-columns:repeat(2,1fr);

    gap:10px;

    font-size:14px;
}

.footer{

    display:flex;

    justify-content:space-between;

    align-items:center;

    margin-top:auto;
}

.price{

    font-size:24px;

    font-weight:bold;

    color:#0d6efd;
}

.price span{

    font-size:14px;

    color:gray;
}

.details-button{

    background:#0d6efd;

    color:white;

    text-decoration:none;

    padding:10px 18px;

    border-radius:8px;
}

.details-button:hover{

    background:#0b5ed7;
}

</style>