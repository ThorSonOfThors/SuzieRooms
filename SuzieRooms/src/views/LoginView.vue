<template>
    <div class="login-container">

        <div class="login-card">

            <h1>Admin Login</h1>

            <form @submit.prevent="login">

                <input
                    v-model="email"
                    type="email"
                    placeholder="Email"
                    required
                />

                <input
                    v-model="password"
                    type="password"
                    placeholder="Password"
                    required
                />

                <button
                    type="submit"
                    :disabled="loading"
                >
                    {{ loading ? "Logging in..." : "Login" }}
                </button>

                <p
                    v-if="errorMessage"
                    class="error"
                >
                    {{ errorMessage }}
                </p>

            </form>

        </div>

    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../supabase/client'

const router = useRouter()

const email = ref('')
const password = ref('')

const loading = ref(false)
const errorMessage = ref('')

const login = async () => {

    errorMessage.value = ""
    loading.value = true

    try {

        const { data, error } =
            await supabase.auth.signInWithPassword({

                email: email.value,
                password: password.value

            })

        if (error) {

            errorMessage.value = error.message
            return

        }

        const { data: profile, error: profileError } =
            await supabase

                .from("profiles")

                .select("role")

                .eq("id", data.user.id)

                .single()

        if (profileError) {

            await supabase.auth.signOut()

            errorMessage.value = "Profile not found."

            return

        }

        if (profile.role !== "admin") {

            await supabase.auth.signOut()

            errorMessage.value =
                "Only administrators can access this page."

            return

        }

        router.push("/admin")

    }
    catch (err) {

        console.error(err)

        errorMessage.value =
            "Unexpected error occurred."

    }
    finally {

        loading.value = false

    }

}
</script>

<style scoped>

.login-container{

    display:flex;

    justify-content:center;

    align-items:center;

    height:100vh;

    background:#f5f5f5;

}

.login-card{

    width:400px;

    background:white;

    padding:40px;

    border-radius:12px;

    box-shadow:0 4px 15px rgba(0,0,0,.15);

}

h1{

    text-align:center;

    margin-bottom:30px;

}

form{

    display:flex;

    flex-direction:column;

    gap:20px;

}

input{

    padding:12px;

    border:1px solid #ccc;

    border-radius:8px;

    font-size:16px;

}

button{

    padding:12px;

    border:none;

    border-radius:8px;

    background:#2563eb;

    color:white;

    cursor:pointer;

    font-size:16px;

}

button:hover{

    background:#1d4ed8;

}

button:disabled{

    opacity:0.7;

    cursor:not-allowed;

}

.error{

    color:red;

    text-align:center;

}

</style>