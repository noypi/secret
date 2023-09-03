<template>
    <div class="q-ml-md">
        <q-card class="my-card bg-secondary text-white content-center items-center justify-center"
                style="width: 350px;">
            <q-card-section>
                <div class="q-ma-sm absolute-right">
                    <q-btn icon="login"
                           class="q-mr-sm"
                           :disable="isEmpty(room_id)"
                           :to="`/chat/ch${toValue(room_id)}`" />
                    <q-btn icon="share"
                           :disable="isEmpty(room_id)"
                           @click="on_share" />
                </div>
                <div class="text-subtitle2"
                     style="text-wrap: wrap">Try creating un-named rooms</div>
            </q-card-section>

            <q-card-section>
                <q-input type="text"
                         class="q-mb-sm"
                         label="What is the Room ID?"
                         v-model="room_id" />
                {{ share_url }}
            </q-card-section>

            <q-separator dark />
        </q-card>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, toValue } from 'vue';
import { isEmpty } from 'lodash';

const share_url = computed(() => `https://secret.migraso.org/chat/ch${toValue(room_id)}`);

const room_id = ref('');

function on_share() {
    navigator.clipboard.writeText('');
    navigator.share({
        title: '',
        url: toValue(share_url)
    });
}

</script>

