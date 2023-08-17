<template>
    <div id="q-app"
         style="height: 100vh">

        <q-btn @click="read">read</q-btn>
        <q-btn @click="write">write</q-btn>

        <q-input v-model="message"></q-input>
        <div>{{ read_result }}</div>

        <div class="file-input q-ma-lg">
            <DropfileInput :height="'100px'"
                           v-model:data="data" />

        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import DropfileInput from 'src/components/DropfileInput.vue';

import { get_proto_reader, get_proto_writer } from 'src/lib/proto';
import { SSL_OP_SSLEAY_080_CLIENT_DH_BUG } from 'constants';

const data = ref();
const message = ref('');
const read_result = ref('');


function on_data() {
    console.log({ data: data.value })
}

async function read() {
    const reader = get_proto_reader(data.value);
    read_result.value = '';

    for (let i = 0; i < 40; i++) {
        const data = await reader?.getReader().read()
        if (!data) {
            console.log('no more data', { data })
            break;
        }
        console.log('read data', { data })
        read_result.value += data;
    }
}

function write() {
    const writer = get_proto_writer(data.value).getWriter();
    writer.write(message.value);
    writer.close();

}

watch(
    data,
    _ => {
        on_data();
    }
)

</script>

<style>
.file-input {}
</style>
