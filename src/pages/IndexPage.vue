<template>
    <div class="flex justify-center q-mx-md">
        <div class="q-mt-sm block">
            Hide secret message in photos.
        </div>

        <div class="flex justify-center block q-mt-lg full-width">
            <DropfileInput v-if="isEmpty($route.params.id)"
                           class="justify-center tw-justify-center block full-width"
                           width="300px"
                           v-model:password="password"
                           @on-attach-file="on_attached_file" />

            <CanvasForm :data-url="data_url"
                        v-model:message="message"
                        v-model:password="password"
                        v-model:title="title"
                        @share="on_share"
                        @download="on_download" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { isEmpty } from 'lodash';

import DropfileInput from 'src/components/DropfileInput.vue';
import CanvasForm from 'src/components/CanvasForm.vue';
import { useCanvasFormHandlers } from 'src/features';


const $route = useRoute();

const password = ref('');
const message = ref('');
const title = ref('');

const {
    on_share,
    on_attached_file,
    on_download,
    data_url
} = useCanvasFormHandlers();


// onMounted(async () => {
//     if (!isEmpty(google_file_id.value)) {
//         // data_url.value = await get_png_data_url_from_link(
//         //     get_google_direct_link(google_file_id.value)
//         // );
//     }

// });
</script>
