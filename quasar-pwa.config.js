module.exports = {
    // workboxPluginMode: 'InjectManifest',
    // workboxOptions: {},
    manifest: {
        name: 'Secret Message in Photos and Private Chat Rooms',
        short_name: 'SecretM',
        description: 'Hidden secret message in photos and private chat rooms',
        display: 'standalone',
        icons: [
            {
                'src': 'icons/icon-128x128.png',
                'sizes': '128x128',
                'type': 'image/png'
            },
            {
                'src': 'icons/icon-192x192.png',
                'sizes': '192x192',
                'type': 'image/png'
            },
            {
                'src': 'icons/icon-256x256.png',
                'sizes': '256x256',
                'type': 'image/png'
            },
            {
                'src': 'icons/icon-384x384.png',
                'sizes': '384x384',
                'type': 'image/png'
            },
            {
                'src': 'icons/icon-512x512.png',
                'sizes': '512x512',
                'type': 'image/png'
            }
        ],
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#027be3'
    },

    // Use this OR metaVariablesFn, but not both;
    // variables used to inject specific PWA
    // meta tags (below are default values);
    metaVariables: {
        appleMobileWebAppCapable: 'yes',
        appleMobileWebAppStatusBarStyle: 'default',
        appleTouchIcon120: 'icons/apple-icon-120x120.png',
        appleTouchIcon180: 'icons/apple-icon-180x180.png',
        appleTouchIcon152: 'icons/apple-icon-152x152.png',
        appleTouchIcon167: 'icons/apple-icon-167x167.png',
        appleSafariPinnedTab: 'icons/safari-pinned-tab.svg',
        msapplicationTileImage: 'icons/ms-icon-144x144.png',
        msapplicationTileColor: '#000000'
    },

    // Optional, overrides metaVariables above;
    // Use this OR metaVariables, but not both;
    metaVariablesFn(manifest) {
        // ...
        return [
            {
                // this entry will generate:
                // <meta name="theme-color" content="ff0">

                tagName: 'meta',
                attributes: {
                    name: 'theme-color',
                    content: '#ff0'
                }
            },

            {
                // this entry will generate:
                // <link rel="apple-touch-icon" sizes="180x180" href="icons/icon-180.png">
                // references /public/icons/icon-180.png

                tagName: 'link',
                attributes: {
                    rel: 'apple-touch-icon',
                    sizes: '180x180',
                    href: 'icons/icon-180.png'
                },
                closeTag: false // this is optional;
                // specifies if tag also needs an explicit closing tag;
                // it's Boolean false by default
            }
        ]
    },

    // optional; webpack config Object for
    // the custom service worker ONLY (/src-pwa/custom-service-worker.[js|ts])
    // if using workbox in InjectManifest mode
    extendWebpackCustomSW(cfg) {
        // directly change props of cfg;
        // no need to return anything
    },

    // optional; EQUIVALENT to extendWebpackCustomSW() but uses webpack-chain;
    // for the custom service worker ONLY (/src-pwa/custom-service-worker.[js|ts])
    // if using workbox in InjectManifest mode
    chainWebpackCustomSW(chain) {
        // chain is a webpack-chain instance
        // of the Webpack configuration

        // example:
        // chain.plugin('eslint-webpack-plugin')
        //   .use(ESLintPlugin, [{ extensions: [ 'js' ] }])
    }
}
