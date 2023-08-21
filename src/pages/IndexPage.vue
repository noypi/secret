<template>
    <div id="q-app">
        <p class="text-center q-mt-sm">
            Hide secret message in photos.
        </p>

        <div class="file-input q-ma-lg">
            <DropfileInput v-if="isEmpty($route.params.id)"
                           v-model:password="password"
                           @on-attach-file="on_attached_file" />

            <CanvasForm :data_url="data_url"
                        v-model:message="message"
                        v-model:password="password"
                        v-model:title="title"
                        :file_id="google_file_id"
                        @share="on_share"
                        @download="on_download" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { isEmpty } from 'lodash';

import DropfileInput from 'src/components/DropfileInput.vue';
import CanvasForm, { DownloadEventParams, ShareEventParams } from 'src/components/CanvasForm.vue';

import { get_google_direct_link, get_png_data_url_from_link } from 'src/lib/helpers';


const $route = useRoute();

const password = ref('');
const message = ref('');
const title = ref('');
const google_file_id = computed(() =>
    !isEmpty($route.params.id)
        // replace 'go' prefix
        ? $route.params.id.replace('go', '')
        : ''
);

const data_url = ref();

function read_data_url(file: File) {
    data_url.value = '';
    const reader = new FileReader();

    reader.readAsDataURL(file);
    reader.onload = (e) => {
        data_url.value = reader.result;
    }
}

function on_attached_file(file: File) {
    read_data_url(file);
}

async function on_download(data: DownloadEventParams) {
    const a = document.createElement('a');
    a.href = data.data_url;
    a.download = data.filename;
    a.click();
}

async function on_share(share: ShareEventParams) {
    navigator.share({
        title: share.filename,
        url: `https://secret.migraso.org/v/go${share.file_id}`
    });
}

onMounted(async () => {
    if (!isEmpty(google_file_id.value)) {
        // data_url.value = await get_png_data_url_from_link(
        //     get_google_direct_link(google_file_id.value)
        // );
    }

});
</script>

<style>
.file-input {}
</style>
