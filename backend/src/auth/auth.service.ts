import { Injectable } from '@nestjs/common';
import { CognitoService } from '@shared/aws/cognito.service';
import { UserEntity } from '@user/entity/user.entity';
import { UserService } from '@user/user.service';
import { RegisterEntity } from '@auth/entity/auth.register.entity';
import { CognitoEntity } from '@shared/aws/cognito.service';
import { CognitoMapper } from '@shared/aws/cognito.service';
import { ISignUpResult } from 'amazon-cognito-identity-js';
import { UserMapper } from '@user/mapper/user.mapper';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { SesClient } from '@external/ses/ses.client';
import { AuthMapper } from '@auth/mapper/auth.mapper';
import { WorkflowService } from '@workflow/workflow.service';
import { WORKFLOW_TEMPLATES } from '@workflow/constants/workflow-templates';
import { WorkflowMapper } from '@workflow/mapper/workflow.mapper';
import {
  CreateWorkflowEntity,
  WorkflowEntity,
} from '@workflow/entity/workflow.entity';
import { action } from 'aws-sdk/clients/sns';
import { SnsClient } from '@external/sns/sns.client';
import { AdminGetUserResponse } from 'aws-sdk/clients/cognitoidentityserviceprovider';
import { WhatsAppService } from '@channel/whatsapp/whats-app.service';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class AuthService {
  private readonly logger = new LoggerService(AuthService.name);
  constructor(
    private readonly cognitoService: CognitoService,
    private readonly userService: UserService,
    private readonly configService: ConfigurationService,
    private readonly sesClient: SesClient,
    private readonly workflowService: WorkflowService,
    private snsClient: SnsClient,
    private watiService: WhatsAppService,
  ) {}

  async registerUser(registerEntity: RegisterEntity): Promise<UserEntity> {
    const cognitoEntity: CognitoEntity =
      CognitoMapper.toCognitoEntity(registerEntity);

    const signUpResult: ISignUpResult =
      await this.cognitoService.registerUserToPool(cognitoEntity);

    // const userEntityObject = {
    //   userId: signUpResult.user.getUsername(),
    //   role: UserRole.OWNER,
    // };

    await this.userService.createOrganisation(
      UserMapper.toCreateOrganisationEntity(
        registerEntity,
        // signUpResult.user.getUsername(),
        signUpResult.userSub,
      ),
    );

    const workflowTemplateList: CreateWorkflowEntity[] = WORKFLOW_TEMPLATES.map(
      (workflow: WorkflowEntity) =>
        WorkflowMapper.toCreateWorkflow(workflow, {
          idUser: signUpResult.userSub,
          isVerifiedByAdmin: false,
          ...registerEntity,
        }),
    );

    await this.workflowService.addWorkflowList(workflowTemplateList);

    const userEntity: UserEntity = await this.userService.create(
      UserMapper.toCreateUserEntity(
        registerEntity,
        //signUpResult.user.getUsername(),
        signUpResult.userSub,
      ),
    );

    await this.NotifyChannel(registerEntity, signUpResult.userSub);

    return userEntity;
  }

  async NotifyChannel(userData: RegisterEntity, userId: string): Promise<void> {
    const url = this.configService.server().url;
    const approveLink = `${url}/auth/admin/approve?userId=${userId}&action=approve`;
    const rejectLink = `${url}/auth/admin/approve?userId=${userId}&action=reject`;
    const templateData = AuthMapper.toSignupTemplateData(
      userData,
      approveLink,
      rejectLink,
    );

    await this.sesClient.sendTemplateEmail(
      this.configService.ses().email.dlEmail,
      'UserSignupTemplate',
      templateData,
    );
  }

  async setUserApprovalStatus(sub: string, action: string): Promise<string> {
    const isVerified = action === 'approve' ? '0' : '2';
    await this.cognitoService.setVerifiedByAdmin(sub, isVerified);
    await this.notifyAccountVerificationStatus(sub, action);

    return 'OK';
  }

  async notifyAccountVerificationStatus(
    sub: string,
    verificationStatus: action,
  ) {
    const cognitoUser: AdminGetUserResponse | undefined =
      await this.cognitoService.getUserFromPool(sub);

    if (!cognitoUser) {
      this.logger.Error('user attribute not found for verification: ', sub);

      return;
    }

    const user = cognitoUser.UserAttributes?.reduce((map, attribute) => {
      map.set(attribute.Name, attribute.Value);
      return map;
    }, new Map());

    if (!user) {
      this.logger.Error('user attributes not found: ', sub);

      return;
    }

    const accountStatus =
      verificationStatus == 'approve' ? 'approved' : 'rejected';
    const userName = user.get('given_name');
    const phoneNumber = user.get('phone_number');

    const userTextNotification = `Hi, ${userName}\nYour account has been ${accountStatus} by the Growloc.`;

    const watiSignUpNotificationTemplate = {
      template_name:
        this.configService.whatsApp().templates.userAccountStatusInformed,
      broadcast_name:
        this.configService.whatsApp().templates.userAccountStatusInformed,
      parameters: [
        {
          name: 'user_name',
          value: userName,
        },
        {
          name: 'account_status',
          value: accountStatus,
        },
      ],
    };

    try {
      await this.watiService.sendMessageToNumber(
        phoneNumber.split('+')[1],
        watiSignUpNotificationTemplate,
      );

      await this.snsClient.sendSMS(phoneNumber, userTextNotification);
    } catch (error) {
      this.logger.Error('error occurred during notifying user: ', error);
    }
  }
}
