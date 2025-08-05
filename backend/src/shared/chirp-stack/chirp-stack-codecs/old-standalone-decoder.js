function decodeUplink(input) {
  const bytes = input.bytes;

  function bytesToHex(bytes) {
    var hex = [];
    for (var i = 0; i < bytes.length; i++) {
      hex.push(('0' + (bytes[i] & 0xff).toString(16)).slice(-2));
    }
    return hex.join('').toUpperCase();
  }

  function bytesToUint16(bytes) {
    return bytes.length >= 2 ? (bytes[0] << 8) | bytes[1] : 0;
  }

  function bytesToUint32(bytes) {
    return bytes.length >= 4
      ? (bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]
      : 0;
  }

  function bytesToFloat(bytes) {
    var bits = bytesToUint32(bytes);
    var sign = bits >>> 31 ? -1 : 1;
    var exponent = (bits >>> 23) & 0xff;
    var mantissa = bits & 0x7fffff;
    return exponent === 0xff
      ? NaN
      : sign * (1 + mantissa / 0x800000) * Math.pow(2, exponent - 127);
  }

  function bytesToDouble(bytes) {
    if (bytes.length < 8) {
      return 0;
    }
    return readIEEE754(bytes, 0, false, 52, 8);
  }

  function readIEEE754(buffer, offset, isLE, mLen, nBytes) {
    var e, m;
    var eLen = nBytes * 8 - mLen - 1;
    var eMax = (1 << eLen) - 1;
    var eBias = eMax >> 1;
    var nBits = -7;
    var i = isLE ? nBytes - 1 : 0;
    var d = isLE ? -1 : 1;
    var s = buffer[offset + i];
    i += d;
    e = s & ((1 << -nBits) - 1);
    s >>= -nBits;
    nBits += eLen;
    while (nBits > 0) {
      e = e * 256 + buffer[offset + i];
      i += d;
      nBits -= 8;
    }
    m = e & ((1 << -nBits) - 1);
    e >>= -nBits;
    nBits += mLen;
    while (nBits > 0) {
      m = m * 256 + buffer[offset + i];
      i += d;
      nBits -= 8;
    }
    if (e === 0) {
      e = 1 - eBias;
    } else if (e === eMax) {
      return m ? NaN : (s ? -1 : 1) * Infinity;
    } else {
      m = m + Math.pow(2, mLen);
      e = e - eBias;
    }
    return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
  }

  function epochToDate(epoch) {
    return new Date(epoch * 1000).toISOString();
  }

  function decodeBootPayload(payload) {
    var buffer = [];
    for (var i = 0; i < payload.length; i += 2) {
      buffer.push(parseInt(payload.substr(i, 2), 16));
    }
    var offset = 0;
    return {
      deviceType: 'CLIMATE_SOIL_NODE',
      payloadType: '0x' + buffer[offset++].toString(16),
      firmwareVersion: [
        buffer[offset++],
        buffer[offset++],
        buffer[offset++],
      ].join('.'),
      hardwareVersion: [
        buffer[offset++],
        buffer[offset++],
        buffer[offset++],
      ].join('.'),
      soilNitrogen: bytesToUint16(buffer.slice(offset, (offset += 2))),
      soilPhosphorous: bytesToUint16(buffer.slice(offset, (offset += 2))),
      soilPotassium: bytesToUint16(buffer.slice(offset, (offset += 2))),
      soilHumidity: bytesToFloat(buffer.slice(offset, (offset += 4))),
      soilTemperature: bytesToFloat(buffer.slice(offset, (offset += 4))),
      soilPH: bytesToFloat(buffer.slice(offset, (offset += 4))),
      soilEC: bytesToUint16(buffer.slice(offset, (offset += 2))),
      weatherTemperature: bytesToFloat(buffer.slice(offset, (offset += 4))),
      weatherHumidity: bytesToFloat(buffer.slice(offset, (offset += 4))),
      co2: bytesToFloat(buffer.slice(offset, (offset += 4))),
      light: bytesToDouble(buffer.slice(offset, (offset += 8))),
      batteryVoltage: bytesToFloat(buffer.slice(offset, (offset += 4))),
      batteryCurrent: bytesToFloat(buffer.slice(offset, (offset += 4))),
      timestamp: epochToDate(
        bytesToUint16(buffer.slice(offset, (offset += 4))),
      ),
    };
  }

  function decodeHeartbeatPayload(payload) {
    var buffer = [];
    for (var i = 0; i < payload.length; i += 2) {
      buffer.push(parseInt(payload.substr(i, 2), 16));
    }
    var offset = 0;
    var result = {
      deviceType: 'CLIMATE_SOIL_NODE',
      payloadType: '0x' + buffer[offset++].toString(16),
    };
    result.soilNitrogen = bytesToUint16(buffer.slice(offset, (offset += 2)));
    result.soilPhosphorous = bytesToUint16(buffer.slice(offset, (offset += 2)));
    result.soilPotassium = bytesToUint16(buffer.slice(offset, (offset += 2)));
    result.soilHumidity = bytesToFloat(buffer.slice(offset, (offset += 4)));
    result.soilTemperature = bytesToFloat(buffer.slice(offset, (offset += 4)));
    result.soilPH = bytesToUint16(buffer.slice(offset, (offset += 4)));
    result.soilEC = bytesToUint16(buffer.slice(offset, (offset += 2)));
    result.weatherTemperature = bytesToFloat(
      buffer.slice(offset, (offset += 4)),
    );
    result.weatherHumidity = bytesToFloat(buffer.slice(offset, (offset += 4)));
    result.co2 = bytesToFloat(buffer.slice(offset, (offset += 4)));
    result.light = bytesToDouble(buffer.slice(offset, (offset += 8)));
    result.batteryVoltage = bytesToFloat(buffer.slice(offset, (offset += 4)));
    result.batteryCurrent = bytesToFloat(buffer.slice(offset, (offset += 4)));
    result.timestamp = epochToDate(
      bytesToUint16(buffer.slice(offset, (offset += 4))),
    );
    return result;
  }

  const hexString = bytesToHex(bytes);
  const payloadType = hexString.substring(0, 2);

  try {
    let decoder;
    switch (payloadType) {
      case '21':
        decoder = decodeBootPayload;
        break;
      case '22':
        decoder = decodeHeartbeatPayload;
        break;
      default:
        throw new Error('Unsupported payload type: ' + payloadType);
    }
    return { data: decoder(hexString) };
  } catch (err) {
    return {
      data: {
        deviceType: 'CLIMATE_SOIL_NODE',
        error: err.message,
      },
    };
  }
}

// Test Heartbeat Payload
var heartbeatPayload = [
  0x22, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x42, 0x10,
  0x00, 0x00, 0x40, 0xe0, 0x00, 0x00, 0x00, 0x00, 0x42, 0x09, 0x61, 0x38, 0x42,
  0x16, 0xe9, 0x58, 0x43, 0xd7, 0x80, 0x00, 0x40, 0x35, 0xd4, 0x95, 0x20, 0x00,
  0x00, 0x00, 0x40, 0x6f, 0x5c, 0x29, 0xbe, 0x15, 0x81, 0x06, 0x00, 0x00, 0x01,
  0x77, 0x07,
];

// Test the decoder
var result = decodeUplink({ bytes: heartbeatPayload });
console.log(JSON.stringify(result, null, 2));
// Test the decoder
// var result = decodeUplink({ bytes: testPayload });
// console.log(JSON.stringify(result, null, 2));

// old decoder
