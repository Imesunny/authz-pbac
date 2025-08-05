import { ParameterDataType } from '@sensor/dto/parameter.dto';
import { PH_PARAMETERID, EC_PARAMETERID } from '@shared/utils/constants';

export enum PhCycle {
  UP = 'up',
  DOWN = 'down',
}

export class Phseting {
  up: number;
  down: number;
  current: PhCycle;
}

export class PhValue {
  value: number;
  setting: Phseting;
}

export class PhRead {
  value: PhValue;
}

export class EcSeting {
  desired: number;
}

export class EcRead {
  value: {
    value: number;
    setting: EcSeting;
  };
}

export class Children {
  key: string;
  dataType: string;
  label: string;
}

export class ReadObject {
  key: string;
  datatype: string;
  children: Children[];
}

export abstract class ParameterByIdProvider {
  public static parameterById = new Map<
    string,
    {
      readObject: any;
      writeObject: any;
      readData: any;
      dataType: ParameterDataType;
    }
  >([
    [
      PH_PARAMETERID,
      {
        readObject: {
          key: 'setting',
          dataType: 'object',
          children: [
            {
              key: 'up',
              dataType: 'integer',
              label: 'Up cycle desired',
            },
            {
              key: 'upDb',
              dataType: 'float',
              label: 'Up db',
            },
            {
              key: 'down',
              dataType: 'integer',
              label: 'Down cycle desired',
            },
            {
              key: 'downDb',
              dataType: 'float',
              label: 'Down db',
            },
            {
              key: 'current',
              dataType: 'string',
              label: 'Current cycle',
            },
          ],
        },
        writeObject: [
          {
            label: 'Set PH Cycle',
            inputType: 'radio',
            key: 'cycle',
            required: 'true',
            dataType: 'string',
            options: [
              {
                label: 'Up',
                value: 'up',
              },
              {
                label: 'Down',
                value: 'down',
              },
            ],
          },
          {
            label: 'Set desired value',
            key: 'desired',
            required: 'true',
            inputType: 'number',
            dataType: 'integer',
          },
        ],
        readData: new PhRead(),
        dataType: ParameterDataType.Object,
      },
    ],
    [
      EC_PARAMETERID,
      {
        readObject: {
          key: 'setting',
          dataType: 'object',
          children: [
            {
              key: 'desired',
              dataType: 'integer',
              label: 'EC desired',
            },
            {
              key: 'db',
              dataType: 'integer',
              label: 'Db',
            },
          ],
        },
        writeObject: [
          {
            key: 'value',
            dataType: 'integer',
          },
          {
            key: 'setting',
            dataType: 'object',
            children: [
              {
                key: 'desired',
                dataType: 'integer',
              },
              {
                key: 'db',
                dataType: 'integer',
              },
            ],
          },
        ],
        readData: new EcRead(),
        dataType: ParameterDataType.Float,
      },
    ],
  ]);
  // private parameterMap = new Map<
  //   string,
  //   {
  //     readObject: any;
  //     writeObject: any;
  //     readData: any;
  //     dataType: ParameterDataType;
  //   }
  // >();

  // constructor() {
  //   this.parameterMap.set('PMPH1A2B3C1', {
  //     readObject: {
  //       key: 'setting',
  //       dataType: 'object',
  //       children: [
  //         {
  //           key: 'up',
  //           dataType: 'integer',
  //           label: 'Up cycle desired',
  //         },
  //         {
  //           key: 'down',
  //           dataType: 'integer',
  //           label: 'Down cycle desired',
  //         },
  //         {
  //           key: 'current',
  //           dataType: 'string',
  //           label: 'Current cycle',
  //         },
  //       ],
  //     },
  //     writeObject: [
  //       {
  //         label: 'Set desired value',
  //         key: 'desired',
  //         required: 'true',
  //         inputType: 'number',
  //         dataType: 'integer',
  //       },
  //       {
  //         label: 'Set PH Cycle',
  //         inputType: 'radio',
  //         key: 'cycle',
  //         required: 'true',
  //         dataType: 'string',
  //         options: [
  //           {
  //             label: 'Up',
  //             value: 'UP',
  //           },
  //           {
  //             label: 'Down',
  //             value: 'DOWN',
  //           },
  //         ],
  //       },
  //     ],
  //     readData: new PhRead(),
  //     dataType: ParameterDataType.Object,
  //   });

  //   this.parameterMap.set('PMELE1A2B3A', {
  //     readObject: {
  //       key: 'setting',
  //       dataType: 'object',
  //       children: [
  //         {
  //           key: 'desired',
  //           dataType: 'integer',
  //           label: 'EC desired',
  //         },
  //       ],
  //     },
  //     writeObject: [
  //       {
  //         key: 'value',
  //         dataType: 'integer',
  //       },
  //       {
  //         key: 'setting',
  //         dataType: 'object',
  //         children: [
  //           {
  //             key: 'desired',
  //             dataType: 'integer',
  //           },
  //         ],
  //       },
  //     ],
  //     readData: new EcRead(),
  //     dataType: ParameterDataType.Float,
  //   });
  // }

  static getEntry(parameterId: string) {
    return this.parameterById.get(parameterId);
  }
}
