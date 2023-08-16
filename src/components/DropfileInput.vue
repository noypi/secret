<template>
    <div class="main">
        <q-file color="grey-3"
                outlined
                label-color="orange"
                v-model="file"
                label="Label"
                class="dropfile content-center"
                @update:model-value="on_file">

            <template #label>
                <div class="label text-h4 text-center space-x-5">
                    <q-icon class="q-ma-sm"
                            name="system_update_alt_outlined"
                            color="orange" />
                    <span class="ml-400 text-h5">drop file</span>
                </div>
            </template>

        </q-file>

        <q-img ref="img"
               :src="img_src">
            <div class="absolute-top text-subtitle1">
                <q-input input-class="text-orange"
                         label-color="orange"
                         label="Input Password"
                         v-model="password"
                         :type="is_pwd ? 'password' : 'text'"
                         class="">
                    <template v-slot:prepend>
                        <q-icon :name="is_pwd ? 'visibility' : 'visibility_off'"
                                color="orange"
                                @click="is_pwd = !is_pwd" />
                    </template>
                </q-input>
                <div style="background-color: black; opacity: .7;">
                    <q-icon :name="is_reveal ? 'visibility' : 'visibility_off'"
                            color="orange"
                            class="q-ml-sm"
                            @click="is_reveal = !is_reveal" />
                    <span v-if="is_reveal"
                          class="q-ml-md">{{ message }}</span>
                </div>
            </div>
        </q-img>

    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps({
    height: String,
    data: ArrayBuffer
})

const emit = defineEmits<{
    (e: 'update:data', data: ArrayBuffer): void
}>()

const is_reveal = ref(true);
const is_pwd = ref(true);
const file = ref();
const img_src = ref();
const password = ref('');
const message = ref('<no-message>')

function read_data_url(attached_file: File) {
    console.log({ attached_file })
    const reader = new FileReader();

    reader.readAsDataURL(attached_file);
    reader.onload = (e) => {
        img_src.value = reader.result;
    }
}

function read_array_buffer(attached_file: File) {
    const reader = new FileReader();
    reader.readAsArrayBuffer(attached_file);
    reader.onload = (e) => {
        console.log({ e })
        const buffer = reader.result as ArrayBuffer;
        emit('update:data', buffer);
    }
}

function on_file(attached_file: File) {
    read_data_url(attached_file);
    read_array_buffer(attached_file);
}

</script>

<style>
.dropfile .q-field__control {
    height: v-bind('props.height');
}

.dropfile .q-field__label {
    width: 100%;
}

.dropfile .q-field__label .q-icon {
    display: inline-block;
}

.dropfile .q-field__native>div {
    width: 100%;
    text-align: center;
}
</style>
