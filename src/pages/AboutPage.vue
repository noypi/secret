<template>
    <div class="q-ma-md text-subtitle1 items-center full-width">
        <p class="q-ml-md">
            Create your own direct-link, serverless, private chat rooms.
            <br />Messages are never stored, no server will ever read your messages.
            <br />Encrypted from end-to-end.
            <br />Truly private, truly secured.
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


