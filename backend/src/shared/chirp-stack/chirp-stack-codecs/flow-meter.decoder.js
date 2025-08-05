function decodeUplink(input) {
  // Ensure input.bytes is an array of numbers (ES5-compatible)
  var bytes = Array.isArray(input.bytes)
    ? input.bytes
    : hexToBytes(input.bytes);

  // Expected length: 26 bytes (reg1442 to reg1457)
  if (bytes.length < 26) {
    throw new Error('Insufficient bytes for decoding');
  }

  // Helper functions for reading values (ES5-compatible)
  function readUInt8(buffer, offset) {
    return buffer[offset];
  }

  function readUInt16BE(buffer, offset) {
    return (buffer[offset] << 8) | buffer[offset + 1];
  }

  function readFloat(buffer, offset) {
    // Manual IEEE 754 32-bit float decoding (Big-Endian)
    var b0 = buffer[offset];
    var b1 = buffer[offset + 1];
    var b2 = buffer[offset + 2];
    var b3 = buffer[offset + 3];

    var sign = b0 & 0x80 ? -1 : 1;
    var exponent = ((b0 & 0x7f) << 1) | ((b1 & 0x80) >> 7);
    var mantissa = ((b1 & 0x7f) << 16) | (b2 << 8) | b3;

    if (exponent === 0) {
      return sign * 0;
    }
    if (exponent === 0xff) {
      return mantissa === 0 ? sign * Infinity : NaN;
    }
    return (
      sign * Math.pow(2, exponent - 127) * (1 + mantissa / Math.pow(2, 23))
    );
  }

  // Parse according to register map
  var rawData = {
    reg1442: readUInt8(bytes, 0), // Correspondence address (1 byte)
    reg1443: readUInt16BE(bytes, 1), // Net cumulative flow (2 bytes)
    reg1445: readUInt8(bytes, 3), // Decimal point position (1 byte)
    reg1446: readUInt8(bytes, 4), // Units (1 byte)
    reg1447: readFloat(bytes, 5), // Instantaneous flow (4 bytes)
    reg1449: readFloat(bytes, 9), // Flow Rate (4 bytes)
    reg1451: readFloat(bytes, 13), // User Scale Factor (4 bytes)
    reg1453: readFloat(bytes, 17), // Floating-point net accumulation (4 bytes)
    reg1455: readFloat(bytes, 21), // Battery voltage (4 bytes)
    reg1457: readUInt8(bytes, 25), // Upstream signal strength (1 byte)
  };

  // Apply the calculation for reg1443 (multiply by 10^(decimalPointPosition - 3))
  var calculatedFlow = rawData.reg1443 * Math.pow(10, rawData.reg1445 - 3);

  // Return decoded values
  const result = {
    correspondenceAddress: rawData.reg1442,
    netCumulativeFlow: calculatedFlow,
    cumulativeFlowDecimalPoint: rawData.reg1445,
    cumulativeFlowUnits: rawData.reg1446,
    instantaneousFlow: rawData.reg1447,
    flowRate: rawData.reg1449,
    userScaleFactor: rawData.reg1451,
    floatingPointNetAccumulation: rawData.reg1453,
    batteryVoltage: rawData.reg1455,
    upstreamSignalStrength: rawData.reg1457,
  };

  return {
    data: result,
  };
}

// Helper function to convert hex string to byte array (ES5-compatible)
function hexToBytes(hex) {
  if (typeof hex !== 'string') {
    throw new Error('Input must be a hex string');
  }
  var bytes = [];
  for (var i = 0; i < hex.length; i += 2) {
    bytes.push(parseInt(hex.substr(i, 2), 16));
  }
  return bytes;
}

const input = {
  bytes: '01000000020000000000009d493aa300003f808cdf4309d600406c00', // 29 bytes (extra 3 bytes)
};

const decoded = decodeUplink(input);
console.log(decoded);
