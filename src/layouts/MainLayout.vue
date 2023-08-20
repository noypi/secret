<template>
    <q-layout view="hHh lpR fFf">

        <q-header reveal
                  elevated
                  class="bg-primary text-white">
            <q-toolbar>
                <q-toolbar-title class="cursor-pointer"
                                 @click="$router.push('/')">
                    <q-avatar>
                        <img src="/images/logo-filled-114x114.png">
                    </q-avatar>
                    secret.migraso.org
                </q-toolbar-title>
                <div class="cursor-pointer">
                    <a @click="$router.push('/privacy-policy')">Privacy Policy</a>
                </div>
            </q-toolbar>
        </q-header>

        <q-page-container>
            <router-view />
        </q-page-container>

    </q-layout>
</template>


<script setup lang="ts">
import { useRouter } from 'vue-router';

const $router = useRouter();

</script>
