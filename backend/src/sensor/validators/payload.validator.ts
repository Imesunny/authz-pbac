export class PhSetting {
  up: number;
  down: number;
}

export class PhValue {
  value: number;
  setting: PhSetting;
}

// export class PhRead {
//   value: PhValue;
// }
export class EcSeting {
  desired: number;
}

export class EcValue {
  value: number;
  setting: EcSeting;
}

// export class EcRead {
//   value: EcValue;
// }

export function validatePhValue(input: any): input is PhValue {
  return (
    typeof input === 'object' &&
    input !== null &&
    'value' in input &&
    'setting' in input &&
    validatePhSetting(input.setting)
  );
}

function validatePhSetting(input: any): input is PhSetting {
  return (
    typeof input === 'object' &&
    input !== null &&
    'up' in input &&
    typeof input.up === 'number' &&
    'down' in input &&
    typeof input.down === 'number'
  );
}

export function validateEcValue(input: any): input is EcValue {
  return (
    typeof input === 'object' &&
    input !== null &&
    'value' in input &&
    'setting' in input &&
    validateEcSetting(input.setting)
  );
}

function validateEcSetting(input: any): input is EcSeting {
  return (
    typeof input === 'object' &&
    input !== null &&
    'desired' in input &&
    typeof input.desired === 'number'
  );
}
