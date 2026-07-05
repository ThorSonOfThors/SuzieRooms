<!-- LandingPage.vue -->
<template>
  <div class="landing-page">
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">Discover Your Perfect Stay</h1>
        <p class="hero-subtitle">Experience luxury and comfort in our carefully curated rooms</p>
        <div class="hero-search">
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Search by title, description, or location..."
            class="search-input"
          />
          <button @click="clearSearch" v-if="searchQuery" class="clear-search">✕</button>
          <button class="search-btn">🔍 Search</button>
        </div>
      </div>
    </section>

    <!-- Filter Section -->
    <section class="filter-section">
      <div class="filter-container">
        <div class="filter-group">
          <label>Price Range</label>
          <div class="price-range">
            <input type="number" v-model.number="priceMin" placeholder="Min" class="filter-input" />
            <span>—</span>
            <input type="number" v-model.number="priceMax" placeholder="Max" class="filter-input" />
          </div>
        </div>

        <div class="filter-group">
          <label>Capacity</label>
          <select v-model="capacityFilter" class="filter-select">
            <option value="">Any</option>
            <option value="1">1 person</option>
            <option value="2">2 persons</option>
            <option value="3">3 persons</option>
            <option value="4">4 persons</option>
            <option value="5">5+ persons</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Beds</label>
          <select v-model="bedsFilter" class="filter-select">
            <option value="">Any</option>
            <option value="1">1 bed</option>
            <option value="2">2 beds</option>
            <option value="3">3 beds</option>
            <option value="4">4+ beds</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Sort By</label>
          <select v-model="sortBy" class="filter-select">
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="capacity_desc">Capacity: High to Low</option>
            <option value="newest">Newest First</option>
          </select>
        </div>

        <button @click="resetFilters" class="reset-btn">Reset Filters</button>
      </div>
    </section>

    <!-- Rooms Grid -->
    <section class="rooms-section">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Loading amazing rooms...</p>
      </div>

      <div v-else-if="paginatedRooms.length === 0" class="no-results">
        <span class="no-results-icon">🏠</span>
        <h3>No rooms found</h3>
        <p>Try adjusting your filters or search criteria</p>
        <button @click="resetFilters" class="btn-primary">Reset Filters</button>
      </div>

      <div v-else class="rooms-grid">
        <div 
          v-for="room in paginatedRooms" 
          :key="room.id" 
          class="room-card"
          @click="goToRoomDetail(room.id)"
          :class="{ 'featured': room.featured }"
        >
          <div class="room-image-container">
            <img 
              :src="getImageUrl(room.image_urls && room.image_urls.length > 0 ? room.image_urls[getCurrentIndex(room.id)] : null)" 
              :alt="room.title"
              class="room-image"
              @error="handleImageError"
            />
            <div class="room-badges">
              <span v-if="room.available" class="badge available">Available</span>
              <span v-else class="badge unavailable">Unavailable</span>
              <span v-if="room.image_urls && room.image_urls.length > 1" class="badge gallery">
                📷 {{ room.image_urls.length }}
              </span>
            </div>
            <div v-if="room.image_urls && room.image_urls.length > 1" class="image-nav">
              <button @click.stop="prevImage(room.id, $event)" class="nav-btn">‹</button>
              <span class="image-counter">{{ getCurrentIndex(room.id) + 1 }}/{{ room.image_urls.length }}</span>
              <button @click.stop="nextImage(room.id, $event)" class="nav-btn">›</button>
            </div>
          </div>

          <div class="room-content">
            <div class="room-header">
              <h3 class="room-title">{{ room.title }}</h3>
              <div class="room-rating">
                <span class="stars">★★★★★</span>
                <span class="rating">4.8</span>
              </div>
            </div>

            <p class="room-description">{{ truncateText(room.description, 120) }}</p>

            <div class="room-address" @mouseenter="showMapTooltip(room)" @mouseleave="hideMapTooltip">
              <span class="address-icon">📍</span>
              <span class="address-text">{{ room.address || 'No address provided' }}</span>
              
              <!-- Map Tooltip -->
              <div 
                v-if="hoveredRoomId === room.id && room.latitude && room.longitude" 
                class="map-tooltip"
                @mouseenter="showMapTooltip(room)"
                @mouseleave="hideMapTooltip"
              >
                <div class="map-container">
                  <iframe
                    :src="`https://www.openstreetmap.org/export/embed.html?bbox=${room.longitude - 0.01}%2C${room.latitude - 0.01}%2C${room.longitude + 0.01}%2C${room.latitude + 0.01}&amp;layer=mapnik&amp;marker=${room.latitude}%2C${room.longitude}`"
                    width="280"
                    height="200"
                    style="border: 0; border-radius: 8px;"
                    loading="lazy"
                  ></iframe>
                  <div class="map-coordinates">
                    <span>📍 {{ room.latitude.toFixed(6) }}, {{ room.longitude.toFixed(6) }}</span>
                    <a 
                      :href="`https://www.google.com/maps?q=${room.latitude},${room.longitude}`" 
                      target="_blank"
                      class="map-link"
                    >
                      Open in Google Maps →
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div class="room-details">
              <div class="detail-item">
                <span class="detail-icon">👥</span>
                <span>{{ room.capacity }} guests</span>
              </div>
              <div class="detail-item">
                <span class="detail-icon">🛏️</span>
                <span>{{ room.beds }} bed{{ room.beds > 1 ? 's' : '' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-icon">🚿</span>
                <span>{{ room.bathrooms }} bath{{ room.bathrooms > 1 ? 's' : '' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-icon">📐</span>
                <span>{{ room.size }} m²</span>
              </div>
            </div>

            <div class="room-footer">
              <div class="price-container">
                <span class="price">${{ room.price_per_night }}</span>
                <span class="price-period">/ night</span>
              </div>
              <button 
                @click="reserveRoom(room)" 
                class="btn-reserve"
                :disabled="!room.available"
              >
                {{ room.available ? 'Reserve Now' : 'Not Available' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Load More -->
      <div v-if="filteredRooms.length > paginatedRooms.length" class="load-more">
        <button @click="loadMore" class="btn-load-more">
          Load More Rooms
        </button>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="footer-content">
        <div class="footer-section">
          <h3>🏨 LuxStay</h3>
          <p>Experience comfort and luxury in every stay</p>
        </div>
        <div class="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#">About Us</a></li>
            <li><a href="#">Contact</a></li>
            <li><a href="#">Terms & Conditions</a></li>
            <li><a href="#">Privacy Policy</a></li>
          </ul>
        </div>
        <div class="footer-section">
          <h4>Follow Us</h4>
          <div class="social-links">
            <a href="#" class="social-link">📱</a>
            <a href="#" class="social-link">🐦</a>
            <a href="#" class="social-link">📷</a>
            <a href="#" class="social-link">💼</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2024 LuxStay. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../supabase/client' // Adjust path as needed

const router = useRouter()

// State
const rooms = ref([])
const allRooms = ref([])
const loading = ref(false)
const error = ref(null)
const searchQuery = ref('')
const priceMin = ref(null)
const priceMax = ref(null)
const capacityFilter = ref('')
const bedsFilter = ref('')
const sortBy = ref('price_asc')
const hoveredRoomId = ref(null)
const currentImageIndex = reactive({})
const itemsPerPage = 9
const currentPage = ref(1)

// Helper to get current image index safely
const getCurrentIndex = (roomId) => {
  return currentImageIndex[roomId] || 0
}

// Get image URL
const getImageUrl = (path) => {
  if (!path) return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial" font-size="20" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
  if (path.startsWith('http')) return path
  
  const { data } = supabase.storage
    .from('room-images')
    .getPublicUrl(path)
  
  return data.publicUrl
}


//RoomDetail navigation
const goToRoomDetail = (roomId) => {
  router.push({
    name: 'RoomDetail',
    params: { id: roomId }
  })
}


// Handle image error
const handleImageError = (e) => {
  e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial" font-size="20" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
}

// Carousel controls - FIXED VERSION
const prevImage = (roomId, event) => {
  if (event) event.stopPropagation()
  
  // Find room in allRooms to get the full image list
  const room = allRooms.value.find(r => r.id === roomId)
  if (!room || !room.image_urls || room.image_urls.length === 0) return
  
  const currentIndex = currentImageIndex[roomId] || 0
  const newIndex = currentIndex === 0 ? room.image_urls.length - 1 : currentIndex - 1
  
  // Update the reactive object
  currentImageIndex[roomId] = newIndex
  
  // Force reactivity by creating a new object reference
  Object.assign(currentImageIndex, { ...currentImageIndex })
}

const nextImage = (roomId, event) => {
  if (event) event.stopPropagation()
  
  // Find room in allRooms to get the full image list
  const room = allRooms.value.find(r => r.id === roomId)
  if (!room || !room.image_urls || room.image_urls.length === 0) return
  
  const currentIndex = currentImageIndex[roomId] || 0
  const newIndex = currentIndex === room.image_urls.length - 1 ? 0 : currentIndex + 1
  
  // Update the reactive object
  currentImageIndex[roomId] = newIndex
  
  // Force reactivity by creating a new object reference
  Object.assign(currentImageIndex, { ...currentImageIndex })
}

// Map tooltip handlers
const showMapTooltip = (room) => {
  if (room.latitude && room.longitude) {
    hoveredRoomId.value = room.id
  }
}

const hideMapTooltip = () => {
  hoveredRoomId.value = null
}

// Fetch rooms
const fetchRooms = async () => {
  try {
    loading.value = true
    error.value = null
    
    const { data, error: fetchError } = await supabase
      .from('rooms')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) throw fetchError
    
    allRooms.value = data || []
    rooms.value = data || []
    
    // Initialize carousel indices for ALL rooms
    allRooms.value.forEach(room => {
      if (room.image_urls && room.image_urls.length > 0) {
        if (!currentImageIndex[room.id]) {
          currentImageIndex[room.id] = 0
        }
      }
    })
  } catch (err) {
    error.value = err.message || 'Failed to fetch rooms'
  } finally {
    loading.value = false
  }
}

// Filtered and sorted rooms
const filteredRooms = computed(() => {
  let result = [...allRooms.value]

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(room => 
      room.title.toLowerCase().includes(query) ||
      room.description.toLowerCase().includes(query) ||
      (room.address && room.address.toLowerCase().includes(query))
    )
  }

  // Price filter
  if (priceMin.value) {
    result = result.filter(room => room.price_per_night >= priceMin.value)
  }
  if (priceMax.value) {
    result = result.filter(room => room.price_per_night <= priceMax.value)
  }

  // Capacity filter
  if (capacityFilter.value) {
    const cap = parseInt(capacityFilter.value)
    result = result.filter(room => room.capacity >= cap)
  }

  // Beds filter
  if (bedsFilter.value) {
    const bed = parseInt(bedsFilter.value)
    result = result.filter(room => room.beds >= bed)
  }

  // Sorting
  switch (sortBy.value) {
    case 'price_asc':
      result.sort((a, b) => a.price_per_night - b.price_per_night)
      break
    case 'price_desc':
      result.sort((a, b) => b.price_per_night - a.price_per_night)
      break
    case 'capacity_desc':
      result.sort((a, b) => b.capacity - a.capacity)
      break
    case 'newest':
      result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      break
    default:
      break
  }

  return result
})

// Paginated rooms
const paginatedRooms = computed(() => {
  const start = 0
  const end = currentPage.value * itemsPerPage
  return filteredRooms.value.slice(start, end)
})

// Watch for filter changes to reset page
watch([searchQuery, priceMin, priceMax, capacityFilter, bedsFilter, sortBy], () => {
  currentPage.value = 1
})

// Watch filtered rooms to maintain carousel indices
watch(filteredRooms, (newRooms) => {
  newRooms.forEach(room => {
    if (room.image_urls && room.image_urls.length > 0) {
      if (!currentImageIndex[room.id]) {
        currentImageIndex[room.id] = 0
      }
    }
  })
}, { immediate: true })

// Clear search
const clearSearch = () => {
  searchQuery.value = ''
}

// Reset filters
const resetFilters = () => {
  searchQuery.value = ''
  priceMin.value = null
  priceMax.value = null
  capacityFilter.value = ''
  bedsFilter.value = ''
  sortBy.value = 'price_asc'
  currentPage.value = 1
}

// Load more rooms
const loadMore = () => {
  currentPage.value++
}

// Truncate text
const truncateText = (text, length) => {
  if (!text) return ''
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}

// Reserve room
const reserveRoom = (room) => {
  if (!room.available) {
    alert('This room is currently unavailable for reservation.')
    return
  }
  
  // Navigate to reservation page with room data
  router.push({
    name: 'Reservation',
    params: { id: room.id },
    query: { 
      room: JSON.stringify({
        id: room.id,
        title: room.title,
        price: room.price_per_night,
        capacity: room.capacity
      })
    }
  })
}

// Lifecycle
onMounted(() => {
  fetchRooms()
})
</script>

<style scoped>
.landing-page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background: #adb7c1;
  min-height: 100vh;
}

/* Hero Section */
.hero-section {
  background: linear-gradient(135deg, #263579 0%, #280946 100%);
  padding: 80px 20px 60px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.hero-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  opacity: 0.5;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 800;
  color: white;
  margin-bottom: 16px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.hero-subtitle {
  font-size: 1.3rem;
  color: rgba(255,255,255,0.95);
  margin-bottom: 40px;
}

.hero-search {
  display: flex;
  align-items: center;
  max-width: 600px;
  margin: 0 auto;
  background: white;
  border-radius: 50px;
  padding: 5px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.2);
  position: relative;
}

.search-input {
  flex: 1;
  padding: 15px 25px;
  border: none;
  border-radius: 50px;
  font-size: 1rem;
  outline: none;
}

.clear-search {
  position: absolute;
  right: 100px;
  background: none;
  border: none;
  color: #999;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 5px 10px;
}

.search-btn {
  padding: 15px 35px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 50px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.search-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}

/* Filter Section */
.filter-section {
  background: #85909b;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.filter-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: flex-end;
  gap: 20px;
  flex-wrap: wrap;
}

.filter-group {
  flex: 1;
  min-width: 150px;
}

.filter-group label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #555;
  margin-bottom: 5px;
}

.price-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-input,
.filter-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 0.95rem;
  background: white;
}

.filter-input:focus,
.filter-select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.reset-btn {
  padding: 8px 20px;
  background: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.reset-btn:hover {
  background: #e9ecef;
  border-color: #ccc;
}

/* Rooms Section */
.rooms-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
  background-color: #adb7c1;
}

.loading-state {
  text-align: center;
  padding: 60px 20px;
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.no-results {
  text-align: center;
  padding: 60px 20px;
}

.no-results-icon {
  font-size: 4rem;
  display: block;
  margin-bottom: 20px;
}

.no-results h3 {
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 10px;
}

.no-results p {
  color: #666;
  margin-bottom: 20px;
}

.btn-primary {
  padding: 10px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-primary:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 30px;
}

.room-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 20px rgba(0,0,0,0.08);
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
}

.room-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 10px 40px rgba(0,0,0,0.12);
}

.room-card.featured {
  border: 2px solid #667eea;
}

.room-image-container {
  position: relative;
  height: 240px;
  overflow: hidden;
  background: #f5f5f5;
}

.room-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s;
}

.room-card:hover .room-image {
  transform: scale(1.05);
}

.room-badges {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  gap: 8px;
  flex-direction: column;
  align-items: flex-start;
}

.badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.badge.available {
  background: #28a745;
  color: white;
}

.badge.unavailable {
  background: #dc3545;
  color: white;
}

.badge.gallery {
  background: rgba(0,0,0,0.7);
  color: white;
}

.image-nav {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(0,0,0,0.6);
  padding: 4px 12px;
  border-radius: 20px;
  color: white;
}

.nav-btn {
  background: none;
  border: none;
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0 4px;
  transition: transform 0.2s;
}

.nav-btn:hover {
  transform: scale(1.2);
}

.image-counter {
  font-size: 0.8rem;
  min-width: 30px;
  text-align: center;
}

.room-content {
  padding: 20px;
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.room-title {
  font-size: 1.2rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
  flex: 1;
}

.room-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: 10px;
  background: #f8f9fa;
  padding: 2px 8px;
  border-radius: 12px;
}

.stars {
  color: #f5c842;
  font-size: 0.85rem;
  letter-spacing: 1px;
}

.rating {
  font-weight: 600;
  color: #333;
  font-size: 0.85rem;
}

.room-description {
  color: #666;
  font-size: 0.95rem;
  line-height: 1.5;
  margin: 8px 0 12px;
}

.room-address {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.9rem;
  color: #555;
  margin: 8px 0 12px;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 6px;
  position: relative;
  cursor: pointer;
}

.address-icon {
  font-size: 1.1rem;
}

.address-text {
  flex: 1;
}

/* Map Tooltip */
.map-tooltip {
  position: absolute;
  bottom: calc(100% + 10px);
  left: 0;
  z-index: 1000;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.2);
  padding: 12px;
  min-width: 300px;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.map-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.map-coordinates {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: #555;
}

.map-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s;
}

.map-link:hover {
  color: #764ba2;
  text-decoration: underline;
}

.room-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 12px 0;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.9rem;
  color: #555;
}

.detail-icon {
  font-size: 1rem;
}

.room-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e9ecef;
}

.price-container {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.price {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
}

.price-period {
  font-size: 0.85rem;
  color: #666;
}

.btn-reserve {
  padding: 10px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-reserve:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}

.btn-reserve:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Load More */
.load-more {
  text-align: center;
  margin-top: 40px;
}

.btn-load-more {
  padding: 12px 40px;
  background: white;
  border: 2px solid #667eea;
  color: #667eea;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-load-more:hover {
  background: #667eea;
  color: white;
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.3);
}

/* Footer */
.footer {
  background: #1a1a2e;
  color: white;
  padding: 40px 20px 20px;
  margin-top: 60px;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 40px;
  margin-bottom: 30px;
}

.footer-section h3,
.footer-section h4 {
  margin-bottom: 15px;
}

.footer-section ul {
  list-style: none;
  padding: 0;
}

.footer-section ul li {
  margin-bottom: 8px;
}

.footer-section ul li a {
  color: rgba(255,255,255,0.7);
  text-decoration: none;
  transition: color 0.2s;
}

.footer-section ul li a:hover {
  color: white;
}

.social-links {
  display: flex;
  gap: 12px;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(255,255,255,0.1);
  border-radius: 50%;
  text-decoration: none;
  color: white;
  transition: background 0.2s, transform 0.2s;
}

.social-link:hover {
  background: rgba(255,255,255,0.2);
  transform: scale(1.1);
}

.footer-bottom {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.5);
  font-size: 0.9rem;
}

/* Responsive */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }

  .hero-subtitle {
    font-size: 1.1rem;
  }

  .hero-search {
    flex-direction: column;
    border-radius: 12px;
    padding: 10px;
  }

  .search-input {
    width: 100%;
    border-radius: 8px;
    margin-bottom: 10px;
  }

  .clear-search {
    right: 20px;
    top: 15px;
  }

  .search-btn {
    width: 100%;
    border-radius: 8px;
  }

  .filter-container {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-group {
    min-width: 100%;
  }

  .rooms-grid {
    grid-template-columns: 1fr;
  }

  .map-tooltip {
    min-width: 250px;
    left: -40px;
  }

  .map-tooltip iframe {
    width: 100%;
  }

  .room-footer {
    flex-direction: column;
    gap: 12px;
  }

  .btn-reserve {
    width: 100%;
  }

  .footer-content {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .social-links {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .hero-title {
    font-size: 2rem;
  }

  .room-card {
    border-radius: 8px;
  }

  .room-image-container {
    height: 180px;
  }
}
</style>