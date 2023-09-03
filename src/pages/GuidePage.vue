<template>
    <div class="q-ma-md text-subtitle1 items-center full-width">
        <p class="q-ml-md">
            To use the serverless, direct-link, and private chat rooms,
            <br /> find the secret keys hidden in photos.
            <br /> or create a no-photo un-named rooms.
            <br />
            <br /> Chat rooms are encrypted from end to end,
            <br /> messages are safe and stays a secret.
        </p>
    </div>

    <UnnamedChannel />
</template>

<script setup lang="ts">
import UnnamedChannel from 'src/components/UnnamedChannelForm.vue';
import { useUserStore } from 'src/stores/user';


const $user = useUserStore();
$user.set_show_header(true);

</script>


