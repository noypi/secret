<template>
    <div id="q-app">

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
import CanvasForm from 'src/components/CanvasForm.vue';

import { get_proto_reader, get_proto_writer } from 'src/lib/proto';

//const data = ref();
const read_result = ref('');
const data_url = ref('');

const password = ref('');
const message = ref('');
const title = ref('');


function on_data() {
    console.log({ data: data.value })
}

function read_data_url(file: File) {
    const reader = new FileReader();

    reader.readAsDataURL(file);
    reader.onload = (e) => {
        data_url.value = reader.result;
    }
}

// function read_array_buffer(attached_file: File) {
//     const reader = new FileReader();
//     reader.readAsArrayBuffer(attached_file);
//     reader.onload = (e) => {
//         console.log({ e })
//         const buffer = reader.result as ArrayBuffer;
//         data.value = buffer;
//     }
// }

function on_attached_file(file: File) {
    read_data_url(file);
    //read_array_buffer(file);
}

function data_url_to_file(data_url: string, filename: string) {
    let arr = data_url.split(',');
    let mimeType = arr[0].match(/:(.*?);/)[1];
    let decodedData = atob(arr[1]);
    let lengthOfDecodedData = decodedData.length;

    console.log({ mimeType, lengthOfDecodedData });
    let u8array = new Uint8Array(lengthOfDecodedData);
    while (lengthOfDecodedData--) {
        u8array[lengthOfDecodedData] = decodedData.charCodeAt(lengthOfDecodedData);
    }
    return new File([u8array], filename, { type: mimeType });
};

async function on_download() {

}

async function on_share() {

}

async function read() {
    const file = data_url_to_file(image_cache.src, 'my photo');
    console.log({ file, canshare: navigator.canShare({ files: [file] }) })
    navigator.share({
        title: 'Web Share API Polyfill',
        text: 'A polyfill for the Share API. Use it to share in both desktops and mobile devices.',
        files: [file],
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
