<template>
    <div id="q-app"
         style="height: 100vh">

        <div class="file-input q-ma-lg">
            <DropfileInput :height="'100px'"
                           v-model:data="data" />

        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import DropfileInput from 'src/components/DropfileInput.vue';

const data = ref();

function on_data() {
    console.log({ data })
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
