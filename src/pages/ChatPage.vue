<template>
    <div class="full-width"
         style="min-height: inherit;">
        <div v-if="show_chat_user_form"
             class="flex row full-width justify-center items-center">
            <q-card class="q-mt-lg q-px-sm">
                <q-card-section>
                    <span class="text-h6 text-grey">Enter your chat identity</span>
                </q-card-section>
                <q-card-section>
                    <img ref="img_avatar_preview"
                         width="250">
                    <q-input v-model="my_user_name"
                             label="User name">
                    </q-input>
                    <q-file v-model="my_avatar_file"
                            label="Browse avatar image"
                            @update:model-value="on_avatar_file" />
                </q-card-section>
                <q-card-actions align="right">
                    <q-btn flat
                           label="Update"
                           :disable="isEmpty(my_user_name) || isEmpty(my_avatar_data_url)"
                           @click="on_my_detail" />
                </q-card-actions>
            </q-card>
        </div>

        <vue-advanced-chat v-else
                           ref="adv_chat"
                           :height="$q.platform.is.mobile ? 'calc(100vh - 60px)' : $user.show_header ? 'calc(100vh - 55px)' : 'calc(100vh - 10px)'"
                           :current-user-id="my_user_id"
                           :rooms="JSON.stringify(rooms)"
                           :rooms-loaded="true"
                           :messages="messages"
                           :messages-loaded="true"
                           :loading-rooms="false"
                           :load-first-room="false"
                           :show-add-room="false"
                           @delete-message="on_delete_message"
                           @send-message-reaction="on_send_message_reaction"
                           @toggle-rooms-list="on_toggle_rooms_list"
                           @send-message="send_message($event.detail[0])"
                           @fetch-messages="fetch_message($event.detail[0])">
            <template v-slot:room-header="">
                <div class="text-h2">
                    welcome
                </div>>
            </template>
            <template v-slot:messages-empty="">
                affdfaf
            </template>
        </vue-advanced-chat>
    </div>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar';
import { ComputedRef, Ref, computed, onMounted, ref, toValue, watch } from 'vue';
import { nanoid } from 'nanoid';
import { get, merge, isEmpty } from 'lodash';
import moment from 'moment';

import { useChatStore } from 'src/stores/chat';
import { ChatMessage, ChatRoom, SendMessageParam, ChatReactionEmitsData, ChatDeleteMessageEmitsData } from 'src/models/chat';
import { useUserStore } from 'src/stores/user';

const $user = useUserStore();
const $chat = useChatStore();
const $q = useQuasar();

const adv_chat = ref();
const my_user_id = ref(nanoid());
const my_user_name = ref('');
const my_avatar_data_url = ref('');
const my_avatar_file = ref(null);
const img_avatar_preview = ref(null);

const show_chat_user_form = computed(() => isEmpty(toValue($chat.my_detail)));

const rooms = computed(() => (
    Object.keys(toValue($chat.rooms))
        .map(room_id => ({
            roomId: room_id,
            ...(toValue($chat.rooms)[room_id]?.detail ?? {}),
            users: Object.values(toValue($chat.get_room_item(room_id).peers))
        }))
))

const current_room = ref() as Ref<ChatRoom>;

const messages: ComputedRef<ChatMessage[]> = computed(() => {
    console.log('message computing')
    const room_id = toValue(current_room)?.roomId;
    const room_messages = $chat.get_room_messages(room_id);
    const res = (
        //toValue(toValue($chat.messages)[toValue(current_room)?.roomId]?.messages) ?? []
        toValue(room_messages?.messages ?? [])
            .map((msg: ChatMessage) => format_msg({ ...msg }))

    )
    console.log({ res })
    return res;
});

function format_msg(msg: ChatMessage) {
    const room = toValue(current_room);

    msg.timestamp = moment.duration(Date.now() - msg.timestamp_raw).humanize();
    console.log('foramtted msg', msg)

    return msg;
}

function on_avatar_file(file: File) {
    my_avatar_data_url.value = '';
    const reader = new FileReader();

    reader.readAsDataURL(file);
    reader.onload = (e) => {
        my_avatar_data_url.value = 'data:image/png;base64' + <string>reader.result;
        img_avatar_preview.value.src = my_avatar_data_url.value;
    }
}

function on_my_detail() {
    $chat.set_my_detail({
        _id: my_user_id.value,
        username: my_user_name.value,
        avatar: my_avatar_data_url.value
    })

}

function send_message(params: SendMessageParam) {
    const {
        content,
        roomId
    } = params;

    console.log('send_mssage', { content, roomId })

    const data = {
        _id: nanoid(),
        senderId: my_user_id.value,
        timestamp: '',
        timestamp_raw: Date.now(),
        //seen: true,
        content,
    } as ChatMessage;

    console.log('chat page sending', { ...data });
    $chat.send_message(roomId, { ...data });

    for (const file of params.files ?? []) {
        const meta = {
            id: nanoid(),
            type: file.type,
            name: file.name,
            size: file.size,
            url: '',
        };

        $chat.send_file(roomId, data._id, {
            ...meta,
            blob: <Blob>file.blob
        });
    }

    console.log('chat page after sending', data);
}

function on_delete_message(evt) {
    const { roomId, message } = <ChatDeleteMessageEmitsData>get(evt, 'detail.0');
    console.log(evt, { roomId, message });
}

function on_send_message_reaction(evt) {
    const { roomId, messageId, reaction, remove } = <ChatReactionEmitsData>get(evt, 'detail.0');
    console.log(evt, { roomId, messageId, reaction, remove });
    $chat.send_emoji(
        roomId,
        {
            msg_id: messageId,
            user_id: my_user_id.value,
            ...reaction
        }
    );
}

function fetch_message({ room, options }) {
    current_room.value = room;

    // room is being opened
    $user.set_show_header(false);
    console.log('<warn>fetching messages...', { room });

    console.log({ av: adv_chat.value })
    adv_chat.value.messagesLoaded = true;
    adv_chat.value.showLoader = false;
    adv_chat.value.loadingMoreMessages = false;
    adv_chat.value.loadingMessages = true;
}

function on_toggle_rooms_list(evt) {
    const is_open = get(evt, 'detail.0.opened');
    $user.set_show_header(is_open);
}

watch(
    rooms,
    val => {
        const rs = toValue(rooms)
        console.log('on rooms', rs, { users: toValue(rs?.at(0)?.users) });
    }
)

onMounted(() => {
    if (isEmpty($chat.my_detail.value)) {
        show_chat_user_form.value = true;
    }

    const id = 'test room';
    $chat.add_room({ id: id, password: 'nopass' });
    $chat.set_room_detail(id, {
        roomId: id,
        roomName: 'my room',
        avatar: 'https://cdn.quasar.dev/img/parallax2.jpg',
        users: []
    });
});
</script>
