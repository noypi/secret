<template>
    <div>
        <q-infinite-scroll @load="on_load"
                           :disable="disable_inifinity_scroll"
                           :offset="250">
            <div class="flex q-ma-sm">
                <q-card v-for="(file) in files"
                        :key="file.id"
                        bordered
                        style="width:300px"
                        class="bg-white-9 q-mr-sm q-mb-sm cursor-pointer"
                        @click="$router.push(`/v/${file.id}`)">
                    <q-card-section>
                        <q-img :src="file.thumbnailLink"
                               class="">
                            <div class="absolute-bottom text-subtitle2 text-center">
                                {{ file.name }}
                            </div>
                        </q-img>
                    </q-card-section>
                    <q-card-section>

                    </q-card-section>

                </q-card>
            </div>

            <template v-slot:loading>
                <div class="row justify-center q-my-md">
                    <q-spinner-dots color="primary"
                                    size="40px" />
                </div>
            </template>
        </q-infinite-scroll>
    </div>
</template>

<script setup lang="ts">
import { QueryFile, useGoogleStore } from 'src/stores/google';
import { ref } from 'vue';
import { isEmpty } from 'lodash';

const $google = useGoogleStore();
const files = ref([] as QueryFile[]);
const page_token = ref('');
const disable_inifinity_scroll = ref(false);

async function on_load(index, done) {
    disable_inifinity_scroll.value = page_token.value === null;
    if (disable_inifinity_scroll.value) {
        return;
    }

    const result = await $google.get_files(page_token.value);
    page_token.value = result?.nextPageToken ?? null;
    files.value.push(...result?.files);
    done();
}
</script>
