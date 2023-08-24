import { defineStore } from 'pinia';
import { useQuasar, LocalStorage } from 'quasar';
import axios from 'axios';
import { isEmpty, get, merge } from 'lodash';

const GOOGLE_TOKEN_KEY = '--gtk';

const UPLOAD_ENDPOINT = 'https://www.googleapis.com/upload/drive/v3/files';
const META_ENDPOINT = 'https://www.googleapis.com/drive/v3/files';
const META_ENDPOINT_v2 = 'https://www.googleapis.com/drive/v2/files';

const CGI_SERVER = process.env.CGI_SERVER;

// https://www.googleapis.com/drive/v3/files/{fileId}/permissions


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
    content: Uint8Array;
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

        async get_drive_direct_link(file_id: string) {
            const url = `${CGI_SERVER}/l?id=${file_id}`;
            const response = await axios.get(url);

            return get(response, 'data');
        },

        async download_drive_file(file_id: string) {
            const { location } = await this.get_drive_direct_link(file_id);
            const download_url = location;

            const response = await axios.get(download_url, {
                responseType: 'arraybuffer'
            });

            return get(response, 'data');
        },

        async get_drive_folder_id() {
            const access_token = this.get_google_access_token();
            const fileMetadata = {
                q: `mimeType='application/vnd.google-apps.folder' and name='${SECRET_FOLDER}'`,
                spaces: ['drive']
            };
            const response = await axios.get(META_ENDPOINT, {
                params: {
                    ...fileMetadata,
                    fields: 'files(id)',
                },
                headers: {
                    ...get_authorization(<string>access_token),
                }
            });
            return get(response, 'data.files.0');
        },

        async create_drive_folder() {
            const access_token = this.get_google_access_token();
            const fileMetadata = {
                name: SECRET_FOLDER,
                mimeType: 'application/vnd.google-apps.folder',
            };

            const response = await axios.post(META_ENDPOINT, {
                ...fileMetadata,
                fields: 'id' // for response
            }, {
                headers: {
                    ...get_authorization(<string>access_token),
                }
            });

            return get(response, 'data');
        },

        async drive_upload_png_file({ filename, content }: DriveUploadParams) {
            const access_token = this.get_google_access_token();
            const { id } = (await this.get_drive_folder_id()) ?? await this.create_drive_folder();
            if (!id) {
                throw new 'no secret folder created';
            }

            const filename_ext = filename + '.png';
            const meta = {
                name: filename_ext,
                parents: [id],
                fields: 'id'
            }

            const meta_blob = new Blob([JSON.stringify(meta)], {
                type: 'application/json; charset=UTF-8'
            });

            const content_blob = new Blob([content], {
                type: 'image/png'
            });

            const form_data = new FormData();
            form_data.append('metadata', meta_blob, 'metadata');
            form_data.append('data', content_blob, filename_ext);

            const response = await axios.post(
                UPLOAD_ENDPOINT,
                form_data,
                {
                    params: {
                        uploadType: 'multipart'
                    },
                    headers: {
                        ...get_authorization(<string>access_token),
                        'Content-Type': 'multipart/related',
                    }
                }
            );
            const file_id = get(response, 'data.id');
            if (isEmpty(file_id)) {
                return {};
            }

            // set permissions
            await axios.post(
                META_ENDPOINT + `/${file_id}/permissions`,
                {
                    role: 'reader',
                    type: 'anyone'
                },
                {
                    params: { alt: 'json' },
                    headers: {
                        ...get_authorization(access_token),
                        'Content-Type': 'application/json',
                    }
                }
            );

            return response;
        },

        get_google_access_token() {
            return LocalStorage.getItem(GOOGLE_TOKEN_KEY);
        },

        async set_google_access_token(access_token: string) {
            LocalStorage.set(GOOGLE_TOKEN_KEY, access_token);
        },

        async remove_google_access_token() {
            LocalStorage.remove(GOOGLE_TOKEN_KEY);
        },

        is_google_signin() {
            return !isEmpty(this.get_google_access_token());
        },

        async google_token_info(): Promise<GoogleTokenInfo> {
            const access_token = this.get_google_access_token();
            const endpoint = 'https://www.googleapis.com/oauth2/v1/tokeninfo';
            const response = await axios.get(endpoint, {
                params: { access_token }
            });
            return get(response, 'data');
        }
    }
});


function get_authorization(bearer: string) {
    return { 'Authorization': `Bearer ${bearer}` };
}
