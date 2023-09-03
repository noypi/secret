<template>
    <div class="flex justify-center q-mx-md">
        <div class="q-mt-sm block">
            The room keys are hidden in photos.
        </div>

        <div class="flex justify-center block q-mt-lg full-width">
            <DropfileInput v-if="isEmpty($route.params.id)"
                           class="justify-center tw-justify-center block full-width q-mb-lg"
                           width="300px"
                           v-model:password="password"
                           @on-attach-file="on_attached_file" />

            <CanvasForm class=""
                        :data-url="data_url"
                        v-model:message="message"
                        v-model:password="password"
                        v-model:title="title"
                        @share="on_share"
                        @download="on_download" />
        </div>
        <amp-ad width="100vw"
                height="320"
                type="adsense"
                data-ad-client="ca-pub-1377637097769377"
                data-ad-slot="6169123490"
                data-auto-format="rspv"
                data-full-width="">
            <div overflow=""></div>
        </amp-ad>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { isEmpty } from 'lodash';

import DropfileInput from 'src/components/DropfileInput.vue';
import CanvasForm from 'src/components/CanvasForm.vue';
import { useCanvasFormHandlers } from 'src/features';
import { useUserStore } from 'src/stores/user';

const $route = useRoute();
const $user = useUserStore();

$user.set_show_header(true);

const password = ref('');
const message = ref('');
const title = ref('');

const {
    on_share,
    on_attached_file,
    on_download,
    data_url
} = useCanvasFormHandlers();

</script>
