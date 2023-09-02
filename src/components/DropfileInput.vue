<template>
    <div class="dropfile">
        <div class="relative-position no-wrap">
            <div class="text-center">
                <span class="cursor-pointer">
                    <div>
                        <q-icon :class="!isEmpty(filename) ? 'text-h5' : 'text-h2'"
                                class="input-icon"
                                :name="matSystemUpdateAlt"
                                color="orange" />
                    </div>
                    <div v-if="isEmpty(filename)"
                         class="cursor-pointer text-h4 text-orange flex flex-center">select photo</div>

                    <div v-if="!isEmpty(filename)"
                         class="q-mt-md cursor-pointer text-black flex flex-center">{{ filename }}</div>
                </span>

            </div>

            <q-input type="file"
                     tabindex="-1"
                     :model-value="input_file"
                     @update:model-value="on_file"
                     class="input-file absolute-full fit cursor-pointer">
                <template #label></template>
            </q-input>

            <q-input v-if="false"
                     type="text"
                     class="q-px-sm"
                     :model-value="url_input"
                     label=" Paste Link Copied from Instagram, Facebook or other photos from internet">
                <template v-slot:prepend>
                    <q-icon name="content_paste"
                            @click="on_url_content_paste"
                            color="blue"
                            class="cursor-pointer" />
                </template>
            </q-input>
        </div>




    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { matSystemUpdateAlt } from '@quasar/extras/material-icons';
import { isEmpty } from 'lodash';

const props = defineProps({
    width: String,
    message: String,
    password: String,
})

const emits = defineEmits<{
    (e: 'on-attach-file', file: File): void
}>()

const input_file = ref();
const url_input = ref('');
const filename = ref('');

async function on_url_content_paste() {
    const text = await navigator.clipboard.readText();
    url_input.value = text;
}

function on_file(attached_files: FileList) {
    if (!attached_files.length) {
        return;
    }

    const file = attached_files.item(0);
    filename.value = file?.name;
    emits('on-attach-file', file);
}

</script>

<style>
.dropfile {
    border: 1px solid #e1e1e1;
    width: v-bind('props.width')
}

.dropfile .q-field__control {
    height: v-bind('props.height');
}

.dropfile .q-field__label .q-icon {
    display: inline-block;
}

.dropfile .q-field__native>div {
    width: 100%;
    text-align: center;
}

.dropfile .canvas {
    width: v-bind('props.width');
}

.dropfile .q-img__content .text-subtitle1 {
    width: v-bind('props.width');
    display: v-bind('img_subtitle1');
}

.dropfile .input-icon {
    display: inline-block;
}

.dropfile .input-file .q-field__native {
    opacity: 0;
}

input[type='file'] {
    opacity: 0;
    cursor: pointer;
    font-size: 0;
    position: absolute;
}
</style>
