const testCases = [
  // 1. Boot Payload (0x21)
  {
    name: 'Boot Payload',
    input: [
      0x21, 0x3f, 0x80, 0x00, 0x00, 0x40, 0xa0, 0x00, 0x00, 0x41, 0xf0, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x01, 0x67, 0x5f, 0x1a, 0x49,
    ],
    expected: {
      Type: 'Boot',
      EC: 1.0,
      pH: 5.0,
      Temperature: 30.0,
      GPIO: 1,
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 2. Heartbeat Payload (0x22)
  {
    name: 'Heartbeat Payload',
    input: [
      0x22, 0x40, 0x49, 0x0f, 0xdb, 0x40, 0x8c, 0xcc, 0xcd, 0x42, 0x48, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x0a, 0x67, 0x5f, 0x1a, 0x49,
    ],
    expected: {
      Type: 'Heartbeat',
      EC: 3.14159,
      pH: 4.4,
      Temperature: 50.0,
      GPIO: 10,
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 3. Alarm Payloads (0x23)
  {
    name: 'EC Minimum Alarm',
    input: [0x23, 0x71, 0x00, 0x3f, 0x00, 0x00, 0x00, 0x67, 0x5f, 0x1a, 0x49],
    expected: {
      Type: 'Alarm',
      AlarmType: 'EC',
      SubType: 'Min',
      Value: 0.5,
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },
  {
    name: 'pH Maximum Alarm',
    input: [0x23, 0x72, 0xff, 0x40, 0x80, 0x00, 0x00, 0x67, 0x5f, 0x1a, 0x49],
    expected: {
      Type: 'Alarm',
      AlarmType: 'pH',
      SubType: 'Max',
      Value: 4.0,
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 4. Dosing Settings (0x24 0x01)
  {
    name: 'EC Dose Channel 1',
    input: [0x24, 0x01, 0x01, 0x00, 0x2e, 0x00, 0x63, 0x67, 0x5f, 0x1a, 0x49],
    expected: {
      Type: 'Settings',
      Menu: 'Dosing',
      SubMenu: 'EC1',
      DoseTime: 46,
      Interval: 99,
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },
  {
    name: 'pH Set Point',
    input: [0x24, 0x01, 0x0b, 0x40, 0x53, 0x33, 0x33, 0x67, 0x5f, 0x1a, 0x49],
    expected: {
      Type: 'Settings',
      Menu: 'Dosing',
      SubMenu: 'pHSet',
      SetPoint: 3.3,
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 5. Calibration Settings (0x24 0x02)
  {
    name: 'EC Calibration',
    input: [0x24, 0x02, 0x01, 0x3f, 0x80, 0x00, 0x00, 0x67, 0x5f, 0x1a, 0x49],
    expected: {
      Type: 'Settings',
      Menu: 'Calibration',
      SubMenu: 'EC',
      CalibrationValue: 1.0,
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 6. Overrides (0x24 0x03)
  {
    name: 'GPIO Override',
    input: [0x24, 0x03, 0x02, 0x01, 0x67, 0x5f, 0x1a, 0x49],
    expected: {
      Type: 'Settings',
      Menu: 'Overrides',
      SubMenu: 'GPIO',
      State: 'ON',
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 7. Irrigation (0x24 0x04)
  {
    name: 'Irrigation Schedule',
    input: [
      0x24, 0x04, 0x01, 0x67, 0x5f, 0x1a, 0x49, 0x00, 0x1e, 0x67, 0x5f, 0x1a,
      0x49,
    ],
    expected: {
      Type: 'Settings',
      Menu: 'Irrigation',
      SubMenu: 'Schedule',
      StartTime: '2023-10-05T12:34:56.000Z',
      Duration: 30,
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 8. Alarm Settings (0x24 0x05)
  {
    name: 'Temperature Thresholds',
    input: [
      0x24, 0x05, 0x03, 0x41, 0x28, 0x00, 0x00, 0x42, 0x20, 0x00, 0x00, 0x67,
      0x5f, 0x1a, 0x49,
    ],
    expected: {
      Type: 'Settings',
      Menu: 'Alarm',
      SubMenu: 'Temperature',
      Min: 10.5,
      Max: 40.0,
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 9. Clock Settings (0x24 0x06)
  {
    name: 'Time Zone Configuration',
    input: [0x24, 0x06, 0x01, 0xff, 0xec, 0x67, 0x5f, 0x1a, 0x49],
    expected: {
      Type: 'Settings',
      Menu: 'Clock',
      SubMenu: 'TimeZone',
      UTCOffset: '-5 hours',
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 10. Manual SW (0x24 0x07)
  {
    name: 'GPIO 10 Control',
    input: [0x24, 0x07, 0x0a, 0x01, 0x67, 0x5f, 0x1a, 0x49],
    expected: {
      Type: 'Settings',
      Menu: 'ManualSW',
      GPIO: 11,
      State: 'ON',
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 11. System Config (0x24 0x08)
  {
    name: 'Nutrient Unit Change',
    input: [0x24, 0x08, 0x02, 0x21, 0x67, 0x74, 0x85, 0x80],
    expected: {
      Type: 'Settings',
      Menu: 'System',
      SubMenu: 'NutrientUnit',
      Unit: 'TDS',
      Timestamp: '2024-05-22T08:34:24.000Z',
    },
  },
  {
    name: 'Temperature Unit Change',
    input: [0x24, 0x08, 0x03, 0x31, 0x67, 0x5f, 0x1a, 0x49],
    expected: {
      Type: 'Settings',
      Menu: 'System',
      SubMenu: 'TempUnit',
      Unit: '°C',
      Timestamp: '2023-10-05T12:34:56.000Z',
    },
  },

  // 12. Error Cases
  {
    name: 'Invalid Payload Type',
    input: [0x99],
    expected: {
      error: 'Unsupported payload type 0x99',
      raw: '99',
    },
  },
  {
    name: 'Malformed Payload',
    input: [0x24, 0x01],
    expected: {
      error: 'Invalid settings payload',
      raw: '2401',
    },
  },
];

// Test Runner
function runTests() {
  testCases.forEach(function (tc, idx) {
    try {
      const result = Decode(1, tc.input);
      const pass = JSON.stringify(result) === JSON.stringify(tc.expected);
      console.log(`Test ${idx + 1}: ${tc.name} - ${pass ? 'PASS' : 'FAIL'}`);
      if (!pass) {
        console.log('Expected:', tc.expected);
        console.log('Received:', result);
      }
    } catch (e) {
      console.log(`Test ${idx + 1}: ${tc.name} - ERROR`);
      console.log(e);
    }
  });
}

runTests();
