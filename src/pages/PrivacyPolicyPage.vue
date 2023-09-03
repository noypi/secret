<template>
    <div class="q-mt-xl q-pl-md full-width">
        <span class="text-h6">Privacy Policy</span>
        <p class="text-body text-left">
            migraso.org values your privacy and have ensured nothing from you will be stored at our end or at our server.
            <br />All Google related data are all stored locally at your own browser.
            <br />All your photos are stored at your own Google Drive account.

        </p>
    </div>
</template>

<script setup lang="ts">
import { useUserStore } from 'src/stores/user';

const $user = useUserStore();

$user.set_show_header(true);
</script>

