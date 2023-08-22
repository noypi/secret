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
                <GoogleSignInButton @onSuccess="on_google_signin_success" />
            </q-card-actions>
        </q-card>

    </div>
</template>

<script setup lang="ts">
import { GoogleSignInButton } from 'vue3-google-signin';

function on_google_signin_success() {

}
</script>
