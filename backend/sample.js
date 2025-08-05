function Decode(fPort, bytes) {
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
    return exponent === 0xff
      ? NaN
      : sign * (1 + mantissa / 0x800000) * Math.pow(2, exponent - 127);
  }

  function epochToDate(epoch) {
    return new Date(epoch * 1000).toISOString();
  }

  // Payload Decoders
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

  function decodeHeartbeat(buffer) {
    return {
      deviceType: 'CONTROLLER_DOSING_UNIT',
      type: 'HEARTBEAT',
      waterEC: bytesToFloat(buffer.slice(1, 5)),
      waterPH: bytesToFloat(buffer.slice(5, 9)),
      waterTemperature: bytesToFloat(buffer.slice(9, 13)),
      GPIO: bytesToUint32(buffer.slice(13, 17)),
      timestamp: bytesToUint32(buffer.slice(17, 21)),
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

  // export const DoseUplinkDosingSubMenu = {
  //   DOSE_TIME: 'DOSE_TIME',
  //   PH_SET_POINT: 'PH_SET_POINT',
  //   EC_SET_POINT: 'EC_SET_POINT',
  // };

  function decodeSettings(buffer) {
    var result = { Type: 'SETTINGS' };
    var menuMap = {
      0x01: 'DOSING',
      0x02: 'CALIBRATION',
      0x03: 'OVERRIDES',
      0x04: 'IRRIGATION',
      0x05: 'ALARM',
      0x06: 'CLOCK_SETTINGS',
      0x07: 'MANUAL_SW',
      0x08: 'CONFIGURE',
    };
    result.menu = menuMap[buffer[1]] || 'Unknown';

    switch (buffer[1]) {
      case 0x01:
        result.subMenu =
          ['DOSE_TIME', 'PH_SET_POINT', 'EC_SET_POINT'][buffer[2] - 1] ||
          'Unknown';

        if (buffer[2] <= 0x06 || buffer[2] === 0x09 || buffer[2] === 0x0a) {
          result.doseTime = bytesToUint16(buffer.slice(3, 5));
          result.interval = bytesToUint16(buffer.slice(5, 7));
          result.subMenu = 'DOSE_TIME';
        }

        if (buffer[2] === 0x07) {
          result.subMenu = 'EC_DAY_SET_POINT';
          result.value = bytesToFloat(buffer.slice(3, 7));
        }

        if (buffer[2] === 0x08) {
          result.subMenu = 'EC_NIGHT_SET_POINT';
          result.value = bytesToFloat(buffer.slice(3, 7));
        }

        if (buffer[2] === 0x09) {
          result.subMenu = 'PH_SET_POINT';
          result.value = bytesToFloat(buffer.slice(3, 7));
        }
        break;

      case 0x02:
        result.subMenu =
          ['EC', 'pH', 'Temperature'][buffer[2] - 1] || 'Unknown';
        result.CalibrationValue = bytesToFloat(buffer.slice(3, 7));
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

      case 0x05:
        result.subMenu =
          ['EC', 'PH', 'TEMPERATURE', 'DOSE_COUNT', 'ALARM_HOLD_TIME'][
            buffer[2] - 1
          ] || 'Unknown';

        if (buffer[2] <= 0x03) {
          result.minValue = bytesToFloat(buffer.slice(3, 7));
          result.maxValue = bytesToFloat(buffer.slice(7, 11));
        }

        if (buffer[2] === 0x04) {
          result.subMenu = 'DOSE_COUNT';
          result.value = bytesToFloat(buffer.slice(3, 7));
        }

        if (buffer[2] === 0x05) {
          result.subMenu = 'ALARM_HOLD_TIME';
          result.value = bytesToFloat(buffer.slice(3, 5));
        } else {
          result.value =
            buffer[2] === 0x04
              ? bytesToUint16(buffer.slice(3, 5))
              : bytesToUint16(buffer.slice(3, 5)) + ' minutes';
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

      case 0x08:
        if (buffer[2] >= 0x0e && buffer[2] <= 0x13) {
          switch (buffer[2]) {
            case 0x0e:
              result.dosingChannel = 'dosing1';
              break;

            case 0x0f:
              result.dosingChannel = 'dosing2';
              break;

            case 0x10:
              result.dosingChannel = 'dosing3';
              break;

            case 0x11:
              result.dosingChannel = 'dosing4';
              break;

            case 0x12:
              result.dosingChannel = 'dosing5';
              break;

            case 0x13:
              result.dosingChannel = 'dosing6';
            break;
          }

          result.channelStatus = buffer[3] === 0x01 ? 'ENABLED' : 'DISABLED';

          return result;
        }

        result.subMenu =
          [
            'OFFLINE_LOG_TIME',
            'NUTRIENT_UNIT',
            'TEMP_UNIT',
            'BUZZER_SETTINGS',
            'DOSING_TYPE',
            'DOSING_MODE',
            'EC_LOCKOUT',
            'PH_LOCKOUT',
            'IRRIGATION_STATUS',
            'STATION_MODE',
            'SAMPLING_INTERVAL',
            'UPLINK_INTERVAL',
            'EXTERNAL_ALARM',
          ][buffer[2] - 1] || 'Unknown';

        switch (buffer[2]) {
          case 0x01:
            result.offlogTime = bytesToUint16(buffer.slice(3, 5)) + ' minutes';
            break;
          case 0x02:
            result.nutrientUnit = buffer[3] === 0x21 ? 'TDS' : 'EC';
            break;

          case 0x03:
            result.temperatureUnit = buffer[3] === 0x31 ? '°C' : '°F';
            break;

          case 0x04:
            result.buzzerStatus = buffer[3] === 0x01 ? 'ENABLED' : 'DISABLED';
            break;

          case 0x05:
            result.dosingType = buffer[3] === 0x01 ? 'ENABLED' : 'DISABLED';
            break;

          case 0x06:
            result.dosingMode =
              buffer[3] === 0x01 ? 'SEQUENTIAL' : 'SIMULTANEOUS';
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
              buffer[3] === 0x01 ? 'INDEPENDENT' : 'SEQUENTIAL';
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

          default:
            result.value = buffer[3] === 0x01 ? 'ENABLED' : 'DISABLED';
        }
        break;
    }

    result.timestamp = bytesToUint32(buffer.slice(-4));
    return result;
  }

  // Main Decoder
  try {
    var buffer = bytes.map(function (b) {
      return parseInt(b, 10);
    });

    switch (buffer[0]) {
      case 0x21:
        return decodeBoot(buffer);
      case 0x22:
        return decodeHeartbeat(buffer);
      case 0x23:
        return decodeAlarm(buffer);
      case 0x24:
        return decodeSettings(buffer);
      default:
        throw new Error('Unsupported payload type 0x' + buffer[0].toString(16));
    }
  } catch (e) {
    return {
      error: e.message,
      raw: bytesToHex(bytes),
    };
  }
}
