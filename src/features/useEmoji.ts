import { toValue, watchEffect } from "vue";
import { nanoid } from 'nanoid';
import { ChatBasics, RoomItem } from "src/stores/chat";
import { isEmpty, merge, includes } from 'lodash';
import { ChatMessage, ChatReaction, ChatReactionMsg } from "src/models/chat";

export interface UseEmojiResult {
    send_emoji: (data: ChatReactionMsg) => void;
}

export function useEmoji(room_item: RoomItem, chat_basics: ChatBasics) {
    const {
        peer_handlers,
    } = room_item;

    watchEffect(() => {
        const room = toValue(room_item.room);
        if (isEmpty(room)) {
            return;
        }

        const [send_emoji, on_emoji] = peer_handlers.add_sender_and_getter('emoji');
        on_emoji((data: ChatReactionMsg, peer_id, metadata: any) => {
            append_emoji_to_message(data);
        })
    });

    function send_emoji(data: ChatReactionMsg) {
        const msg = chat_basics.get_message(data.msg_id);
        if (includes(msg.reactions[data.unicode], data.user_id)) {
            return;
        }
        const [send, get] = peer_handlers.get_sender_and_getter('emoji');
        send(data);

        append_emoji_to_message(data);
    }

    function append_emoji_to_message({ msg_id, user_id, unicode }: ChatReactionMsg) {
        const msg = chat_basics.get_message(msg_id);
        if (!msg) {
            return;
        }
        msg.reactions[unicode] = [...(msg.reactions[unicode] ?? []), user_id];
        // assigning new object to reactions would trigger a re-render
        chat_basics.touch_messages();
    }

    return {
        send_emoji
    }
}
