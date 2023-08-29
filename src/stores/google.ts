import { defineStore } from 'pinia';
import axios from 'axios';
import { get, isEmpty, merge } from 'lodash';
import { useStorageStore } from './storage';
import { computed, toValue } from 'vue';

export const GOOGLE_USER_INFO_KEY = '--gotk';

const UPLOAD_ENDPOINT = 'https://www.googleapis.com/upload/drive/v3/files';
const META_ENDPOINT = 'https://www.googleapis.com/drive/v3/files';

// https://www.googleapis.com/drive/v3/files/{fileId}/permissions

const SECRET_FOLDER = 'secret.migraso.org';
const CGI_SERVER = process.env.CGI_SERVER;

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

export interface GoogleUserInfo {
    id: string,
    email: string,
    verified_email: boolean,
    name: string,
    given_name: string,
    family_name: string,
    picture: string,
    locale: string
}

export interface GTokenInfo extends GoogleTokenInfo {
    access_token: string;
    expire_date: string;
}

export interface GUserInfo extends GoogleUserInfo {
    token_info: GTokenInfo;
}

export interface DriveUploadParams {
    filename: string;
    content: Uint8Array;
}

export interface DriveMedia {
    mimeType: string;
    body: any;
}

export interface QueryFile {
    id: string;
    thumbnailLink: string;
    name: string;
}

export interface QueryFiles {
    nextPageToken: string;
    files: QueryFile[];
}

const $store = useStorageStore();

export const useGoogleStore = defineStore('google', () => {

    let parent = {};

    const user_info = $store.get_watch(GOOGLE_USER_INFO_KEY);
    const access_token = computed(() =>
        !isEmpty(toValue(user_info))
            ? toValue(user_info).token_info?.access_token
            : ''
    );
    const is_signed_in = computed(() => !isEmpty(toValue(access_token)));

    async function get_drive_direct_link(file_id: string) {
        const url = `${CGI_SERVER}/l?id=${file_id}`;
        const response = await axios.get(url);

        return get(response, 'data');
    }

    async function download_drive_file(file_id: string) {
        const { location } = await get_drive_direct_link(file_id);
        const download_url = location;

        const response = await axios.get(download_url, {
            responseType: 'arraybuffer'
        });

        return { data: get(response, 'data'), download_url };
    }

    async function get_parent_folder() {
        parent = isEmpty(parent)
            ? await get_drive_folder_id()
            : parent;

        return parent;
    }

    async function get_drive_folder_id() {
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
                ...get_authorization(<string>access_token.value),
            }
        });
        return get(response, 'data.files.0');
    }

    async function get_files(nextPageToken = ''): Promise<QueryFiles> {
        const parent = await get_parent_folder();
        const fileMetadata = {
            q: `mimeType='image/png' and '${parent?.id}' in parents and trashed=false`,
            orderBy: 'modifiedTime desc',
            pageSize: 25,
            pageToken: nextPageToken,
            spaces: ['drive']
        };
        const response = await axios.get(META_ENDPOINT, {
            params: {
                ...fileMetadata,
                fields: 'nextPageToken, files(id, thumbnailLink, name)',
            },
            headers: {
                ...get_authorization(<string>access_token.value),
            }
        });
        return get(response, 'data');
    }

    async function create_drive_folder() {
        const fileMetadata = {
            name: SECRET_FOLDER,
            mimeType: 'application/vnd.google-apps.folder',
        };

        const response = await axios.post(META_ENDPOINT, {
            ...fileMetadata,
            fields: 'id' // for response
        }, {
            headers: {
                ...get_authorization(<string>access_token.value),
            }
        });

        return get(response, 'data');
    }

    async function delete_file(file_id: string) {
        const endpoint = `https://www.googleapis.com/drive/v2/files/${file_id}`
        await axios.delete(endpoint, {
            headers: {
                ...get_authorization(<string>access_token.value),
            }
        });
    }

    async function drive_upload_png_file({ filename, content }: DriveUploadParams) {
        const { id } = (await get_drive_folder_id()) ?? await create_drive_folder();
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
                    ...get_authorization(<string>access_token.value),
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
                    ...get_authorization(access_token.value),
                    'Content-Type': 'application/json',
                }
            }
        );

        return response;
    }

    async function google_user_info(access_token: string) {
        const endpoint = 'https://www.googleapis.com/oauth2/v1/userinfo';
        const response = await axios.get(endpoint, {
            headers: {
                ...get_authorization(access_token)
            }
        });
        return get(response, 'data');
    }

    async function google_token_info(token?: string): Promise<GoogleTokenInfo | null> {
        if (isEmpty(token)) {
            return null;
        }

        const google_token = isEmpty(token)
            ? toValue(access_token)
            : token;

        const endpoint = 'https://www.googleapis.com/oauth2/v1/tokeninfo';
        const response = await axios.get(endpoint, {
            params: { access_token: google_token }
        });
        return get(response, 'data');
    }

    async function set_access_token(access_token: string) {
        const [
            gtoken_info,
            guser_info
        ] = await Promise.all([
            google_token_info(access_token),
            google_user_info(access_token)
        ]);
        if (isEmpty(gtoken_info)) {
            return;
        }

        const token_info = merge(gtoken_info, {
            access_token,
            expire_date: (new Date(Date.now() + ((gtoken_info?.expires_in ?? 0) * 1000))).toString()
        });
        const user_info = merge(guser_info, { token_info })

        $store.set(GOOGLE_USER_INFO_KEY, user_info);
    }

    async function update_token_info() {
        if (isEmpty(access_token)) {
            return;
        }

        const gtoken_info = await google_token_info(access_token?.value);
        if (!gtoken_info?.expires_in) {
            $store.remove(GOOGLE_USER_INFO_KEY);
            return;
        }

        user_info.value.token_info = merge(
            gtoken_info,
            { access_token: access_token.value }
        );
        $store.set(GOOGLE_USER_INFO_KEY, user_info.value);
    }

    return {
        is_signed_in,
        access_token,
        user_info,
        set_access_token,
        get_files,
        delete_file,
        download_drive_file,
        drive_upload_png_file,
        google_user_info,
        google_token_info,
        update_token_info
    }
});

function get_authorization(bearer: string) {
    return { 'Authorization': `Bearer ${bearer}` };
}
