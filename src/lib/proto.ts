// import {
//     ReadableStream,
//     WritableStream
// } from 'node:stream/web';
import { isString, merge } from 'lodash';

const BITS_COUNT = 8;
const MARK_START = 'saif';
const MARK_END_BYTE = 0;

const readbit = (b: number) => (b & 0x01) ^ 0x01; // xor reverse 1 to 0, etc..
const writebit = (b: number, bit: number) => {
    // set rightmost bit of b
    return {
        0: (b & 0xfe),
        1: (b | 0x01)
    }[bit];
};

interface ProtoOpts {
    mark_start?: string;
}

export function get_proto(buffer: Buffer | Uint8ClampedArray, opts: ProtoOpts = {}) {
    const {
        mark_start = MARK_START
    } = opts;

    //const reader =

    return {
        get_stream_reader: () => get_proto_reader(buffer, { mark_start }),
        get_stream_writer: () => get_proto_writer(buffer, { mark_start })
    }
}


export function get_proto_reader(buffer: Buffer | Uint8ClampedArray, opts: ProtoOpts) {
    //console.debug('get_proto_reader', { buffer });

    const {
        mark_start = MARK_START
    } = opts;

    const gen_byte = get_byte_generator(buffer);
    const mark_arr = Array.from({
        length: mark_start.length
    },
        () => gen_byte.next().value
    );

    const mark = mark_arr.join('');
    //console.debug({ mark, mark_arr, mark_start });
    if (mark !== mark_start) {
        return null;
    }

    return get_reader(gen_byte);
}

function get_reader(gen_byte: IterableIterator<string>) {
    const reader = new ReadableStream({
        async pull(controller) {
            const { value, done } = gen_byte.next();

            if (done) {
                controller.close();
            }
            else {
                //console.log('enqueue', { value })
                controller.enqueue(value);
            }
        },
    });

    return reader;
}

export function get_proto_writer(buff: Buffer | Uint8ClampedArray, opts: ProtoOpts) {
    const {
        mark_start = MARK_START
    } = opts;


    //console.debug('buff at beginning', { buff: Array.from({ length: mark_start.length }, (v, index) => buff[index]) })

    let offset = 0;
    let aborted = false;
    let closed = false;
    const max_length = Math.floor(buff.byteLength / 4);

    function write_data(chunk: string) {
        //console.debug('chunk type', typeof chunk, { chunk })
        if (!isString(chunk)) {
            throw new Error('only supports string type to write for now');
        }

        return new Promise((resolve, reject) => {
            if (closed) {
                reject('is closed');
                return;
            }

            const to_write = offset == 0
                ? mark_start + chunk
                : chunk;

            for (const c of to_write) {
                const buff_offset = offset * BITS_COUNT;
                //console.debug('to write and buffoffset', { to_write, buff_offset });

                if (aborted) {
                    reject('aborted');
                    break;
                } else if ((buff_offset + BITS_COUNT) >= buff.byteLength) {
                    reject('out of bounds');
                    return;
                }

                putc(buff, buff_offset, c);
                offset++;
            }

            resolve(true);
        })
    }

    return new WritableStream({
        start(controller) {

        },

        write(chunk) {
            write_data(chunk);
        },

        close() {
            write_data(String.fromCharCode(MARK_END_BYTE));
            closed = true;
        },

        abort() {
            aborted = true;
        }
    })
}

function putc(buff: Buffer | Uint8ClampedArray, offset: number, c: string) {
    const cn = c.charCodeAt(0);

    for (let i = 0; i < BITS_COUNT; i++) {
        // reverse, minus 1 to make BITS_COUNT start at 7
        const buff_offset = offset + (BITS_COUNT - i - 1);
        const bit = readbit(cn >> i);
        const wbit = writebit(buff[buff_offset], bit);
        buff[buff_offset] = wbit;
    }
}

function readc(buff: Buffer | Uint8ClampedArray, offset: number) {
    const cbuff = new Uint8Array(BITS_COUNT);
    for (let i = 0; i < BITS_COUNT; i++) {
        const rbit = readbit(buff[offset + i]) << (BITS_COUNT - i - 1);
        cbuff[i] = rbit;
        //console.debug({ rbit, rbin: rbit.toString(16) });
    }

    //console.debug('readc ', { cbuff, c_code: String.fromCharCode(...cbuff) })
    return cbuff.reduce((acc, curr) => acc | curr, 0);
}

function* get_byte_generator(buff: Buffer | Uint8ClampedArray): IterableIterator<string> {
    const max_length = Math.floor(buff.byteLength / BITS_COUNT);

    for (let offset = 0; offset < max_length; offset++) {
        if (offset >= max_length) {
            break;
        }

        const buff_offset = offset * BITS_COUNT;
        const byte = readc(buff, buff_offset);
        //console.debug({ byte, b: byte.toString(2).padStart(8, '0'), buff_offset, c_code: String.fromCharCode(byte) })

        if (byte === MARK_END_BYTE) {
            break;
        }

        yield (String.fromCharCode(byte));

    }
}

export async function* get_reader_iterator(stream: ReadableStream): AsyncIterable<string> {
    const reader = stream.getReader();
    for (let { value, done } = await reader.read();
        !done;
        { value, done } = await reader.read()) {
        yield (value);
    }

}
