<template>
    <div class="q-mt-md">
        <UnnamedChannel />
    </div>
</template>

<script setup lang="ts">
import UnnamedChannel from 'src/components/UnnamedChannelForm.vue';
import { useUserStore } from 'src/stores/user';

const $user = useUserStore();
$user.set_show_header(true);
</script>
