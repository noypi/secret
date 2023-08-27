<template>
    <div>
        <q-infinite-scroll @load="on_load"
                           ref="scroller"
                           :disable="disable_inifinity_scroll"
                           :offset="250">
            <div class="flex q-ma-sm justify-center">
                <q-card v-for="(file) in  files "
                        :key="file.id"
                        bordered
                        style="width:300px; max-height:232px"
                        class="bg-white-9 q-mx-sm q-mb-sm cursor-pointer">
                    <q-card-section class="flex q-pa-sm q-ma-none">
                        <q-img :src="file.thumbnailLink"
                               style="max-height:210px"
                               @click="$router.push(`/v/go${file.id}?title=${file.name.replace(/.png$/, '')}`)"
                               class="">
                            <div class="absolute-bottom text-subtitle2 text-center">
                                {{ file.name.replace(/.png$/, '') }}
                                <q-btn flat
                                       class="text-white absolute-left"
                                       :icon="matShare"
                                       @click.stop="on_share({ file_id: file.id, filename: file.name })" />

                                <q-btn flat
                                       class="text-white absolute-right"
                                       :icon="matDelete"
                                       @click.stop="on_delete_wrap(file.id)" />
                            </div>

                        </q-img>
                    </q-card-section>
                    <q-card-section class="q-pa-none q-ma-none">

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
import { onBeforeMount, ref } from 'vue';
import { matShare, matDelete } from '@quasar/extras/material-icons';
import { QueryFile, useGoogleStore } from 'src/stores/google';
import { useRouter } from 'vue-router';
import { isEmpty } from 'lodash';
import { useCanvasFormHandlers } from 'src/features';

const $google = useGoogleStore();
const $router = useRouter();

const scroller = ref();
const files = ref([] as QueryFile[]);
const page_token = ref('');
const disable_inifinity_scroll = ref(false);

const {
    on_share,
    on_delete
} = useCanvasFormHandlers();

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

async function on_delete_wrap(file_id: string) {
    await on_delete(file_id);

    page_token.value = '';
    files.value = [];
    disable_inifinity_scroll.value = false;
    scroller.value.reset();
}

onBeforeMount(() => {
    if (!$google.is_signed_in) {
        $router.push('/');
    }
});
</script>
