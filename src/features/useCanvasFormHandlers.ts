import { ref } from "vue";
import { DownloadEventParams, ShareEventParams } from "src/components/CanvasForm.vue";

export function useCanvasFormHandlers() {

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
        navigator.clipboard.writeText('');
        navigator.share({
            title: share.filename,
            url: `https://secret.migraso.org/v/go${share.file_id}`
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

    return {
        on_share,
        on_attached_file,
        on_download,
        data_url
    }
}
