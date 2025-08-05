function decodeUplink(input) {
  // Polyfill for String.prototype.padStart (if not available in ES5)
  function padStart(str, targetLength, padString) {
    padString = padString || ' ';
    str = String(str);
    if (str.length >= targetLength) {
      return str;
    }
    var pad = '';
    for (var i = 0; i < targetLength - str.length; i++) {
      pad += padString;
    }
    return pad + str;
  }

  // Utility Functions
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

  function bytesToInt16(bytes) {
    if (bytes.length < 2) return 0;
    var value = (bytes[0] << 8) | bytes[1];
    return value >= 0x8000 ? value - 0x10000 : value;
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
    var res =
      exponent === 0xff
        ? NaN
        : sign * (1 + mantissa / 0x800000) * Math.pow(2, exponent - 127);
    return res;
  }

  function epochToDate(epoch) {
    return new Date(epoch * 1000).toISOString();
  }

  // Assuming an ascii converter is available as bytesToAscii.
  // If not, you may implement it similarly:
  function bytesToAscii(bytes) {
    var ascii = '';
    for (var i = 0; i < bytes.length; i++) {
      ascii += String.fromCharCode(bytes[i]);
    }
    return ascii;
  }

  // Payload Decoders
  function decodePinSettings(buffer) {
    var result = {
      type: 'PIN_SETTINGS',
      deviceType: 'CONTROLLER_DOSING_UNIT',
      menu: 'PIN_SETTINGS',
    };

    // Determine submenu type (Add New Pin or Update Pin)
    if (buffer[2] === 0x01) {
      result.subMenu = 'ADD_NEW_PIN';
      // Extract PIN value (6 digits) from bytes
      var pinBytes = buffer.slice(3, 9);
      result.pinValue = bytesToAscii(pinBytes);
      // Extract timestamp
      result.timestamp = epochToDate(bytesToUint32(buffer.slice(9, 13)));
    } else if (buffer[2] === 0x02) {
      result.subMenu = 'UPDATE_PIN';
      // Extract old PIN value (6 digits)
      var oldPinBytes = buffer.slice(3, 9);
      result.oldPinValue = bytesToAscii(oldPinBytes);
      // Extract new PIN value (6 digits)
      var newPinBytes = buffer.slice(9, 15);
      result.newPinValue = bytesToAscii(newPinBytes);
      // Extract timestamp
      result.timestamp = epochToDate(bytesToUint32(buffer.slice(15, 19)));
    } else {
      result.subMenu = 'UNKNOWN';
      result.rawData = bytesToHex(buffer.slice(1));
    }
    return result;
  }

  function decodeBoot(buffer) {
    return {
      deviceType: 'CONTROLLER_DOSING_UNIT',
      type: 'BOOT',
      firmwareVersion: '1.0.0',
      hardwareVersion: '1.0.1',
      waterEC: bytesToFloat(buffer.slice(1, 5)),
      waterPH: bytesToFloat(buffer.slice(5, 9)),
      waterTemperature: bytesToFloat(buffer.slice(9, 13)),
      GPIO: bytesToUint32(buffer.slice(13, 17)),
      timestamp: bytesToUint32(buffer.slice(17, 21)),
    };
  }

  function parseBinaryStatus(value, length) {
    // Convert to binary and pad with zeros
    var binaryStr = padStart(value.toString(2), length, '0')
      .split('')
      .reverse(); // Reverse to read from right to left

    var activeBits = [];
    for (var i = 0; i < Math.min(binaryStr.length, 24); i++) {
      // Only check first 24 bits
      if (binaryStr[i] === '1') {
        activeBits.push(i + 1); // Position starts from 1
      }
    }
    return activeBits;
  }

  function decodeHeartbeat(buffer) {
    // var gpioStatus = bytesToUint32(buffer.slice(13, 17));
    // var errorStatus = bytesToUint16(buffer.slice(17, 19));
    // var timestamp = bytesToUint32(buffer.slice(19, 23));

    var gpioStatus = bytesToUint32(buffer.slice(25, 29));
    var errorStatus = bytesToUint16(buffer.slice(29, 31));
    var timestamp = bytesToUint32(buffer.slice(31, 35));

    var errorMap = {
      0: 'HW_SYSTEM_INIT_ERROR',
      1: 'HW_PMIC_ERROR',
      2: 'HW_QSPI_ERROR',
      3: 'HW_LORA_ERROR',
      4: 'HW_LCD_ERROR',
      5: 'HW_EC_SENSOR_ERROR',
      6: 'HW_PH_SENSOR_ERROR',
      7: 'HW_TEMP_SENSOR_ERROR',
      8: 'HW_VOLTAGE_ERROR',
    };

    // return {
    //   deviceType: 'CONTROLLER_DOSING_UNIT',
    //   type: 'HEARTBEAT',
    //   waterEC: bytesToFloat(buffer.slice(1, 5)),
    //   waterPH: bytesToFloat(buffer.slice(5, 9)),
    //   waterTemperature: bytesToFloat(buffer.slice(9, 13)),
    //   gpioStatus: parseBinaryStatus(gpioStatus, 32), // Extract active GPIO pins
    //   errorStatus: parseBinaryStatus(errorStatus, 16).map(function (bit) {
    //     return errorMap[bit - 1] || 'UNKNOWN_ERROR';
    //   }), // Extract active error descriptions
    //   timestamp: epochToDate(timestamp),
    // };\

    return {
      deviceType: 'CONTROLLER_DOSING_UNIT',
      type: 'HEARTBEAT',
      waterEC: bytesToFloat(buffer.slice(1, 5)),
      waterPH: bytesToFloat(buffer.slice(5, 9)),
      waterTemperature: bytesToFloat(buffer.slice(9, 13)),
      avgVoltage: bytesToFloat(buffer.slice(13, 17)),
      avgCurrent: bytesToFloat(buffer.slice(17, 21)),
      activeEnergy: bytesToFloat(buffer.slice(21, 25)),
      activeGPIOs: parseBinaryStatus(gpioStatus, 32),
      errorStatus: parseBinaryStatus(errorStatus, 16).map(function (bit) {
        return errorMap[bit - 1] || 'UNKNOWN_ERROR';
      }),
      timestamp: epochToDate(timestamp),
    };
  }

  function decodeAlarm(buffer) {
    var alarmTypes = { 0x71: 'EC', 0x72: 'pH', 0x73: 'Temperature' };
    return {
      type: 'ALARM',
      deviceType: 'CONTROLLER_DOSING_UNIT',
      alarmType: alarmTypes[buffer[1]] || 'Unknown',
      subType:
        buffer[2] === 0x00 ? 'Min' : buffer[2] === 0xff ? 'Max' : 'Unknown',
      value: bytesToFloat(buffer.slice(3, 7)),
      timestamp: epochToDate(bytesToUint32(buffer.slice(7, 11))),
    };
  }

  function decodeSettings(buffer) {
    var result = { type: 'SETTINGS' };
    var menuMap = {
      0x01: 'DOSING',
      0x02: 'CALIBRATION',
      0x03: 'OVERRIDES',
      0x04: 'IRRIGATION',
      0x05: 'ALARM',
      0x06: 'CLOCK_SETTINGS',
      0x07: 'MANUAL_SW',
      0x08: 'CONFIGURE',
      0x0a: 'SCREEN_LOCK_SETTINGS',
    };
    result.menu = menuMap[buffer[1]] || 'Unknown';
    result.deviceType = 'CONTROLLER_DOSING_UNIT';

    switch (buffer[1]) {
      case 0x01: // Dosing Menu
        result.subMenu = 'DOSE_TIME';

        var doseChannels = {
          0x01: 'dosing1',
          0x02: 'dosing2',
          0x03: 'dosing3',
          0x04: 'dosing4',
          0x05: 'dosing5',
          0x06: 'dosing6',
          0x0a: 'ALL_DOSE_CHANNELS',
        };

        var setPoints = {
          0x07: 'EC_DAY_SET_POINT',
          0x08: 'EC_NIGHT_SET_POINT',
          0x09: 'PH_SET_POINT',
        };

        if (buffer[2] in doseChannels) {
          result.doseChannel = doseChannels[buffer[2]];
          result.doseTime = bytesToUint16(buffer.slice(3, 5));
          result.doseInterval = bytesToUint16(buffer.slice(5, 7));
        } else if (buffer[2] in setPoints) {
          result.subMenu = setPoints[buffer[2]];
          result.value = bytesToFloat(buffer.slice(3, 7));
        } else {
          result.subMenu = 'Unknown';
        }
        break;

      case 0x02:
        result.subMenu = ['EC', 'PH'][buffer[2] - 1] || 'Unknown';
        result.calibrationValue = bytesToFloat(buffer.slice(3, 7));
        break;

      case 0x03:
        result.subMenu = ['Dosing', 'GPIO'][buffer[2] - 1] || 'Unknown';
        result.State = buffer[3] === 0x01 ? 'ON' : 'OFF';
        break;

      case 0x04:
        result.subMenu = ['Schedule', 'Interval'][buffer[2] - 1] || 'Unknown';
        if (buffer[2] === 0x01) {
          result.StartTime = epochToDate(bytesToUint32(buffer.slice(3, 7)));
          result.Duration = bytesToUint16(buffer.slice(7, 9));
        } else {
          result.Interval = bytesToUint16(buffer.slice(3, 5));
        }
        break;

      case 0x05: // Alarm Menu
        var alarmTypes = {
          0x01: 'EC_ALARM',
          0x02: 'PH_ALARM',
          0x03: 'TEMPERATURE_ALARM',
          0x04: 'DOSE_COUNT_ALARM',
          0x05: 'ALARM_HOLD_TIME',
        };

        result.subMenu = alarmTypes[buffer[2]] || 'UNKNOWN_ALARM';

        if (buffer[2] <= 0x03) {
          // EC, pH, and Temperature Alarms
          result.minValue = bytesToFloat(buffer.slice(4, 8));
          result.maxValue = bytesToFloat(buffer.slice(8, 12));
          // Extract Alarm Status (Enabled/Disabled)
          result.alarmStatus = buffer[3] === 0x01 ? 'ENABLED' : 'DISABLED';
        } else if (buffer[2] === 0x04) {
          // Dose Count Alarm
          result.doseCountMaxValue = bytesToUint16(buffer.slice(4, 6));
          // Extract Alarm Status (Enabled/Disabled)
          result.alarmStatus = buffer[3] === 0x01 ? 'ENABLED' : 'DISABLED';
        } else if (buffer[2] === 0x05) {
          // Alarm Hold Time
          result.alarmHoldTime = bytesToUint16(buffer.slice(3, 5)) + ' minutes';
        }
        break;

      case 0x06:
        result.subMenu = ['TimeZone', 'NTPSync'][buffer[2] - 1] || 'Unknown';
        if (buffer[2] === 0x01) {
          result.UTCOffset = bytesToInt16(buffer.slice(3, 5)) / 4 + ' hours';
        } else {
          result.Enabled = buffer[3] === 0x01;
        }
        break;

      case 0x07:
        result.GPIO = buffer[2] + 1;
        result.State = buffer[3] === 0x01 ? 'ON' : 'OFF';
        break;

      case 0x0a:
        var screenLockTypes = {
          0x01: 'LOCK_SCREEN',
          0x02: 'UNLOCK_SCREEN',
        };

        result.value = screenLockTypes[buffer[2]] || 'UNKNOWN_SCREEN_LOCK';
        break;

      case 0x08:
        if (buffer[2] >= 0x0e && buffer[2] <= 0x13) {
          switch (buffer[2]) {
            case 0x0e:
              result.subMenu = 'dosing1';
              break;
            case 0x0f:
              result.subMenu = 'dosing2';
              break;
            case 0x10:
              result.subMenu = 'dosing3';
              break;
            case 0x11:
              result.subMenu = 'dosing4';
              break;
            case 0x12:
              result.subMenu = 'dosing5';
              break;
            case 0x13:
              result.subMenu = 'dosing6';
              break;
          }
          var configure = {
            0x00: 'EC',
            0x01: 'PH_UP',
            0x02: 'PH_LOW',
          };
          result.nutrientType = configure[buffer[3]] || 'UNKNOWN_CONFIG';
          result.channelName = bytesToAscii(buffer.slice(4, 9));
          result.channelStatus = buffer[9] === 0x01 ? 'ENABLED' : 'DISABLED';
          result.timestamp = epochToDate(bytesToUint32(buffer.slice(-4)));
          result.menu = 'DOSING_MENU';
          return result;
        }
        var configTypes = {
          0x01: 'OFFLINE_LOG_TIME',
          0x02: 'NUTRIENT_UNIT',
          0x03: 'TEMPERATURE_UNIT',
          0x04: 'BUZZER_SETTINGS',
          0x05: 'DOSING_TYPE',
          0x06: 'DOSING_MODE',
          0x07: 'EC_LOCKOUT',
          0x08: 'PH_LOCKOUT',
          0x09: 'IRRIGATION_STATUS',
          0x0a: 'STATION_MODE',
          0x0b: 'SAMPLING_INTERVAL',
          0x0c: 'UPLINK_INTERVAL',
          0x0d: 'EXTERNAL_ALARM',
          0x2d: 'RELAY_LOGIC',
          0x2c: 'EC_DAY_NIGHT_TIME',
          0x14: 'GPIO_SETTINGS',
        };
        result.subMenu = configTypes[buffer[2]] || 'UNKNOWN_CONFIG';
        switch (buffer[2]) {
          case 0x01:
            result.offlineLogTime =
              bytesToUint16(buffer.slice(3, 5)) + ' minutes';
            break;
          case 0x02:
            result.nutrientUnit = buffer[3] === 0x00 ? 'EC' : 'TDS';
            break;
          case 0x03:
            result.temperatureUnit =
              buffer[3] === 0x00 ? 'CELSIUS' : 'FAHRENHEIT';
            break;
          case 0x04:
            result.buzzerStatus = buffer[3] === 0x01 ? 'ENABLED' : 'DISABLED';
            break;
          case 0x05:
            result.dosingType = buffer[3] === 0x00 ? 'SIMPLE' : 'PROPORTIONAL';
            break;
          case 0x06:
            result.dosingMode =
              buffer[3] === 0x00 ? 'SEQUENCE' : 'SIMULTANEOUS';
            break;
          case 0x07:
            result.ecLockout = buffer[3] === 0x01 ? true : false;
            break;
          case 0x08:
            result.phLockout = buffer[3] === 0x01 ? true : false;
            break;
          case 0x09:
            result.irrigationStatus = buffer[3] === 0x01 ? true : false;
            break;
          case 0x0a:
            result.stationMode =
              buffer[3] === 0x00 ? 'SEQUENTIAL' : 'INDEPENDENT';
            break;
          case 0x0b:
            result.samplingInterval =
              bytesToUint16(buffer.slice(3, 5)) + ' minutes';
            break;
          case 0x0c:
            result.uplinkInterval =
              bytesToUint16(buffer.slice(3, 5)) + ' minutes';
            break;
          case 0x0d:
            result.externalAlarm = buffer[3] === 0x01 ? true : false;
            break;
          case 0x2d:
            result.relayLogic = buffer[3] === 0x01 ? true : false;
            break;
          case 0x2c:
            result.dayStartHour = buffer[3];
            result.dayStartMinute = buffer[4];
            result.dayStartSecond = buffer[5];
            result.nightStartHour = buffer[6];
            result.nightStartMinute = buffer[7];
            result.nightStartSecond = buffer[8];
            break;
          case 0x14:
            var gpioNumber = buffer[3] - 0x13;
            result.subMenu = 'GPIO';
            result.gpio = 'gpio' + gpioNumber;
            // var iconMap = {
            //   0x00: 'Irrigation Pump',
            //   0x01: 'Irrigation Station',
            //   0x02: 'Fogging Pump',
            //   0x03: 'Air Circulation Fan',
            //   0x04: 'Exhaust Fan',
            //   0x05: 'Cooling Pad Motor',
            //   0x06: 'Shade Net Motor',
            //   0x07: 'Water Chiller',
            //   0x08: 'Energy Meter',
            //   0x09: 'Sample Pot Pump',
            //   0x0a: 'RO Pump',
            //   0x0b: 'LED Light Grow Light',
            //   0x0c: 'Air Conditioner',
            //   0x0d: 'External Alarm'
            // };
            var iconMap = {
              0x00: 0,
              0x01: 1,
              0x02: 2,
              0x03: 3,
              0x04: 4,
              0x05: 5,
              0x06: 6,
              0x07: 7,
              0x08: 8,
              0x09: 9,
              0x0a: 10,
              0x0b: 11,
              0x0c: 12,
              0x0d: 13,
            };
            result.componentId = iconMap?.[buffer[4]];
            result.channelName = bytesToAscii(buffer.slice(5, 10));
            result.gpioStatus = buffer[10] === 0x01 ? 'ENABLED' : 'DISABLED';
            result.setTimeHour = buffer[11];
            result.setTimeMinute = buffer[12];
            result.setTimeSecond = buffer[13];
            result.resetTimeHour = buffer[14];
            result.resetTimeMinute = buffer[15];
            result.resetTimeSecond = buffer[16];
            result.menu = 'GPIO';
            break;
          default:
            result.value = buffer[3] === 0x01 ? 'ENABLED' : 'DISABLED';
        }
        break;
    }
    result.timestamp = epochToDate(bytesToUint32(buffer.slice(-4)));
    return result;
  }

  function decodeTaskComplete(buffer) {
    var result = {
      type: 'SETTINGS',
      deviceType: 'CONTROLLER_DOSING_UNIT',
      menu: 'TASK',
    };

    if (buffer.length === 11 && buffer[3] === 0x01) {
      // Simple Dosing, EC Task
      result.dosingType = 'SIMPLE';
      result.dosingMode = 'SEQUENCE';
      result.taskType = 'EC';
      result.subTaskType =
        buffer[4] === 0x01
          ? 'EC_DAY'
          : buffer[4] === 0x02
          ? 'EC_NIGHT'
          : 'Unknown';
      result.maxDoseCount = bytesToUint16(buffer.slice(5, 7));
      result.timestamp = epochToDate(bytesToUint32(buffer.slice(7, 11)));
    } else if (buffer.length === 10 && buffer[3] === 0x02) {
      // Simple Dosing, PH Task
      result.dosingType = 'SIMPLE';
      result.dosingMode = 'SEQUENCE';
      result.taskType = 'PH';
      result.maxDoseCount = bytesToUint16(buffer.slice(4, 6));
      result.timestamp = epochToDate(bytesToUint32(buffer.slice(6, 10)));
    } else if (buffer.length === 13 && buffer[3] === 0x01) {
      // Proportional Dosing, EC Task
      result.dosingType = 'PROPORTIONAL';
      result.dosingMode = 'SEQUENCE';
      result.taskType = 'EC';
      result.subTaskType =
        buffer[4] === 0x01
          ? 'EC_DAY'
          : buffer[4] === 0x02
          ? 'EC_NIGHT'
          : 'Unknown';
      result.ecSetPoint = bytesToFloat(buffer.slice(5, 9));
      result.timestamp = epochToDate(bytesToUint32(buffer.slice(9, 13)));
    } else if (buffer.length === 12 && buffer[3] === 0x02) {
      // Proportional Dosing, PH Task
      result.dosingType = 'PROPORTIONAL';
      result.dosingMode = 'SEQUENCE';
      result.taskType = 'PH';
      result.phSetPoint = bytesToFloat(buffer.slice(4, 8));
      result.timestamp = epochToDate(bytesToUint32(buffer.slice(8, 12)));
    } else {
      result.error = 'Invalid Task Complete payload length';
    }
    return result;
  }

  function decodeIrrigation(buffer) {
    var result = {
      type: 'SETTINGS',
      deviceType: 'CONTROLLER_DOSING_UNIT',
      menu: 'IRRIGATION',
    };

    // Extract IS value (Irrigation Station number)
    var isValue = buffer[2];
    result.irrigationStation = 'IS_' + isValue;

    // Extract Icon type
    result.icon = 'IRRIGATION_STATION'; // 0x01 represents Irrigation Station icon

    // Extract Channel Name (5 bytes)
    result.channelName = bytesToAscii(buffer.slice(4, 9));

    // Extract Enable/Disable status
    result.status = buffer[9] === 0x01 ? 'ENABLED' : 'DISABLED';

    // Extract Set Time
    result.setTime = {
      hour: buffer[10],
      minute: buffer[11],
      second: buffer[12],
    };

    // Extract Reset Time
    result.resetTime = {
      hour: buffer[13],
      minute: buffer[14],
      second: buffer[15],
    };

    // Extract timestamp
    result.timestamp = epochToDate(bytesToUint32(buffer.slice(-4)));

    return result;
  }
  function acknowledgement(buffer) {
    var result = {
      type: 'ACKNOWLEDGEMENT',
      deviceType: 'CONTROLLER_DOSING_UNIT',
      menu: 'ACKNOWLEDGEMENT',
    };

    return result;
  }

  // Main Decoder
  try {
    var buffer = input.bytes.map(function (b) {
      return parseInt(b, 10);
    });
    let decoder;
    switch (buffer[0]) {
      case 0x21:
        decoder = decodeBoot;
        break;
      case 0x22:
        decoder = decodeHeartbeat;
        break;
      case 0x23:
        decoder = decodeAlarm;
        break;
      case 0x24:
        if (buffer[1] === 0x04) {
          decoder = decodeIrrigation;
          break;
        }
        decoder = decodeSettings;
        break;
      case 0x25:
        decoder = decodeTaskComplete;
        break;
      case 0x26:
        decoder = decodePinSettings;
        break;
      case 0x27:
        decoder = acknowledgement;
        break;
      default:
        throw new Error('Unsupported payload type 0x' + buffer[0].toString(16));
    }
    const result = decoder(buffer);
    result['deviceType'] = 'CONTROLLER_DOSING_UNIT';
    return { data: decoder(buffer) };
  } catch (e) {
    return {
      error: e.message,
      raw: bytesToHex(bytes),
    };
  }
}

// Add New PIN: "123456"
// var testPayload1 = [
//   0x26, // Payload type (Pin Settings)
//   0x09,
//   0x01, // Sub Menu Type (Add New PIN)

//   0x31,
//   0x32,
//   0x33,
//   0x34,
//   0x35,
//   0x36, // PIN value "123456" in ASCII

//   0x67,
//   0x74,
//   0x85,
//   0x80, // Epoch timestamp (1742366848)
// ];

// task complete
// var testPayload1 = [
//   0x25, 0x00, 0x00, 0x01, 0x02,

//   0x41, 0x03, 0x33, 0x33,

//   0x67, 0x74, 0x85, 0x80,
// ];

// var testPayload1 = [
//   0x25,
//   0x00,
//   0x00,

//   0x01,
//   0x01,
//   0x00,
//   0x0A,

//   0x67,
//   0x74,
//   0x85,
//   0x80,
// ];

// heart beat payload
// var testPayload1 = [
//   0x22,
//   0x41,
//   0x87,
//   0xf4,
//   0xb8, // Water EC (Float)
//   0x40,
//   0xc6,
//   0x34,
//   0xa6, // Water pH (Float)
//   0x41,
//   0xe3,
//   0x41,
//   0xcf, // Water Temperature (Float)
//   0x00,
//   0x00,
//   0x01,
//   0x05, // GPIO Status (Binary: 00000000000000000000000100000000)
//   0x01,
//   0x00, // Error Status (Binary: 0000000000000001)
//   0x67,
//   0xda,
//   0x68,
//   0x5b, // Epoch Time
// ];

// var testPayload1 = [
//   0x22, // HeartBeat (Payload Type)
//   0x41,
//   0x87,
//   0xf4,
//   0xb8, // Water EC (Float)
//   0x40,
//   0xc6,
//   0x34,
//   0xa6, // Water pH (Float)
//   0x41,
//   0xe3,
//   0x41,
//   0xcf, // Water Temperature (Float)
//   0x43,
//   0x5e,
//   0x80,
//   0x00, // Avg Voltage (Float)
//   0x3f,
//   0xba,
//   0xe1,
//   0x48, // Avg Current (Float)
//   0x3e,
//   0x4c,
//   0xcc,
//   0xcd, // Active Energy (Float)
//   0x00,
//   0x00,
//   0x01,
//   0x00, // GPIO Status (uint32_t)
//   0x01,
//   0x00, // Error Status (uint16_t)
//   0x67,
//   0xda,
//   0x68,
//   0x5b, // Epoch Time (uint32_t)
// ];

// dosing menu
// var testPayload1 = [
//   0x24, 0x01, 0x01, 0x00, 0x05, 0x00, 0x0a, 0x67, 0x74, 0x85, 0x80,
// ];

// var channel1Payload = [
//   0x24, // Settings Payload Type
//   0x01, // Dosing Menu
//   0x01, // Channel 1
//   0x00,
//   0x0f, // Dose Time (15 seconds)
//   0x00,
//   0x02, // Dose Interval (2 seconds)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// Sequential Mode - Channel 2
// var channel2Payload = [
//   0x24, // Settings Payload Type
//   0x01, // Dosing Menu
//   0x02, // Channel 2
//   0x00,
//   0x1e, // Dose Time (30 seconds)
//   0x00,
//   0x03, // Dose Interval (3 seconds)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// Sequential Mode - Channel 3
// var channel3Payload = [
//   0x24, // Settings Payload Type
//   0x01, // Dosing Menu
//   0x03, // Channel 3
//   0x00,
//   0x2d, // Dose Time (45 seconds)
//   0x00,
//   0x04, // Dose Interval (4 seconds)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var testPayload1 = [
//   0x24, 0x01, 0x07, 0x40, 0x13, 0x33, 0x33, 0x67, 0x74, 0x85, 0x80,
// ];

// calibration menu
// var testPayload1 = [
//   0x24, 0x02, 0x02, 0x40, 0xa6, 0x66, 0x66, 0x67, 0x74, 0x85, 0x80,
// ];

// alarm menu
// var testPayload1 = [
//   0x24, // Dosing Setting Payload
//   0x05, // Alarm Menu
//   0x04, // EC Alarm // Alarm Status (Enabled)
//   0x01,
//   0x00,
//   0x07,

//   0x67,
//   0x74,
//   0x85,
//   0x80, // Epoch Time
// ];

// configure menu
// var testPayload1 = [
//   0x24,
//   0x08,
//   0x05,
//   0x00,

//   0x67,
//   0x74,
//   0x85,
//   0x80,
// ];

// configure menu
// var testPayload1 = [
//   0x24, // Dosing Setting Payload
//   0x08, // Configure Menu
//   0x02, // Nutrient Unit
//   0x01, // TDS
//   0x67, 0x74, 0x85, 0x80  // Epoch Time
// ];

// EC Day-Night Time
// var testPayload1 = [
//   0x24, // Dosing Setting Payload
//   0x08, // Configure Menu
//   0x2C, // EC Day-Night Time
//   0x06, // Day Start Hour (06)
//   0x00, // Day Start Minute (00)
//   0x00, // Day Start Second (00)
//   0x12, // Night Start Hour (18 -> Hex: 12)
//   0x00, // Night Start Minute (00)
//   0x00, // Night Start Second (00)
//   0x67, 0x74, 0x85, 0x80  // Epoch Time
// ];

// GPIO Settings
// var testPayload1 = [
//   0x24, // Dosing Setting Payload
//   0x08, // Configure Menu
//   0x14, // GPIO Settings (sub-menu id)
//   0x14, // GPIO sub-menu type: 0x14 -> GPIO1 (0x14 - 0x13 = 1)
//   0x00, // Icon value: 0x00 -> Irrigation Pump
//   0x65,
//   0x63,
//   0x63,
//   0x68,
//   0x31, // Channel Name: "ecch1" (hex for "ecch1")
//   0x01, // GPIO status: ENABLED
//   0x02, // Set Time Hour
//   0x1e, // Set Time Minute (30 in decimal)
//   0x10, // Set Time Second (16 in decimal)
//   0x03, // Reset Time Hour
//   0x2f, // Reset Time Minute (47 in decimal)
//   0x32, // Reset Time Second (50 in decimal)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Epoch Time
// ];

// dosing menu
// var testPayload1 = [
//   0x24, // Dosing Setting Payload
//   0x08, // Configure Menu
//   0x0e, // (sub-menu id)
//   0x00, // channel
//   0x65,
//   0x63,
//   0x63,
//   0x68,
//   0x31, // Channel Name: "ecch1" (hex for "ecch1")
//   0x01, // status: ENABLED
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Epoch Time
// ];

// screen lock settings
// var testPayload1 = [
//   0x24, // Dosing Setting (Payload Type)
//   0x0a, // Screen Lock Settings
//   0x02, // Lock Screen
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Epoch Time
// ];

// var simultaneousPayload = [
//   0x24, // Settings Payload Type
//   0x01, // Dosing Menu
//   0x0a, // ALL_DOSE_CHANNELS (Simultaneous Mode)
//   0x00,
//   0x0f, // Dose Time (15 seconds - 0x000F)
//   0x00,
//   0x01, // Dose Interval (1 second - 0x0001)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var ecDayPayload = [
//   0x24, // Settings Payload Type
//   0x01, // Dosing Menu
//   0x07, // EC Day Set Point
//   0x40,
//   0x20,
//   0x00,
//   0x00, // Value (2.5 EC)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// EC Night Set Point
// var ecNightPayload = [
//   0x24, // Settings Payload Type
//   0x01, // Dosing Menu
//   0x08, // EC Night Set Point
//   0x40,
//   0x00,
//   0x00,
//   0x00, // Value (2.0 EC)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// pH Set Point
// var phPayload = [
//   0x24, // Settings Payload Type
//   0x01, // Dosing Menu
//   0x09, // pH Set Point
//   0x40,
//   0x40,
//   0x00,
//   0x00, // Value (3.0 pH)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var ecCalibrationPayload = [
//   0x24, // Settings Payload Type
//   0x02, // Calibration Menu
//   0x01, // EC Calibration (Sub Menu Type)
//   0x42,
//   0x46,
//   0x24,
//   0x89, // Calibration Value (42462489 hex)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// pH Calibration
// var phCalibrationPayload = [
//   0x24, // Settings Payload Type
//   0x02, // Calibration Menu
//   0x02, // PH Calibration (Sub Menu Type)
//   0x42,
//   0x46,
//   0x24,
//   0x89, // Calibration Value (42462489 hex)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// EC Alarm
// var ecAlarmPayload = [
//   0x24, // Settings Payload Type
//   0x05, // Alarm Menu
//   0x01, // EC Alarm (Sub Menu Type)
//   0x01, // Alarm Status (Enabled)
//   0x3f,
//   0x99,
//   0x99,
//   0x9a, // Min Value (1.2 EC)
//   0x41,
//   0x03,
//   0x33,
//   0x33, // Max Value (8.2 EC)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// // pH Alarm
// var phAlarmPayload = [
//   0x24, // Settings Payload Type
//   0x05, // Alarm Menu
//   0x02, // PH Alarm (Sub Menu Type)
//   0x01, // Alarm Status (Enabled)
//   0x40,
//   0x4c,
//   0xcc,
//   0xcd, // Min Value (3.2 pH)
//   0x41,
//   0x09,
//   0x99,
//   0x9a, // Max Value (8.6 pH)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// // Temperature Alarm
// var tempAlarmPayload = [
//   0x24, // Settings Payload Type
//   0x05, // Alarm Menu
//   0x03, // Temperature Alarm (Sub Menu Type)
//   0x01, // Alarm Status (Enabled)
//   0x41,
//   0xcc,
//   0x00,
//   0x00, // Min Value (25.5°C)
//   0x42,
//   0x0e,
//   0x00,
//   0x00, // Max Value (35.5°C)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// Dose Count Alarm
// var doseCountAlarmPayload = [
//   0x24, // Settings Payload Type
//   0x05, // Alarm Menu
//   0x04, // Dose Count Alarm (Sub Menu Type)
//   0x01, // Alarm Status (Enabled)
//   0x00,
//   0x07, // Dose Count Max Value (7)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// Alarm Hold Time
// var alarmHoldTimePayload = [
//   0x24, // Settings Payload Type
//   0x05, // Alarm Menu
//   0x05, // Alarm Hold Time (Sub Menu Type)
//   0x00,
//   0x0a, // Hold Time (10 minutes)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var offlineLogPayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x01, // Offline Log Time
//   0x00,
//   0x05, // Time in Minutes (5)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var nutrientUnitPayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x02, // Nutrient Unit
//   0x01, // TDS = 0x01 (EC = 0x00)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// Temperature Unit (Fahrenheit)
// var temperatureUnitPayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x03, // Temperature Unit
//   0x01, // Fahrenheit (Celsius = 0x00)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var buzzerEnablePayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x04, // Buzzer Setting
//   0x01, // Enable = 0x01
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// // Buzzer Setting - Disable
// var buzzerDisablePayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x04, // Buzzer Setting
//   0x00, // Disable = 0x00
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var dosingTypePayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x05, // Dosing Type
//   0x01, // Proportional (Simple = 0x00)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var dosingModeSequencePayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x06, // Dosing Mode
//   0x00, // Sequence = 0x00
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// // Dosing Mode - Simultaneous
// var dosingModeSimultaneousPayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x06, // Dosing Mode
//   0x01, // Simultaneous = 0x01
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var ecLockoutEnablePayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x07, // EC Lockout
//   0x01, // Enable = 0x01
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// // pH Lockout - Enable
// var phLockoutEnablePayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x08, // pH Lockout
//   0x01, // Enable = 0x01
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var irrigationStatusEnablePayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x09, // Irrigation Status
//   0x01, // Enable = 0x01
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var stationModeSequentialPayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x0a, // Station Mode
//   0x00, // Sequential = 0x00
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var samplingIntervalPayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x0b, // Sampling Interval
//   0x00,
//   0x0a, // 10 minutes (uint16_t format)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// // Uplink Interval (3 minutes)
// var uplinkIntervalPayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x0c, // Uplink Interval
//   0x00,
//   0x03, // 3 minutes (uint16_t format)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// // External Alarm - Enable
// var externalAlarmEnablePayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x0d, // External Alarm
//   0x01, // Enable = 0x01
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// // Relay Logic - Enable
// var relayLogicEnablePayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x2d, // Relay Logic
//   0x01, // Enable = 0x01
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var ecDayNightPayload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x2c, // EC Day-Night Time
//   0x06, // Day Start Hour (6 AM)
//   0x00, // Day Start Minute
//   0x00, // Day Start Second
//   0x12, // Night Start Hour (18:00 = 0x12)
//   0x00, // Night Start Minute
//   0x00, // Night Start Second
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var gpio1Payload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x14, // GPIO Settings
//   0x14, // GPIO1 (0x14 - 0x13 = 1)
//   0x00, // Icon: Irrigation Pump (0x00)
//   0x70,
//   0x75,
//   0x6d,
//   0x70,
//   0x31, // Channel Name: "pump1"
//   0x01, // GPIO Status: ENABLED
//   0x02, // Set Time Hour (2)
//   0x1e, // Set Time Minute (30)
//   0x10, // Set Time Second (16)
//   0x03, // Reset Time Hour (3)
//   0x2f, // Reset Time Minute (47)
//   0x32, // Reset Time Second (50)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var dosingChannel1Payload = [
//   0x24, // Settings Payload Type
//   0x08, // Configure Menu
//   0x0e, // Dosing Channel 1
//   0x00, // EC type
//   0x65,
//   0x63,
//   0x63,
//   0x68,
//   0x31, // Channel Name: "ecch1"
//   0x01, // Status: ENABLED
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var screenLockPayload = [
//   0x24, // Settings Payload Type
//   0x0a, // Screen Lock Settings Menu
//   0x01, // Lock Screen
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// // Unlock Screen
// var screenUnlockPayload = [
//   0x24, // Settings Payload Type
//   0x0a, // Screen Lock Settings Menu
//   0x02, // Unlock Screen
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var addNewPinPayload = [
//   0x26, // Pin Setting (Payload Type)
//   0x09, // Pin Settings menu
//   0x01, // Add New Pin (Sub Menu Type)
//   0x31,
//   0x32,
//   0x33,
//   0x34,
//   0x35,
//   0x36, // PIN value "123456" in ASCII
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var updatePinPayload = [
//   0x26, // Pin Setting (Payload Type)
//   0x09, // Pin Settings menu
//   0x02, // Update Pin (Sub Menu Type)
//   0x31,
//   0x32,
//   0x33,
//   0x34,
//   0x35,
//   0x36, // Old PIN "123456" in ASCII
//   0x31,
//   0x31,
//   0x31,
//   0x31,
//   0x31,
//   0x31, // New PIN "111111" in ASCII
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var simpleDoseECNightPayload = [
//   0x25, // Task Complete (Payload Type)
//   0x00, // Dosing Type (Simple)
//   0x00, // Dosing Mode (Sequence)
//   0x01, // EC Task Type
//   0x02, // EC Night Task (Sub Type)
//   0x00,
//   0x0a, // Max Dose Count (10)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var simpleDosePHPayload = [
//   0x25, // Task Complete (Payload Type)
//   0x00, // Dosing Type (Simple)
//   0x00, // Dosing Mode (Sequence)
//   0x02, // PH Task Type
//   0x00,
//   0x0a, // Max Dose Count (10)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var propDoseECDayPayload = [
//   0x25, // Task Complete (Payload Type)
//   0x00, // Dosing Type (Proportional)
//   0x00, // Dosing Mode (Sequence)
//   0x01, // EC Task Type
//   0x01, // EC Day Task (Sub Type)
//   0x41,
//   0x03,
//   0x33,
//   0x33, // EC Set Point value (8.2)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

// var propDosePHPayload = [
//   0x25, // Task Complete (Payload Type)
//   0x00, // Dosing Type (Proportional)
//   0x00, // Dosing Mode (Sequence)
//   0x02, // PH Task Type
//   0x41,
//   0x03,
//   0x33,
//   0x33, // PH Set Point value (8.2)
//   0x67,
//   0x74,
//   0x85,
//   0x80, // Timestamp
// ];

const hexString =
  '223f21220a4218b6a042ed7fdd4374e978000000003f28b4390080042000c068025308';
// '22 3f21220a 4218b6a0 42ed7fdd 4374e978 00000000 3f28b4390080042000c068025308';
const bytes = [];
for (let i = 0; i < hexString.length; i += 2) {
  bytes.push(parseInt(hexString.slice(i, i + 2), 16));
}

var result1 = decodeUplink({ bytes: bytes });
console.log(JSON.stringify(result1, null, 2));
