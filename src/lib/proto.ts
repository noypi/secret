import { isString } from 'lodash';

const BITS_COUNT = 8;
const OFFSET_START = 20;
const mark_start = 'saif';
const mark_end = '\n';

const readbit = (b) => (b & 0x01) ^ 0x01; // xor reverse 1 to 0, etc..
const writebit = (b, bit) => (b & (bit ^ 0xff)); // set rightmost bit of b

export function get_proto_reader(buffer: ArrayBuffer) {
    const gen_byte = get_byte_generator(buffer);
    const mark_arr = Array.from({
        length: mark_start.length * 8
    },
        () => gen_byte.next().value
    );

    console.log('mark_arr', { mark_arr, code: String.fromCharCode(... (new Uint8Array(mark_arr))) })

    if (String.fromCharCode(...(new Uint8Array(mark_arr))) !== mark_start) {
        return null;
    }

    return get_reader(gen_byte);
}

function get_reader(gen_byte) {
    return new ReadableStream({
        async pull(controller) {
            const { value, done } = gen_byte.next();

            if (done) {
                controller.close();
            }
            else {
                controller.enqueue(value);
            }
        },
    });
}

export function get_proto_writer(buffer: ArrayBuffer) {

    const buff = Buffer.from(buffer);

    console.log('buff at beginning', { buff: Array.from({ length: mark_start.length }, (v, index) => buff[index]) })

    let offset = 0;
    let aborted = false;
    let closed = false;
    const max_length = Math.floor(buff.byteLength / 4);

    function write_data(chunk) {
        console.log('chunk type', typeof chunk, { chunk })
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
                console.log('to write and buffoffset', { to_write, buff_offset });

                if (aborted) {
                    reject('aborted');
                    break;
                } else if ((offset + BITS_COUNT) >= max_length) {
                    reject('out of bounds');
                    return;
                }

                putc(buff, buff_offset, c);

                console.log({ offset })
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
            write_data('\n');
            closed = true;

            console.log('buff at close()', { buff })
            console.log('buff at beginning', { buff: Array.from({ length: mark_start.length * BITS_COUNT }, (v, index) => buff[index]) })
        },

        abort() {
            aborted = true;
        }
    })
}

function putc(buff: Buffer, offset, c) {
    c = c.charCodeAt(0);
    console.log('putc', c);

    const cbuff = new Uint8Array(BITS_COUNT);
    for (let i = 0; i < BITS_COUNT; i++) {
        console.log('c >> i :', c >> i, { c, b: c.toString(2) })
        cbuff[i] = readbit(c >> i);
    }
    cbuff.reverse();
    for (let i = 0; i < BITS_COUNT; i++) {
        buff[offset + i] = writebit(buff[offset + i], cbuff[i]);
    }

    console.log('after', { cbuff })
}

function readc(buff: Buffer, offset) {
    const cbuff = new Uint8Array(BITS_COUNT);
    for (let i = 0; i < BITS_COUNT; i++) {
        cbuff[i] = readbit(buff[offset + i]) << (BITS_COUNT - i);
    }

    return cbuff.reduce((acc, curr) => acc | curr, 0);
}

function* get_byte_generator(buffer: ArrayBuffer) {
    const buff = Buffer.from(buffer)
    const max_length = Math.floor(buff.byteLength / 4);

    for (let offset = 0; offset < max_length; offset++) {

        console.log('get_byte_generator', { offset, max_length });

        const buff_offset = offset * 4;
        if ((buff_offset + 4) >= buffer.byteLength) {
            break;
        }

        const byte = (readbit(buff[buff_offset]) << 3)
            | (readbit(buff[buff_offset + 1]) << 2)
            | (readbit(buff[buff_offset + 2]) << 1)
            | readbit(buff[buff_offset + 3]);

        console.log({ byte, b: byte.toString(2) })
        yield (byte);
        offset++;
    }
}

