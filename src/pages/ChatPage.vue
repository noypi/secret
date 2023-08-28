<template>
    <div>
        <vue-advanced-chat height="calc(100vh - 30px)"
                           :current-user-id="my_id"
                           :rooms="JSON.stringify(rooms)"
                           :rooms-loaded="true"
                           :messages="messages"
                           :messages-loaded="messages_loaded"
                           @send-message="send_message($event.detail[0])"
                           @fetch-messages="fetch_message($event.detail[0])" />
    </div>
</template>

<script setup lang="ts">
import { computed, ref, toValue } from 'vue';
import { register } from 'vue-advanced-chat';
import { nanoid } from 'nanoid';
import { flatten } from 'lodash';

import { useChatStore } from 'src/stores/chat';
import { ChatMessage, SendMessageParam } from 'src/models/chat';
register();

const $chat = useChatStore();

const my_id = ref('1234');
const rooms = computed(() => (
    Object.keys(toValue($chat.rooms))
        .map(room_id => ({
            roomId: room_id,
            ...(toValue($chat.rooms)[room_id]?.detail ?? {}),
            users: Object.values(toValue($chat.get_room_item(room_id).peers))
        }))
))


const messages = computed(() => (
    flatten(
        Object.values(toValue($chat.messages))
            .map(msgs_ref => toValue(msgs_ref))
    )
));
const messages_loaded = ref(false);

function send_message(params: SendMessageParam) {
    const {
        content,
        roomId
    } = params;
    console.log('send', params);

    const room_item = $chat.get_room_item(roomId);

    const data = {
        _id: nanoid(),
        senderId: my_id.value,
        timestamp: (new Date()).toString(),
        seen: true,
        content
    };
    room_item.handlers.send_message(data);

    messages.value = [...messages.value, data];
}

function fetch_message({ room, options }) {
    messages.value = [];
    messages_loaded.value = true;
}
</script>
