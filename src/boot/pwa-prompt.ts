import { boot } from 'quasar/wrappers';
import { useUserStore } from 'src/stores/user';

const $user = useUserStore();

// "async" is optional;
// more info on params: https://v2.quasar.dev/quasar-cli/boot-files
export default boot(async ({ app, router }) => {

})

window.addEventListener('beforeinstallprompt', function (event) {
    // Prevent Chrome 67 and earlier from automatically showing the prompt:
    event.preventDefault()

    $user.set_pwa_prompt(event);
})

/*
  Track how the PWA was launched
*/
window.addEventListener('DOMContentLoaded', () => {
    let mode = 'browser tab'

    if (navigator.standalone) {
        mode = 'standalone-ios'
    }

    if (window.matchMedia('(display-mode: standalone)').matches) {
        mode = 'standalone'
    }

    $user.set_pwa_display_mode(mode);
})

/*
  Track when the display mode changes
*/
window.addEventListener('DOMContentLoaded', () => {
    window.matchMedia('(display-mode: standalone)').addListener((evt) => {
        let mode = 'browser tab'

        if (evt.matches) {
            mode = 'standalone'
        }

        $user.set_pwa_display_mode(mode);
    })
})
