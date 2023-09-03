import { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
    {
        path: '/',
        component: () => import('layouts/MainLayout.vue'),
        children: [
            { path: '/create-key', component: () => import('pages/IndexPage.vue') },
            { path: '/v/:id', component: () => import('pages/ViewPhotoPage.vue') },
            { path: '/gallery', component: () => import('pages/GalleryPage.vue') },
            { path: '', redirect: { name: 'guide' } },
            { path: '/guide', name: 'guide', component: () => import('pages/GuidePage.vue') },
            { path: '/about', name: 'about', component: () => import('pages/AboutPage.vue') },
            { path: '/privacy-policy', component: () => import('pages/PrivacyPolicyPage.vue') },
            { path: '/chat/:channel_id', component: () => import('pages/ChatPage.vue') },
            { path: '/chat', component: () => import('pages/ChatPage.vue') },
            { path: '/create-unnamed', component: () => import('pages/CreateUnnamedChannel.vue') }
        ],
    },

    // Always leave this as last one,
    // but you can also remove it
    {
        path: '/:catchAll(.*)*',
        component: () => import('pages/ErrorNotFound.vue'),
    },
];

export default routes;
