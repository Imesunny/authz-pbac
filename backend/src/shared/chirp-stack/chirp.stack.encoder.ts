/**
 * Dosing Downlink Command Encoder (TypeScript)
 * Uses Command Pattern + Factory Pattern
 */

// ------------------- Helper Interfaces -------------------
interface Command {
  encode(params: Record<string, any>): string;
}

interface CommandFactory {
  createCommand(type: string): Command;
}

// ------------------- Base Command -------------------
abstract class BaseCommand implements Command {
  protected abstract commandType: string;
  protected abstract commandId: number;
  protected abstract payloadStructure: string[];

  protected validate(params: Record<string, any>): void {
    if (!params.epochTime) {
      params.epochTime = Math.floor(Date.now() / 1000);
    }
  }

  protected convertToHex(
    value: number | string,
    byteLength: number,
    type?: string,
  ): string {
    if (type === 'float') {
      // Convert float to hex
      const buffer = Buffer.alloc(4);
      buffer.writeFloatBE(value as number, 0);
      return buffer.toString('hex');
    }
    if (typeof value === 'string') {
      // Convert each character in the string to its hexadecimal representation
      let hexString = '';
      for (let i = 0; i < value.length; i++) {
        const charCode = value.charCodeAt(i);
        if (charCode !== 0) {
          const hexChar = charCode.toString(16).padStart(2, '0');
          hexString += hexChar;
        }
      }

      // Calculate how many null bytes are needed
      const totalBytes = byteLength;
      const actualBytes = hexString.length / 2;
      const nullBytesNeeded = totalBytes - actualBytes;

      // Add null bytes (`00`) at the END
      const paddedHexString = hexString + '00'.repeat(nullBytesNeeded);

      return paddedHexString;
    } else {
      // If value is a number, convert it to hex
      const hexString = value.toString(16).padStart(byteLength * 2, '0');

      return hexString;
    }
  }

  public encode(params: Record<string, any>): string {
    // this.validate(params);

    let firstByte: string;
    let secondByte: string;

    if (params.downlinkId) {
      const firstPart = parseInt(params.downlinkId.substring(0, 2), 10);
      const secondPart = parseInt(params.downlinkId.substring(2, 4), 10);

      firstByte = this.convertToHex(firstPart, 1);
      secondByte = this.convertToHex(secondPart, 1);
    } else {
      firstByte = this.convertToHex(Math.floor(Math.random() * 256), 1);
      secondByte = this.convertToHex(Math.floor(Math.random() * 256), 1);
    }

    const parts: string[] = [
      '01', // SET_CMD (Cmd_Type)
      firstByte,
      secondByte,
      // this.convertToHex(Math.floor(Math.random() * 256), 1),
      // this.convertToHex(Math.floor(Math.random() * 256), 1),
      this.convertToHex(this.commandId, 1),
    ];

    this.payloadStructure.forEach((field) => {
      if (field === 'epochTime') {
        parts.push(this.convertToHex(Math.floor(Date.now() / 1000), 4));
        return;
      }
      const value = params[field];
      if (value || value === 0) {
        parts.push(
          this.convertToHex(
            value,
            this.getByteLength(field),
            this.getType(field),
          ),
        );
      }
    });

    // parts.push(this.convertToHex(params.epochTime, 4));

    const hexString = parts.join('');
    const buffer = Buffer.from(hexString, 'hex');
    const base64 = buffer.toString('base64');

    return base64;
  }

  private getByteLength(field: string): number {
    const typeMap: Record<string, number> = {
      doseTime: 2,
      doseInterval: 2,
      setPoint: 4,
      time: 2,
      startTime: 4,
      endTime: 4,
      label: 5,
      maxValue: 4,
      minValue: 4,
      maxCount: 2,
      channelName: 5,
      currentTime: 4,
      calibrationValue: 4,
      pin: 6,
      oldPin: 6,
    };
    return typeMap[field] || 1;
  }

  private getType(field: string): string {
    const typeMap: Record<string, string> = {
      setPoint: 'float',
      maxValue: 'float',
      minValue: 'float',
      // epochTime: 'float',
    };
    return typeMap[field] || 'number';
  }
}

// ------------------- Concrete Commands -------------------
class ManualSwitchCommand extends BaseCommand {
  protected commandType = 'manualSwitch';
  protected commandId = 0x07;
  protected payloadStructure = ['switchAddress', 'switchValue'];
}

class ChannelDoseSetting extends BaseCommand {
  protected commandType = 'channelDoseSetting';
  protected commandId = 0x01;
  protected payloadStructure = [
    'channel',
    'doseTime',
    'doseInterval',
    'epochTime',
  ];
}

class SetPoints extends BaseCommand {
  protected commandType = 'setPoints';
  protected commandId = 0x01;
  protected payloadStructure = ['subCommandId', 'setPoint', 'epochTime'];
}

class AlarmSettings extends BaseCommand {
  protected commandType = 'alarmSettings';
  protected commandId = 0x05;
  protected payloadStructure = [
    'alarmType',
    'status',
    'minValue',
    'maxValue',
    'epochTime',
  ];
}

class AlarmHoldTime extends BaseCommand {
  protected commandType = 'alarmHoldTime';
  protected commandId = 0x05;
  protected payloadStructure = ['alarmType', 'time', 'epochTime'];
}

class DoseCountAlarm extends BaseCommand {
  protected commandType = 'doseCountAlarm';
  protected commandId = 0x05;
  protected payloadStructure = ['alarmType', 'status', 'maxCount', 'epochTime'];
}
class ChannelConfig extends BaseCommand {
  protected commandType = 'channelConfig';
  protected commandId = 0x08;
  protected payloadStructure = [
    'channel',
    'nutrientType',
    'label',
    'enable',
    'epochTime',
  ];
}

class GPIOConfig extends BaseCommand {
  protected commandType = 'gpioConfig';
  protected commandId = 0x08;
  protected payloadStructure = [
    'gpio',
    'component',
    'label',
    'enable',
    'setTimeHour',
    'setTimeMin',
    'setTimeSec',
    'resetTimeHour',
    'resetTimeMin',
    'resetTimeSec',
    'epochTime',
  ];
}

class Preferences extends BaseCommand {
  protected commandType = 'preferences';
  protected commandId = 0x08;
  protected payloadStructure = ['subCommandId', 'value', 'epochTime'];
}

class SetRTCDose extends BaseCommand {
  protected commandType = 'setRTCDose';
  protected commandId = 0x06;
  protected payloadStructure = ['currentTime'];
}
class SetRTCNode extends BaseCommand {
  protected commandType = 'setRTCNode';
  protected commandId = 0x01;
  protected payloadStructure = ['currentTime'];
}
class TimeRelatedPrferences extends BaseCommand {
  protected commandType = 'timeRelatedPrferences';
  protected commandId = 0x08;
  protected payloadStructure = ['subCommandId', 'time', 'epochTime'];
}

class ECDayNightTimeConfig extends BaseCommand {
  protected commandType = 'ecDayNightTimeConfig';
  protected commandId = 0x08;
  protected payloadStructure = [
    'subCommandId',
    'dayStartHour',
    'dayStartMin',
    'dayStartSec',
    'nightStartHour',
    'nightStartMin',
    'nightStartSec',
    'epochTime',
  ];
}

class Callibration extends BaseCommand {
  protected commandType = 'callibration';
  protected commandId = 0x08;
  protected payloadStructure = [
    'subCommandId',
    'calibrationValue',
    'epochTime',
  ];
}

class AddNewPin extends BaseCommand {
  protected commandType = 'addNewPin';
  protected commandId = 0x09;
  protected payloadStructure = ['subCommandId', 'pin', 'epochTime'];
}

class UpdatePin extends BaseCommand {
  protected commandType = 'updatePin';
  protected commandId = 0x09;
  protected payloadStructure = ['subCommandId', 'oldPin', 'pin', 'epochTime'];
}

class ScreenLock extends BaseCommand {
  protected commandType = 'screenLock';
  protected commandId = 0x0a;
  protected payloadStructure = ['subCommandId', 'screenLock', 'epochTime'];
}
// ------------------- Command Factory -------------------
export class DosingCommandFactory implements CommandFactory {
  private commandMap: Record<string, new () => BaseCommand> = {
    manualSwitch: ManualSwitchCommand,
    channelDoseSetting: ChannelDoseSetting,
    setPoints: SetPoints,
    alarmSettings: AlarmSettings,
    alarmHoldTime: AlarmHoldTime,
    doseCountAlarm: DoseCountAlarm,
    channelConfig: ChannelConfig,
    gpioConfig: GPIOConfig,
    preferences: Preferences,
    timeRelatedPrferences: TimeRelatedPrferences,
    setRTCNode: SetRTCNode,
    setRTCDose: SetRTCDose,
    eCDayNightTimeConfig: ECDayNightTimeConfig,
    callibration: Callibration,
    addNewPin: AddNewPin,
    updatePin: UpdatePin,
    screenLock: ScreenLock,
  };

  public createCommand(type: string): Command {
    const CommandClass = this.commandMap[type];
    if (!CommandClass) throw new Error(`Invalid command type: ${type}`);
    return new CommandClass();
  }
}
