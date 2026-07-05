<!-- AdminView.vue -->
<template>
  <div class="admin-view">
    <div class="admin-header">
      <h1>Room Management</h1>
      <button @click="openCreateModal" class="btn-primary">
        Add New Room
      </button>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading">
      Loading rooms...
    </div>

    <!-- Rooms Grid -->
    <div v-else class="rooms-grid">
      <div v-if="rooms.length === 0" class="no-rooms">
        <p>No rooms found. Create your first room!</p>
      </div>
      
      <div v-for="room in rooms" :key="room.id" class="room-card">
        <div class="room-card-header">
          <h3>{{ room.title }}</h3>
          <span 
            class="status-badge" 
            :class="room.available ? 'available' : 'unavailable'"
          >
            {{ room.available ? 'Available' : 'Unavailable' }}
          </span>
        </div>

        <!-- Image Carousel -->
        <div v-if="room.image_urls && room.image_urls.length > 0" class="image-carousel">
          <div class="carousel-container">
            <button 
              v-if="room.image_urls.length > 1" 
              @click="prevImage(room.id)" 
              class="carousel-btn prev"
            >
              ❮
            </button>
            <img 
              :src="getImageUrl(room.image_urls[currentImageIndex[room.id] || 0])" 
              :alt="room.title"
              class="room-image"
              @error="handleImageError"
            />
            <button 
              v-if="room.image_urls.length > 1" 
              @click="nextImage(room.id)" 
              class="carousel-btn next"
            >
              ❯
            </button>
          </div>
          <div v-if="room.image_urls.length > 1" class="image-counter">
            {{ (currentImageIndex[room.id] || 0) + 1 }} / {{ room.image_urls.length }}
          </div>
        </div>
        <div v-else class="no-image">
          <span>No images available</span>
        </div>

        <div class="room-card-body">
          <p class="description">{{ room.description }}</p>
          
          <!-- Address Information -->
          <div class="address-info">
            <span class="address-label">📍 Address:</span>
            <span class="address-text">{{ room.address || 'No address provided' }}</span>
          </div>
          
          <div v-if="room.latitude && room.longitude" class="coordinates-info">
            <span>🌐 {{ room.latitude.toFixed(6) }}, {{ room.longitude.toFixed(6) }}</span>
          </div>

          <div class="room-details">
            <span>💵 {{ formatPrice(room.price_per_night) }}/night</span>
            <span>👥 Capacity: {{ room.capacity }}</span>
            <span>🛏️ Beds: {{ room.beds }}</span>
            <span>🚿 Bathrooms: {{ room.bathrooms }}</span>
            <span>📐 Size: {{ room.size }} m²</span>
          </div>
        </div>

        <div class="room-card-actions">
          <button 
            @click="toggleAvailability(room)"
            class="btn-toggle"
            :class="room.available ? 'btn-unavailable' : 'btn-available'"
          >
            {{ room.available ? 'Mark Unavailable' : 'Mark Available' }}
          </button>
          <button @click="openEditModal(room)" class="btn-edit">
            Edit
          </button>
          <button @click="deleteRoom(room.id)" class="btn-delete">
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Modal for Create/Edit -->
    <div v-if="isModalOpen" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <h2>{{ editingRoom ? 'Edit Room' : 'Create New Room' }}</h2>
        
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label for="title">Title *</label>
            <input
              type="text"
              id="title"
              v-model="formData.title"
              required
            />
          </div>

          <div class="form-group">
            <label for="description">Description *</label>
            <textarea
              id="description"
              v-model="formData.description"
              required
              rows="4"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="address">Address *</label>
            <input
              type="text"
              id="address"
              v-model="formData.address"
              required
              placeholder="123 Main St, City, Country"
            />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="latitude">Latitude</label>
              <input
                type="number"
                id="latitude"
                v-model.number="formData.latitude"
                step="any"
                placeholder="e.g., 40.7128"
              />
            </div>

            <div class="form-group">
              <label for="longitude">Longitude</label>
              <input
                type="number"
                id="longitude"
                v-model.number="formData.longitude"
                step="any"
                placeholder="e.g., -74.0060"
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="price_per_night">Price/Night *</label>
              <input
                type="number"
                id="price_per_night"
                v-model.number="formData.price_per_night"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div class="form-group">
              <label for="capacity">Capacity *</label>
              <input
                type="number"
                id="capacity"
                v-model.number="formData.capacity"
                min="1"
                required
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="beds">Beds *</label>
              <input
                type="number"
                id="beds"
                v-model.number="formData.beds"
                min="1"
                required
              />
            </div>

            <div class="form-group">
              <label for="bathrooms">Bathrooms *</label>
              <input
                type="number"
                id="bathrooms"
                v-model.number="formData.bathrooms"
                min="1"
                required
              />
            </div>

            <div class="form-group">
              <label for="size">Size (m²) *</label>
              <input
                type="number"
                id="size"
                v-model.number="formData.size"
                min="0"
                required
              />
            </div>
          </div>

          <!-- Image Upload Section -->
          <div class="form-group">
            <label>Room Images</label>
            <div class="image-upload-area">
              <div 
                class="upload-drop-zone"
                @dragover.prevent
                @drop.prevent="handleDrop"
              >
                <input
                  type="file"
                  ref="fileInput"
                  @change="handleFileSelect"
                  accept="image/*"
                  multiple
                  class="file-input"
                />
                <div class="upload-prompt">
                  <span>📁 Drag & drop images here or click to browse</span>
                  <small>Supported formats: JPG, PNG, GIF, WebP</small>
                </div>
              </div>

              <!-- Uploaded Images Preview -->
              <div v-if="uploadedImages.length > 0" class="uploaded-images">
                <div 
                  v-for="(image, index) in uploadedImages" 
                  :key="index"
                  class="uploaded-image-item"
                >
                  <img :src="image.preview" alt="Upload preview" />
                  <button 
                    type="button"
                    @click="removeUploadedImage(index)"
                    class="remove-image-btn"
                  >
                    ✕
                  </button>
                  <div v-if="image.uploading" class="upload-progress">
                    <div class="progress-bar" :style="{ width: image.progress + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Existing Images (for edit mode) -->
            <div v-if="editingRoom && formData.image_urls.length > 0" class="existing-images">
              <label>Existing Images</label>
              <div class="existing-images-grid">
                <div 
                  v-for="(url, index) in formData.image_urls" 
                  :key="index"
                  class="existing-image-item"
                >
                  <img :src="getImageUrl(url)" alt="Room image" />
                  <button 
                    type="button"
                    @click="removeExistingImage(index)"
                    class="remove-image-btn"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="form-group checkbox">
            <label>
              <input type="checkbox" v-model="formData.available" />
              Available
            </label>
          </div>

          <div class="form-actions">
            <button type="button" @click="closeModal" class="btn-cancel">
              Cancel
            </button>
            <button type="submit" class="btn-submit" :disabled="isUploading">
              {{ isUploading ? 'Uploading...' : (editingRoom ? 'Update' : 'Create') }} Room
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { supabase } from '../supabase/client' // Adjust path as needed

// State
const rooms = ref([])
const loading = ref(false)
const error = ref(null)
const isModalOpen = ref(false)
const editingRoom = ref(null)
const isUploading = ref(false)
const fileInput = ref(null)
const uploadedImages = ref([])
const currentImageIndex = reactive({})

// Form Data
const formData = reactive({
  title: '',
  description: '',
  address: '',
  latitude: null,
  longitude: null,
  price_per_night: 0,
  capacity: 1,
  beds: 1,
  bathrooms: 1,
  size: 0,
  available: true,
  image_urls: []
})

// Get public URL for image
const getImageUrl = (path) => {
  if (!path) return ''
  // If it's already a full URL, return it
  if (path.startsWith('http')) return path
  
  // Get the public URL from Supabase storage
  const { data } = supabase.storage
    .from('room-images')
    .getPublicUrl(path)
  
  return data.publicUrl
}

// Handle image error
const handleImageError = (e) => {
  e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"%3E%3Crect width="200" height="200" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" font-family="Arial" font-size="16" fill="%23999" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E'
}

// Carousel controls
const prevImage = (roomId) => {
  const room = rooms.value.find(r => r.id === roomId)
  if (!room) return
  const currentIndex = currentImageIndex[roomId] || 0
  currentImageIndex[roomId] = currentIndex === 0 ? room.image_urls.length - 1 : currentIndex - 1
}

const nextImage = (roomId) => {
  const room = rooms.value.find(r => r.id === roomId)
  if (!room) return
  const currentIndex = currentImageIndex[roomId] || 0
  currentImageIndex[roomId] = currentIndex === room.image_urls.length - 1 ? 0 : currentIndex + 1
}

// Upload images to Supabase Storage
const uploadImages = async (files) => {
  const uploadedUrls = []
  
  for (const file of files) {
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`
      const filePath = `rooms/${fileName}`

      // Upload file to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('room-images')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      // Get the public URL
      const { data } = supabase.storage
        .from('room-images')
        .getPublicUrl(filePath)

      uploadedUrls.push(data.publicUrl)
    } catch (err) {
      console.error('Error uploading image:', err)
      error.value = `Failed to upload ${file.name}: ${err.message}`
    }
  }

  return uploadedUrls
}

// Handle file selection
const handleFileSelect = async (e) => {
  const files = Array.from(e.target.files)
  if (files.length === 0) return

  // Preview images
  for (const file of files) {
    const reader = new FileReader()
    reader.onload = (e) => {
      uploadedImages.value.push({
        file: file,
        preview: e.target.result,
        uploading: false,
        progress: 0
      })
    }
    reader.readAsDataURL(file)
  }

  // Clear input
  e.target.value = ''
}

// Handle drag and drop
const handleDrop = (e) => {
  const files = Array.from(e.dataTransfer.files)
  if (files.length === 0) return

  for (const file of files) {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        uploadedImages.value.push({
          file: file,
          preview: e.target.result,
          uploading: false,
          progress: 0
        })
      }
      reader.readAsDataURL(file)
    }
  }
}

// Remove uploaded image
const removeUploadedImage = (index) => {
  uploadedImages.value.splice(index, 1)
}

// Remove existing image (edit mode)
const removeExistingImage = (index) => {
  formData.image_urls.splice(index, 1)
}

// Fetch all rooms
const fetchRooms = async () => {
  try {
    loading.value = true
    error.value = null
    const { data, error: fetchError } = await supabase
      .from('rooms')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) throw fetchError
    rooms.value = data || []
    
    // Initialize carousel indices
    rooms.value.forEach(room => {
      if (!currentImageIndex[room.id]) {
        currentImageIndex[room.id] = 0
      }
    })
  } catch (err) {
    error.value = err.message || 'Failed to fetch rooms'
  } finally {
    loading.value = false
  }
}

// Reset form
const resetForm = () => {
  formData.title = ''
  formData.description = ''
  formData.address = ''
  formData.latitude = null
  formData.longitude = null
  formData.price_per_night = 0
  formData.capacity = 1
  formData.beds = 1
  formData.bathrooms = 1
  formData.size = 0
  formData.available = true
  formData.image_urls = []
  uploadedImages.value = []
  editingRoom.value = null
  isUploading.value = false
}

// Open modal for create
const openCreateModal = () => {
  resetForm()
  isModalOpen.value = true
}

// Open modal for edit
const openEditModal = (room) => {
  editingRoom.value = room
  formData.title = room.title
  formData.description = room.description
  formData.address = room.address || ''
  formData.latitude = room.latitude || null
  formData.longitude = room.longitude || null
  formData.price_per_night = room.price_per_night
  formData.capacity = room.capacity
  formData.beds = room.beds
  formData.bathrooms = room.bathrooms
  formData.size = room.size
  formData.available = room.available
  formData.image_urls = room.image_urls || []
  uploadedImages.value = []
  isModalOpen.value = true
}

// Close modal
const closeModal = () => {
  isModalOpen.value = false
  resetForm()
}

// Handle form submission
const handleSubmit = async () => {
  try {
    error.value = null
    isUploading.value = true

    // Upload new images if any
    if (uploadedImages.value.length > 0) {
      const files = uploadedImages.value.map(item => item.file)
      const uploadedUrls = await uploadImages(files)
      formData.image_urls = [...formData.image_urls, ...uploadedUrls]
    }

    const roomData = {
      title: formData.title,
      description: formData.description,
      address: formData.address,
      latitude: formData.latitude || null,
      longitude: formData.longitude || null,
      price_per_night: formData.price_per_night,
      capacity: formData.capacity,
      beds: formData.beds,
      bathrooms: formData.bathrooms,
      size: formData.size,
      available: formData.available,
      image_urls: formData.image_urls,
      updated_at: new Date().toISOString()
    }
    
    if (editingRoom.value) {
      // UPDATE
      const { error: updateError } = await supabase
        .from('rooms')
        .update(roomData)
        .eq('id', editingRoom.value.id)

      if (updateError) throw updateError
    } else {
      // CREATE
      const { error: createError } = await supabase
        .from('rooms')
        .insert([roomData])

      if (createError) throw createError
    }

    closeModal()
    await fetchRooms()
  } catch (err) {
    error.value = err.message || 'Operation failed'
  } finally {
    isUploading.value = false
  }
}

// Delete room
const deleteRoom = async (id) => {
  if (!confirm('Are you sure you want to delete this room?')) return

  try {
    error.value = null
    
    // Get room to delete images from storage
    const room = rooms.value.find(r => r.id === id)
    if (room && room.image_urls && room.image_urls.length > 0) {
      // Extract paths from URLs
      const paths = room.image_urls.map(url => {
        // Extract path from URL
        const urlObj = new URL(url)
        const pathParts = urlObj.pathname.split('/')
        return pathParts.slice(pathParts.indexOf('room-images') + 1).join('/')
      })

      // Delete images from storage
      if (paths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from('room-images')
          .remove(paths)
        
        if (storageError) {
          console.error('Error deleting images from storage:', storageError)
        }
      }
    }

    // Delete room from database
    const { error: deleteError } = await supabase
      .from('rooms')
      .delete()
      .eq('id', id)

    if (deleteError) throw deleteError
    await fetchRooms()
  } catch (err) {
    error.value = err.message || 'Failed to delete room'
  }
}

// Toggle availability
const toggleAvailability = async (room) => {
  try {
    error.value = null
    const { error: updateError } = await supabase
      .from('rooms')
      .update({
        available: !room.available,
        updated_at: new Date().toISOString()
      })
      .eq('id', room.id)

    if (updateError) throw updateError
    await fetchRooms()
  } catch (err) {
    error.value = err.message || 'Failed to update availability'
  }
}

// Format price
const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(price)
}

// Lifecycle hooks
onMounted(() => {
  fetchRooms()
})
</script>

<style scoped>
.admin-view {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 15px;
}

.admin-header h1 {
  margin: 0;
  color: #1a1a1a;
  font-size: 2rem;
}

.btn-primary {
  background-color: #0066cc;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-primary:hover {
  background-color: #0052a3;
}

.error-message {
  background-color: #fee;
  color: #c00;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 20px;
  border: 1px solid #fcc;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}

.no-rooms {
  text-align: center;
  padding: 40px;
  color: #666;
  grid-column: 1 / -1;
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.room-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.room-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.room-card-header {
  padding: 15px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.room-card-header h3 {
  margin: 0;
  color: #1a1a1a;
  font-size: 1.1rem;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-badge.available {
  background-color: #d4edda;
  color: #155724;
}

.status-badge.unavailable {
  background-color: #f8d7da;
  color: #721c24;
}

/* Image Carousel */
.image-carousel {
  position: relative;
  width: 100%;
  height: 250px;
  background: #f5f5f5;
  overflow: hidden;
}

.carousel-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.room-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0,0,0,0.6);
  color: white;
  border: none;
  padding: 10px 15px;
  cursor: pointer;
  font-size: 1.2rem;
  border-radius: 4px;
  transition: background 0.2s;
  z-index: 10;
}

.carousel-btn:hover {
  background: rgba(0,0,0,0.8);
}

.carousel-btn.prev {
  left: 10px;
}

.carousel-btn.next {
  right: 10px;
}

.image-counter {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(0,0,0,0.6);
  color: white;
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 0.8rem;
}

.no-image {
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  color: #999;
}

.room-card-body {
  padding: 15px 20px;
}

.description {
  margin: 0 0 12px 0;
  color: #555;
  font-size: 0.95rem;
  line-height: 1.4;
}

.address-info {
  margin: 8px 0;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
  font-size: 0.9rem;
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.address-label {
  font-weight: 600;
  color: #333;
  white-space: nowrap;
}

.address-text {
  color: #555;
  word-break: break-word;
}

.coordinates-info {
  font-size: 0.85rem;
  color: #666;
  margin: 4px 0 8px 0;
  padding: 4px 8px;
  background: #e9ecef;
  border-radius: 4px;
  display: inline-block;
}

.room-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  font-size: 0.9rem;
  color: #333;
  margin-top: 8px;
}

.room-details span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.room-card-actions {
  padding: 12px 20px;
  background: #f8f9fa;
  border-top: 1px solid #e9ecef;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.room-card-actions button {
  flex: 1;
  min-width: 80px;
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: opacity 0.2s;
}

.room-card-actions button:hover {
  opacity: 0.8;
}

.btn-toggle {
  background-color: #6c757d;
  color: white;
}

.btn-toggle.btn-unavailable {
  background-color: #dc3545;
}

.btn-toggle.btn-available {
  background-color: #28a745;
}

.btn-edit {
  background-color: #ffc107;
  color: #212529;
}

.btn-delete {
  background-color: #dc3545;
  color: white;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 8px;
  padding: 30px;
  max-width: 700px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content h2 {
  margin-top: 0;
  color: #1a1a1a;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
  font-size: 0.95rem;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 1rem;
  box-sizing: border-box;
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #0066cc;
  box-shadow: 0 0 0 2px rgba(0,102,204,0.2);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.form-group.checkbox {
  display: flex;
  align-items: center;
}

.form-group.checkbox label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  margin: 0;
}

.form-group.checkbox input {
  width: auto;
  margin: 0;
}

/* Image Upload */
.image-upload-area {
  border: 2px dashed #ced4da;
  border-radius: 6px;
  padding: 20px;
}

.upload-drop-zone {
  position: relative;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.file-input {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.upload-prompt {
  text-align: center;
  color: #666;
  pointer-events: none;
}

.upload-prompt span {
  display: block;
  font-size: 1rem;
  margin-bottom: 5px;
}

.upload-prompt small {
  font-size: 0.85rem;
  color: #999;
}

.uploaded-images {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px;
  margin-top: 15px;
}

.uploaded-image-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #e9ecef;
}

.uploaded-image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(220, 53, 69, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  transition: background 0.2s;
}

.remove-image-btn:hover {
  background: #dc3545;
}

.upload-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: #e9ecef;
}

.progress-bar {
  height: 100%;
  background: #0066cc;
  transition: width 0.3s;
}

.existing-images {
  margin-top: 15px;
}

.existing-images-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px;
  margin-top: 8px;
}

.existing-image-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #e9ecef;
}

.existing-image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
  justify-content: flex-end;
}

.btn-cancel {
  padding: 8px 20px;
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.btn-submit {
  padding: 8px 20px;
  background-color: #0066cc;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-cancel:hover,
.btn-submit:hover {
  opacity: 0.9;
}

/* Responsive */
@media (max-width: 768px) {
  .rooms-grid {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .admin-header {
    flex-direction: column;
    align-items: stretch;
  }

  .modal-content {
    padding: 20px;
  }

  .room-card-actions {
    flex-direction: column;
  }

  .room-card-actions button {
    width: 100%;
  }

  .image-carousel {
    height: 200px;
  }

  .address-info {
    flex-direction: column;
    gap: 4px;
  }
}
</style>