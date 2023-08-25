<template>
    <div class="">
        <q-card class="my-card bg-secondary text-white tw-max-w-xs">
            <q-card-section>
                <div class="text-h6">Google Sign-in Required</div>
                <div class="text-subtitle2">
                    To process photos saved in Google Drive,
                    you must sign in with Google.
                </div>
            </q-card-section>

            <q-separator dark />

            <q-card-actions class="tw-justify-center">
                <q-btn :icon="evaGoogleOutline"
                       color="primary"
                       label="google signin"
                       :disable="!isReady"
                       @click="props.googleLogin" />
            </q-card-actions>
        </q-card>

    </div>
</template>

<script setup lang="ts">
import { evaGoogleOutline } from '@quasar/extras/eva-icons';
import { GoogleSignInButton } from 'vue3-google-signin';

const props = defineProps({
    isReady: Boolean,
    googleLogin: Function
});

</script>
