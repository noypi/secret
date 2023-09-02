import { Ref, ref, toValue, watchEffect } from "vue";
import { isEmpty, merge, pick } from 'lodash';
import { Metadata } from "trystero";
import { nanoid } from 'nanoid';

import { ChatBasics, RoomItem } from "src/stores/chat";
import { ChatFile, ChatMessage } from "src/models/chat";


export interface SharedFile {
    file: ChatFile;
    msg_id: string,
}

export interface SharedFiles {
    [file_id: string]: SharedFile
}

export interface UseFileSharingResult {
    send_msg_file: (msg_id: string, file: ChatFile) => void;
}


export function useFileSharing(room_item: RoomItem, chat_basics: ChatBasics): UseFileSharingResult {

    const {
        peer_handlers,
    } = room_item;

    watchEffect(async () => {
        const room = toValue(room_item.room);
        if (isEmpty(room)) {
            return;
        }

        const [send_file, on_file, on_progress] =
            peer_handlers.add_sender_and_getter('file');

        on_file((data, peer_id, metadata: any) => {

            //console.log('on_file', { data, metadata });

            const blob = new Blob([data as Buffer]);
            chat_basics.update_message_file(
                metadata.msg_id,
                metadata.id,
                {
                    id: metadata.id,
                    ...pick(metadata, ['name', 'size', 'type', 'url']),
                    progress: 100,
                    blob,
                    url: URL.createObjectURL(blob)
                }

            )
        });

        on_progress(async (percent: number, peer_id: string, metadata?: any) => {

            //console.log('on_progress', { percent, metadata });
            const progress = Math.floor(percent * 100);
            if ((progress % 10) !== 0) {
                return;
            }

            await new Promise((resolve) => {
                chat_basics.update_message_file(
                    metadata.msg_id,
                    metadata.id,
                    {
                        id: metadata.id,
                        ...pick(metadata, ['name', 'size', 'type', 'url']),
                        progress,
                    }
                )
                resolve(0);
            });

        })

    });

    function send_msg_file(msg_id: string, file: ChatFile) {
        //console.log('send_msg_file', { msg_id, file });
        const [send, on_file, on_progress] = peer_handlers.get_sender_and_getter('file');
        const file_id = nanoid();
        send(file.blob, null, {
            msg_id,
            id: file_id,
            ...pick(file, ['name', 'size', 'type', 'url'])
        });
    }


    return {
        send_msg_file,
    };
}
