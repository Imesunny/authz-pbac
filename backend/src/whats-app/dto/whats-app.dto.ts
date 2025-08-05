export class TaskMsgDto {
  recipient: string;
  taskName: string;
  category: string;
  severity: number;
  dueDate: string;
  description: string;
  createdBy: string;
  farmName: string;
  taskArea?: string;
}

export class CreatewhatsAppMessageDto {
  phone: string;
  userId: string;
  taskId: string;
  //farmId: string;
  //zoneId?: string;
}

export class UpdatewhatsAppMessageDto {
  taskId: string;
  //farmId: string;
}

export class Message {
  context?: {
    from: string;
    id: string;
  };
  from: string;
  id: string;
  timestamp: string;
  type: string;
  text: {
    body: string;
  };
  image: {
    caption?: string;
    mime_type: string;
    sha256: string;
    id: string;
  };
  video: {
    caption?: string;
    mime_type: string;
    sha256: string;
    id: string;
  };
}

export class Contacts {
  profile: {
    name: string;
  };
  wa_id: string;
}

export class Changes {
  value: {
    messaging_product: string;
    metadata: {
      display_phone_number: string;
      phone_number_id: string;
    };
    contacts: Contacts[];
    messages: Message[];
  };
  field: string;
}

export class Entry {
  id: string;
  changes: Changes[];
}

export class WebhookReqBodyDto {
  object: string;
  entry: Entry[];
}

export class SendMessageToNumberDTO {
  template_name: string;
  broadcast_name: string;
  parameters: WhatsAppParameterDTO[];
}

export class WhatsAppParameterDTO {
  name: string;
  value: string;
}

export class SendMessageDTO {
  eventType: string;
  id: string;
  data?: string;
  whatsappMessageId: string;
  localMessageId: string;
  templateId?: string;
  templateName?: string;
  created?: string;
  conversationId?: string;
  ticketId?: string;
  text?: string;
  operatorEmail?: string;
  waId?: string;
  type?: string;
  statusString?: string;
  sourceType?: string;
  replyContextId?: string;
}
