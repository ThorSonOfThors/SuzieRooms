<!-- RoomDetail.vue -->
<template>
  <div class="room-detail-page">
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading room details...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <span class="error-icon">😕</span>
      <h2>Something went wrong</h2>
      <p>{{ error }}</p>
      <button @click="goBack" class="btn-primary">Go Back</button>
    </div>

    <div v-else-if="room" class="room-detail-container">
      <!-- Back Button -->
      <button @click="goBack" class="back-btn">
        ← Back to all rooms
      </button>

      <!-- Room Header -->
      <div class="room-header">
        <div class="room-title-section">
          <h1 class="room-title">{{ room.title }}</h1>
          <div class="room-meta">
            <span class="room-rating">
              <span class="stars">★★★★★</span>
              <span class="rating">4.8</span>
              <span class="reviews">(127 reviews)</span>
            </span>
            <span class="room-status" :class="room.available ? 'available' : 'unavailable'">
              {{ room.available ? '✓ Available' : '✗ Unavailable' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Image Gallery -->
      <div class="gallery-section">
        <div class="main-image">
          <img 
            :src="getImageUrl(room.image_urls && room.image_urls.length > 0 ? room.image_urls[currentImageIndex] : null)" 
            :alt="room.title"
            @error="handleImageError"
          />
          <div v-if="room.image_urls && room.image_urls.length > 1" class="gallery-nav">
            <button @click="prevImage" class="gallery-nav-btn prev">‹</button>
            <span class="gallery-counter">{{ currentImageIndex + 1 }}/{{ room.image_urls.length }}</span>
            <button @click="nextImage" class="gallery-nav-btn next">›</button>
          </div>
        </div>
        <div v-if="room.image_urls && room.image_urls.length > 1" class="thumbnail-grid">
          <div 
            v-for="(image, index) in room.image_urls.slice(0, 6)" 
            :key="index"
            class="thumbnail"
            :class="{ active: currentImageIndex === index }"
            @click="currentImageIndex = index"
          >
            <img :src="getImageUrl(image)" :alt="`${room.title} - Image ${index + 1}`" @error="handleImageError" />
          </div>
        </div>
      </div>

      <!-- Room Details -->
      <div class="details-grid">
        <div class="details-main">
          <!-- Description -->
          <div class="detail-section">
            <h2>About this room</h2>
            <p class="description-text">{{ room.description }}</p>
          </div>

          <!-- Amenities -->
          <div class="detail-section">
            <h2>Amenities</h2>
            <div class="amenities-grid">
              <div class="amenity-item">
                <span class="amenity-icon">👥</span>
                <span>Sleeps {{ room.capacity }}</span>
              </div>
              <div class="amenity-item">
                <span class="amenity-icon">🛏️</span>
                <span>{{ room.beds }} bed{{ room.beds > 1 ? 's' : '' }}</span>
              </div>
              <div class="amenity-item">
                <span class="amenity-icon">🚿</span>
                <span>{{ room.bathrooms }} bathroom{{ room.bathrooms > 1 ? 's' : '' }}</span>
              </div>
              <div class="amenity-item">
                <span class="amenity-icon">📐</span>
                <span>{{ room.size }} m²</span>
              </div>
              <div class="amenity-item">
                <span class="amenity-icon">📶</span>
                <span>Free WiFi</span>
              </div>
              <div class="amenity-item">
                <span class="amenity-icon">❄️</span>
                <span>Air Conditioning</span>
              </div>
              <div class="amenity-item">
                <span class="amenity-icon">🖥️</span>
                <span>Smart TV</span>
              </div>
              <div class="amenity-item">
                <span class="amenity-icon">☕</span>
                <span>Coffee Maker</span>
              </div>
            </div>
          </div>

          <!-- Location -->
          <div class="detail-section">
            <h2>Location</h2>
            <div class="location-info">
              <div class="address-display">
                <span class="address-icon">📍</span>
                <span class="address-text">{{ room.address || 'No address provided' }}</span>
              </div>
              <div v-if="room.latitude && room.longitude" class="map-container">
                <iframe
                  :src="`https://www.openstreetmap.org/export/embed.html?bbox=${room.longitude - 0.015}%2C${room.latitude - 0.015}%2C${room.longitude + 0.015}%2C${room.latitude + 0.015}&amp;layer=mapnik&amp;marker=${room.latitude}%2C${room.longitude}`"
                  width="100%"
                  height="300"
                  style="border: 0; border-radius: 12px;"
                  loading="lazy"
                ></iframe>
                <div class="map-actions">
                  <a 
                    :href="`https://www.google.com/maps?q=${room.latitude},${room.longitude}`" 
                    target="_blank"
                    class="map-link"
                  >
                    🗺️ Open in Google Maps
                  </a>
                  <span class="coordinates">
                    {{ room.latitude.toFixed(6) }}, {{ room.longitude.toFixed(6) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Reviews -->
          <div class="detail-section">
            <h2>Reviews</h2>
            <div class="reviews-summary">
              <div class="review-stats">
                <div class="overall-rating">
                  <span class="rating-number">4.8</span>
                  <span class="rating-out-of">out of 5</span>
                </div>
                <div class="rating-bars">
                  <div class="rating-bar">
                    <span>5 ★</span>
                    <div class="bar-track">
                      <div class="bar-fill" style="width: 85%"></div>
                    </div>
                    <span>85%</span>
                  </div>
                  <div class="rating-bar">
                    <span>4 ★</span>
                    <div class="bar-track">
                      <div class="bar-fill" style="width: 10%"></div>
                    </div>
                    <span>10%</span>
                  </div>
                  <div class="rating-bar">
                    <span>3 ★</span>
                    <div class="bar-track">
                      <div class="bar-fill" style="width: 3%"></div>
                    </div>
                    <span>3%</span>
                  </div>
                  <div class="rating-bar">
                    <span>2 ★</span>
                    <div class="bar-track">
                      <div class="bar-fill" style="width: 1%"></div>
                    </div>
                    <span>1%</span>
                  </div>
                  <div class="rating-bar">
                    <span>1 ★</span>
                    <div class="bar-track">
                      <div class="bar-fill" style="width: 1%"></div>
                    </div>
                    <span>1%</span>
                  </div>
                </div>
              </div>
              <div class="review-cards">
                <div class="review-card">
                  <div class="review-header">
                    <span class="reviewer">John D.</span>
                    <span class="review-date">December 2024</span>
                  </div>
                  <div class="review-stars">★★★★★</div>
                  <p class="review-text">Amazing place! Very clean and comfortable. Would definitely recommend.</p>
                </div>
                <div class="review-card">
                  <div class="review-header">
                    <span class="reviewer">Sarah M.</span>
                    <span class="review-date">November 2024</span>
                  </div>
                  <div class="review-stars">★★★★★</div>
                  <p class="review-text">Great location and beautiful room. The host was very accommodating.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Booking Sidebar -->
        <div class="booking-sidebar">
          <div class="booking-card">
            <div class="booking-price">
              <span class="price">${{ room.price_per_night }}</span>
              <span class="price-period">/ night</span>
            </div>
            <div class="booking-details">
              <div class="booking-row">
                <span>Dates</span>
                <div class="date-inputs">
                  <input type="date" v-model="checkIn" class="date-input" />
                  <span>→</span>
                  <input type="date" v-model="checkOut" class="date-input" />
                </div>
              </div>
              <div class="booking-row">
                <span>Guests</span>
                <select v-model="guestCount" class="guest-select">
                  <option v-for="n in room.capacity" :key="n" :value="n">{{ n }} guest{{ n > 1 ? 's' : '' }}</option>
                </select>
              </div>
            </div>
            <div class="price-breakdown">
              <div class="price-row">
                <span>${{ room.price_per_night }} x {{ nights }} nights</span>
                <span>${{ room.price_per_night * nights }}</span>
              </div>
              <div class="price-row">
                <span>Cleaning fee</span>
                <span>$25</span>
              </div>
              <div class="price-row">
                <span>Service fee</span>
                <span>${{ Math.round(room.price_per_night * nights * 0.1) }}</span>
              </div>
              <div class="price-row total">
                <span>Total</span>
                <span>${{ room.price_per_night * nights + 25 + Math.round(room.price_per_night * nights * 0.1) }}</span>
              </div>
            </div>
            <button 
              @click="reserveRoom" 
              class="btn-reserve"
              :disabled="!room.available"
            >
              {{ room.available ? 'Reserve Now' : 'Not Available' }}
            </button>
            <p class="booking-note">You won't be charged yet</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from './client'

const router = useRouter()
const route = useRoute()

// State
const room = ref(null)
const loading = ref(false)
const error = ref(null)
const currentImageIndex = ref(0)
const checkIn = ref('')
const checkOut = ref('')
const guestCount = ref(1)

// Computed
const nights = computed(() => {
  if (!checkIn.value || !checkOut.value) return 1
  const start = new Date(checkIn.value)
  const end = new Date(checkOut.value)
  const diffTime = Math.abs(end - start)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1
})

// Methods
const getImageUrl = (path) => {
  if (!path) return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial" font-size="20" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
  if (path.startsWith('http')) return path
  const { data } = supabase.storage.from('room-images').getPublicUrl(path)
  return data.publicUrl
}

const handleImageError = (e) => {
  e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial" font-size="20" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
}

const prevImage = () => {
  if (!room.value || !room.value.image_urls) return
  currentImageIndex.value = currentImageIndex.value === 0 
    ? room.value.image_urls.length - 1 
    : currentImageIndex.value - 1
}

const nextImage = () => {
  if (!room.value || !room.value.image_urls) return
  currentImageIndex.value = currentImageIndex.value === room.value.image_urls.length - 1 
    ? 0 
    : currentImageIndex.value + 1
}

const fetchRoom = async () => {
  try {
    loading.value = true
    error.value = null
    const id = route.params.id
    
    const { data, error: fetchError } = await supabase
      .from('rooms')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError) throw fetchError
    room.value = data
    
    // Set default dates
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    checkIn.value = today.toISOString().split('T')[0]
    checkOut.value = tomorrow.toISOString().split('T')[0]
  } catch (err) {
    error.value = err.message || 'Failed to fetch room details'
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

const reserveRoom = () => {
  if (!room.value.available) {
    alert('This room is currently unavailable.')
    return
  }
  
  // Navigate to reservation page
  router.push({
    name: 'Reservation',
    params: { id: room.value.id },
    query: {
      checkIn: checkIn.value,
      checkOut: checkOut.value,
      guests: guestCount.value
    }
  })
}

// Lifecycle
onMounted(() => {
  fetchRoom()
})
</script>

<style scoped>
.room-detail-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background: #faf9f8;
  min-height: 100vh;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 80px 20px;
}

.error-icon {
  font-size: 4rem;
  display: block;
  margin-bottom: 20px;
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

.back-btn {
  background: none;
  border: none;
  color: #667eea;
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  padding: 10px 0;
  margin-bottom: 20px;
  transition: color 0.2s;
}

.back-btn:hover {
  color: #764ba2;
}

.room-header {
  margin-bottom: 30px;
}

.room-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 10px;
}

.room-meta {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.room-rating {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stars {
  color: #f5c842;
  font-size: 1.1rem;
}

.rating {
  font-weight: 600;
  color: #1a1a2e;
}

.reviews {
  color: #666;
  font-size: 0.95rem;
}

.room-status {
  padding: 4px 16px;
  border-radius: 20px;
  font-weight: 600;
  font-size: 0.9rem;
}

.room-status.available {
  background: #d4edda;
  color: #155724;
}

.room-status.unavailable {
  background: #f8d7da;
  color: #721c24;
}

/* Gallery */
.gallery-section {
  margin-bottom: 40px;
}

.main-image {
  position: relative;
  background: #f0f0f0;
  border-radius: 12px;
  overflow: hidden;
  height: 500px;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.gallery-nav {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  display: flex;
  justify-content: space-between;
  padding: 0 20px;
}

.gallery-nav-btn {
  background: rgba(0,0,0,0.6);
  color: white;
  border: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  font-size: 1.5rem;
  cursor: pointer;
  transition: background 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gallery-nav-btn:hover {
  background: rgba(0,0,0,0.8);
}

.gallery-counter {
  background: rgba(0,0,0,0.6);
  color: white;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 0.9rem;
}

.thumbnail-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
  margin-top: 8px;
}

.thumbnail {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color 0.2s;
}

.thumbnail.active {
  border-color: #667eea;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Details Grid */
.details-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 40px;
}

.detail-section {
  margin-bottom: 40px;
}

.detail-section h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 16px;
}

.description-text {
  font-size: 1.05rem;
  line-height: 1.8;
  color: #4a4a5a;
}

/* Amenities */
.amenities-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.amenity-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.amenity-icon {
  font-size: 1.2rem;
}

/* Location */
.location-info {
  background: white;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #e9ecef;
}

.address-display {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.map-container {
  margin-top: 12px;
}

.map-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.map-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}

.map-link:hover {
  text-decoration: underline;
}

.coordinates {
  color: #666;
  font-size: 0.9rem;
}

/* Reviews */
.reviews-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.overall-rating {
  text-align: center;
  padding: 20px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e9ecef;
}

.rating-number {
  display: block;
  font-size: 3rem;
  font-weight: 700;
  color: #1a1a2e;
}

.rating-out-of {
  color: #666;
  font-size: 0.95rem;
}

.rating-bars {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e9ecef;
}

.rating-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.9rem;
}

.rating-bar span:first-child {
  min-width: 40px;
}

.rating-bar span:last-child {
  min-width: 40px;
  text-align: right;
}

.bar-track {
  flex: 1;
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: #f5c842;
  border-radius: 3px;
}

.review-cards {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.review-card {
  padding: 16px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e9ecef;
}

.review-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.reviewer {
  font-weight: 600;
  color: #1a1a2e;
}

.review-date {
  color: #666;
  font-size: 0.85rem;
}

.review-stars {
  color: #f5c842;
  font-size: 0.9rem;
  margin-bottom: 8px;
}

.review-text {
  color: #4a4a5a;
  font-size: 0.95rem;
  line-height: 1.6;
}

/* Booking Sidebar */
.booking-sidebar {
  position: sticky;
  top: 20px;
  align-self: start;
}

.booking-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 20px rgba(0,0,0,0.08);
  border: 1px solid #e9ecef;
}

.booking-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e9ecef;
}

.booking-price .price {
  font-size: 2rem;
  font-weight: 700;
  color: #1a1a2e;
}

.booking-price .price-period {
  color: #666;
}

.booking-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.booking-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.booking-row span {
  font-weight: 500;
  color: #333;
}

.date-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 0.95rem;
}

.guest-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 0.95rem;
  width: 100%;
}

.price-breakdown {
  margin: 16px 0;
  padding: 16px 0;
  border-top: 1px solid #e9ecef;
}

.price-row {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  color: #4a4a5a;
}

.price-row.total {
  font-weight: 700;
  color: #1a1a2e;
  border-top: 1px solid #e9ecef;
  padding-top: 12px;
  margin-top: 8px;
}

.btn-reserve {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-reserve:hover:not(:disabled) {
  transform: scale(1.02);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}

.btn-reserve:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.booking-note {
  text-align: center;
  color: #666;
  font-size: 0.85rem;
  margin-top: 12px;
}

/* Responsive */
@media (max-width: 968px) {
  .details-grid {
    grid-template-columns: 1fr;
  }
  
  .booking-sidebar {
    position: static;
  }
  
  .reviews-summary {
    grid-template-columns: 1fr;
  }
  
  .review-cards {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .main-image {
    height: 300px;
  }
  
  .thumbnail-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .room-title {
    font-size: 1.8rem;
  }
  
  .amenities-grid {
    grid-template-columns: 1fr;
  }
  
  .room-meta {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 480px) {
  .main-image {
    height: 200px;
  }
  
  .thumbnail-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>