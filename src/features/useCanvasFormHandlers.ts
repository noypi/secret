import { isMemoSame, ref } from "vue";
import { DownloadEventParams, ShareEventParams } from "src/components/CanvasForm.vue";
import { useGoogleStore } from "src/stores/google";
import { isEmpty } from 'lodash';

export function useCanvasFormHandlers() {

    const $google = useGoogleStore();

    const data_url = ref('');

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
        const params = !isEmpty(share.filename)
            ? `?title=${share.filename.replace(/.png$/, '')}`
            : '';
        navigator.clipboard.writeText('');
        navigator.share({
            title: '',
            url: `https://secret.migraso.org/v/go${share.file_id}` + params
        });
    }

    function read_data_url(file: File) {
        data_url.value = '';
        const reader = new FileReader();

        reader.readAsDataURL(file);
        reader.onload = (e) => {
            data_url.value = reader.result;
        }
    }

    async function on_delete(file_id: string) {
        await $google.delete_file(file_id);
    }

    return {
        on_share,
        on_delete,
        on_attached_file,
        on_download,
        data_url
    }
}
