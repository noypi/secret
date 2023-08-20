const { describe, expect, it } = require('@jest/globals');
const { randomInt } = require('crypto');
const { get_proto, get_reader_iterator } = require('./proto');

describe('write', () => {
    it('can read written data', async () => {
        const EXPECTED = 'some very long string';
        const abuffer = Array.from({ length: (EXPECTED.length + 'saif\n\n\n'.length) * 8 }, () => randomInt(0, 255));

        const buff = Buffer.from(abuffer);
        console.log('before writing', { buff });
        const proto = get_proto(buff, { mark_start: 'saif' });
        const writer = proto.get_stream_writer().getWriter();

        await writer.write(EXPECTED);
        await writer.close();

        console.log('after writing', { buff });

        const reader = proto.get_stream_reader();
        expect(reader).toBeTruthy();

        let result = '';
        const iterator = get_reader_iterator(reader);
        for await (const chunk of iterator) {
            result += chunk;
        }
        expect(result).toBe(EXPECTED);

    });


});
