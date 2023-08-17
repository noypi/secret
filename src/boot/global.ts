import { boot } from 'quasar/wrappers';
import { Buffer } from 'buffer';

export default boot(async (/* { app, router, ... } */) => {
    window.Buffer = Buffer;
});
