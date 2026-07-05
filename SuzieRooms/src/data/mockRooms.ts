import type { Room } from "@/types/Room";
export const mockRooms: Room[] = [

    {
        id: 1,
        title: "Deluxe King Room",
        description: "Beautiful deluxe room with king size bed.",
        imageUrl: "https://picsum.photos/600/400?random=1",
        pricePerNight: 120,
        capacity: 2,
        beds: 1,
        bathrooms: 1,
        size: 35,
        available: true
    },

    {
        id: 2,
        title: "Family Suite",
        description: "Perfect for families.",
        imageUrl: "https://picsum.photos/600/400?random=2",
        pricePerNight: 180,
        capacity: 4,
        beds: 2,
        bathrooms: 1,
        size: 55,
        available: true
    },

    {
        id: 3,
        title: "Luxury Suite",
        description: "Premium room with sea view.",
        imageUrl: "https://picsum.photos/600/400?random=3",
        pricePerNight: 320,
        capacity: 2,
        beds: 1,
        bathrooms: 2,
        size: 70,
        available: false
    }

]