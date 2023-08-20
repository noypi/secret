import { defineStore } from 'pinia';
import { useQuasar, LocalStorage } from 'quasar';
import axios from 'axios';
import { isEmpty, get, merge } from 'lodash';
import { Schema$File } from 'src/types/google-drive';

const GOOGLE_TOKEN_KEY = 'google-token';

const UPLOAD_ENDPOINT = 'https://www.googleapis.com/upload/drive/v3/files';
const META_ENDPOINT = 'https://www.googleapis.com/drive/v3/files';
const SECRET_FOLDER = 'secret.migraso.org';

export interface GoogleTokenInfo {
    issued_to: string;
    audience: string;
    user_id: string;
    scope: string;
    expires_in: number;
    email: string;
    verified_email: string;
    access_type: string;
}

export interface DriveUploadParams {
    filename: string;
    body: ReadableStream;
}

export interface DriveMedia {
    mimeType: string;
    body: any;
}

export const useUserStore = defineStore('user', {
    state: () => ({
    }),

    getters: {

    },

    actions: {
        // async get_google_drive() {
        //     const access_token = this.get_google_access_token();
        //     const $drive = new drive_v3.Drive({ access_token });
        //     // const $drive = google.drive({
        //     //     version: 'v3',
        //     //     access_token,
        //     // });

        //     return $drive;
        // },

        // https://developers.google.com/drive/api/guides/folder#create
        // async drive_ensure_secret_folder() {
        //     const $drive = await this.get_google_drive();
        //     $drive.files.list();
        // },

        // // https://developers.google.com/drive/api/guides/manage-uploads
        // async drive_upload_file(media: DriveMedia) {
        //     const $drive = await this.get_google_drive();
        //     $drive.files.create()
        // },

        async get_drive_folder_id() {
            const access_token = await this.get_google_access_token();
            const fileMetadata = {
                q: `mimeType='application/vnd.google-apps.folder' and name='${SECRET_FOLDER}'`,
                spaces: ['drive']
            };
            const response = await axios.get(META_ENDPOINT, {
                params: {
                    ...fileMetadata,
                    fields: 'files(id)',
                    access_token,
                }
            });
            return get(response, 'data.files.0');
        },

        async create_drive_folder() {
            const access_token = await this.get_google_access_token();
            const fileMetadata = {
                name: SECRET_FOLDER,
                mimeType: 'application/vnd.google-apps.folder',
            };

            const response = await axios.post(META_ENDPOINT, {
                ...fileMetadata,
                fields: 'id' // for response
            }, {
                params: {
                    access_token,
                },
            });

            return get(response, 'data');
        },

        async drive_upload_png_file({ filename, body }: DriveUploadParams) {
            const access_token = await this.get_google_access_token();
            const { id } = (await this.get_drive_folder_id()) ?? await this.create_drive_folder();
            if (!id) {
                throw new 'no secret folder created';
            }

            const fileMetadata = {
                name: filename + '.png',
                parents: [id],

            };
            const media = {
                mimeType: 'image/png',
                body// ReaderStream
            }
            return axios.post(META_ENDPOINT, {
                ...fileMetadata,
                media,
                fields: 'id' // for response
            }, {
                headers: {
                    'Content-Type': 'image/png'
                },
                params: {
                    access_token,
                    uploadType: 'media'
                }
            });
        },

        async get_google_access_token() {
            return LocalStorage.getItem(GOOGLE_TOKEN_KEY);
        },

        async set_google_access_token(access_token: string) {
            LocalStorage.set(GOOGLE_TOKEN_KEY, access_token);
        },

        async remove_google_access_token() {
            LocalStorage.remove(GOOGLE_TOKEN_KEY);
        },

        async is_google_signin() {
            return !isEmpty(await this.get_google_access_token());
        },

        async google_token_info(): Promise<GoogleTokenInfo> {
            const access_token = await this.get_google_access_token();
            const endpoint = 'https://www.googleapis.com/oauth2/v1/tokeninfo';
            const response = await axios.get(endpoint, {
                params: { access_token }
            });
            return get(response, 'data');
        }
    }
});
