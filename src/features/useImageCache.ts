import { Ref, ref } from "vue";

export interface UseImageCacheParams {
    canvas: Ref<any>;
    on_load?: (canvas_context) => void;
}

export function useImageCache({ canvas, on_load }: UseImageCacheParams) {
    const image_cache = new Image();
    image_cache.onload = on_load_image_cache;

    async function on_load_image_cache() {
        const ctx = canvas.value.getContext('2d', { willReadFrequently: true });

        canvas.value.height = image_cache.height;
        canvas.value.width = image_cache.width;
        ctx.drawImage(
            image_cache,
            0, 0, image_cache.width, image_cache.height
        );

        on_load && await on_load(ctx);
    }

    return {
        image_cache
    }
}
