<template>
    <div id="q-app">
        <p class="text-center q-mt-sm">
            Hide secret message in photos.
        </p>

        <div class="file-input q-ma-lg">
            <DropfileInput v-model:password="password"
                           @on-attach-file="on_attached_file" />

            <CanvasForm :data_url="data_url"
                        v-model:message="message"
                        v-model:password="password"
                        v-model:title="title"
                        @share="on_share"
                        @download="on_download" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import DropfileInput from 'src/components/DropfileInput.vue';
import CanvasForm, { DownloadEventParams, ShareEventParams } from 'src/components/CanvasForm.vue';

import { get_proto_reader, get_proto_writer } from 'src/lib/proto';

//const data = ref();
const read_result = ref('');
const data_url = ref('');

const password = ref('');
const message = ref('');
const title = ref('');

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
        files: [share.file],
    });
}

function write() {
    const writer = get_proto_writer(data.value).getWriter();
    writer.write(message.value);
    writer.close();

}
</script>

<style>
.file-input {}
</style>
