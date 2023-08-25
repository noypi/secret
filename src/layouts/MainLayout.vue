<template>
    <q-layout view="hHh lpR fFf">
        <q-header reveal
                  elevated
                  class="bg-primary text-white">
            <q-toolbar>
                <q-toolbar-title class="cursor-pointer"
                                 @click="$router.push('/')">
                    <q-avatar>
                        <img src="/icons/icon-128x128.png">
                    </q-avatar>
                    secret.migraso.org
                </q-toolbar-title>
                <div class="cursor-pointer">
                    <a @click="$router.push('/privacy-policy')">Privacy Policy</a>
                </div>
            </q-toolbar>
        </q-header>

        <q-page-container>
            <q-btn v-if="!is_pwa && has_prompt"
                   @click="$user.prompt()"
                   label="install" />
            <router-view />
        </q-page-container>

    </q-layout>
</template>


<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from 'src/stores/user';

const $user = useUserStore();
const $router = useRouter();

const is_pwa = computed(() => $user.is_pwa);
const has_prompt = computed(() => $user.has_prompt);

onMounted(async () => {
    const token_info = await $user.google_token_info()
        .catch(error => {
            return {};
        });
    //console.log({ token_info });
    if (!token_info.expires_in) {
        await $user.remove_google_access_token();
    }
});


</script>
