import { boot } from 'quasar/wrappers';
import GoogleSignInPlugin from "vue3-google-signin";


export default boot(async ({ app, router }) => {
    app.use(GoogleSignInPlugin, {
        clientId: '460016622463-ki1me0rf6c4f36cjrkr2qt58qspjinij.apps.googleusercontent.com'
    })
})
