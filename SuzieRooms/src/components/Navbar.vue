<!-- NavBar.vue -->
<template>
    <nav>
        <RouterLink to="/">Home</RouterLink>
        <RouterLink v-if="isAuthenticated" to="/reservations">Reservations</RouterLink>
        <RouterLink v-if="isAdmin" to="/admin">Admin</RouterLink>
        <RouterLink v-if="!isAuthenticated" to="/login">Login</RouterLink>
        <button v-if="isAuthenticated" @click="handleLogout" class="logout-btn">Logout</button>
    </nav>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../supabase/client'

const router = useRouter()
const user = ref(null)

// Computed properties
const isAuthenticated = computed(() => !!user.value)
const isAdmin = computed(() => user.value?.email === 'admin@example.com') // Change this to your admin email

// Check user on mount
const checkUser = async () => {
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    user.value = currentUser
}

// Handle logout
const handleLogout = async () => {
    await supabase.auth.signOut()
    user.value = null
    router.push('/')
}

// Listen for auth changes
onMounted(() => {
    checkUser()
    
    supabase.auth.onAuthStateChange((event, session) => {
        user.value = session?.user || null
    })
})
</script>

<style scoped>
nav {
    display: flex;
    gap: 25px;
    padding: 20px;
    background: #1f2937;
    align-items: center;
}

a {
    color: white;
    text-decoration: none;
    transition: opacity 0.2s;
}

a:hover {
    opacity: 0.8;
}

.router-link-active {
    font-weight: bold;
    color: #60a5fa;
}

.logout-btn {
    background: none;
    border: none;
    color: white;
    cursor: pointer;
    font-size: 1rem;
    padding: 0;
    transition: opacity 0.2s;
}

.logout-btn:hover {
    opacity: 0.8;
}
</style>