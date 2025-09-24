export interface WhatsappMessages {
    messages: Messages;
}

export interface Messages {
    total:       number;
    pages:       number;
    currentPage: number;
    records:     Record[];
}

export interface Record {
    id:               string;
    key:              Key;
    pushName:         string;
    messageType:      MessageType;
    message:          Message;
    messageTimestamp: number;
    instanceId:       string;
    source:           Source;
    MessageUpdate:    any[];
}

export interface Key {
    id:        string;
    fromMe:    boolean;
    remoteJid: RemoteJid;
}

export enum RemoteJid {
    StatusBroadcast = "status@broadcast",
    The0SWhatsappNet = "0@s.whatsapp.net",
    The593958821139SWhatsappNet = "593958821139@s.whatsapp.net",
    The593963115066SWhatsappNet = "593963115066@s.whatsapp.net",
    The593998315812SWhatsappNet = "593998315812@s.whatsapp.net",
    The593999299444SWhatsappNet = "593999299444@s.whatsapp.net",
}

export interface Message {
    conversation?:       string;
    messageContextInfo?: MessageContextInfo;
    videoMessage?:       MessageVideoMessage;
    templateMessage?:    TemplateMessage;
    documentMessage?:    DocumentMessage;
    audioMessage?:       AudioMessage;
    imageMessage?:       ImageMessage;
    stickerMessage?:     StickerMessage;
}

export interface AudioMessage {
    ptt:               boolean;
    url:               string;
    seconds:           number;
    mediaKey:          string;
    mimetype:          string;
    directPath:        string;
    fileLength:        string;
    fileSha256:        string;
    contextInfo:       ContextInfoClass;
    fileEncSha256:     string;
    mediaKeyTimestamp: string;
}

export interface ContextInfoClass {
    expiration:       number;
    isForwarded?:     boolean;
    forwardingScore?: number;
    disappearingMode: DisappearingMode;
}

export interface DisappearingMode {
    trigger:        Trigger;
    initiator:      Initiator;
    initiatedByMe?: boolean;
}

export enum Initiator {
    ChangedInChat = "CHANGED_IN_CHAT",
}

export enum Trigger {
    AccountSetting = "ACCOUNT_SETTING",
    Unknown = "UNKNOWN",
}

export interface DocumentMessage {
    url:                 string;
    fileName:            string;
    mediaKey:            string;
    mimetype:            string;
    pageCount:           number;
    directPath:          string;
    fileLength:          string;
    fileSha256:          string;
    contextInfo:         ContextInfoClass;
    fileEncSha256:       string;
    thumbnailWidth:      number;
    thumbnailHeight:     number;
    thumbnailSha256:     string;
    mediaKeyTimestamp:   string;
    thumbnailEncSha256:  string;
    thumbnailDirectPath: string;
}

export interface ImageMessage {
    url:                  string;
    width:                number;
    height:               number;
    caption?:             string;
    mediaKey:             string;
    mimetype:             string;
    directPath:           string;
    fileLength:           string;
    fileSha256:           string;
    contextInfo:          any[];
    scanLengths:          number[];
    scansSidecar:         string;
    fileEncSha256:        string;
    mediaKeyTimestamp:    string;
    midQualityFileSha256: string;
}

export interface MessageContextInfo {
    messageSecret: string;
}

export interface StickerMessage {
    url:                string;
    width:              number;
    height:             number;
    isAvatar:           boolean;
    isLottie:           boolean;
    mediaKey:           string;
    mimetype:           string;
    directPath:         string;
    fileLength:         string;
    fileSha256:         string;
    isAnimated:         boolean;
    contextInfo:        ContextInfoClass;
    isAiSticker:        boolean;
    fileEncSha256:      string;
    stickerSentTs:      string;
    firstFrameLength?:  number;
    firstFrameSidecar?: string;
    mediaKeyTimestamp:  string;
}

export interface TemplateMessage {
    hydratedTemplate:        HydratedTemplate;
    hydratedFourRowTemplate: HydratedTemplate;
}

export interface HydratedTemplate {
    videoMessage:        HydratedFourRowTemplateVideoMessage;
    hydratedButtons:     HydratedButton[];
    hydratedContentText: string;
}

export interface HydratedButton {
    index:     number;
    urlButton: URLButton;
}

export interface URLButton {
    url:         string;
    displayText: string;
}

export interface HydratedFourRowTemplateVideoMessage {
    width:         number;
    height:        number;
    caption:       string;
    seconds:       number;
    mediaKey:      string;
    mimetype:      Mimetype;
    staticUrl:     string;
    fileLength:    string;
    fileSha256:    string;
    contextInfo:   any[];
    fileEncSha256: string;
}

export enum Mimetype {
    VideoMp4 = "video/mp4",
}

export interface MessageVideoMessage {
    url:                  string;
    width:                number;
    height:               number;
    seconds:              number;
    mediaKey:             string;
    mimetype:             Mimetype;
    directPath:           string;
    fileLength:           string;
    fileSha256:           string;
    contextInfo:          any[] | ContextInfoClass;
    fileEncSha256:        string;
    thumbnailSha256?:     string;
    streamingSidecar:     string;
    mediaKeyTimestamp:    string;
    thumbnailEncSha256?:  string;
    thumbnailDirectPath?: string;
    caption?:             string;
}

export enum MessageType {
    AudioMessage = "audioMessage",
    Conversation = "conversation",
    DocumentMessage = "documentMessage",
    ImageMessage = "imageMessage",
    StickerMessage = "stickerMessage",
    TemplateMessage = "templateMessage",
    VideoMessage = "videoMessage",
}

export enum Source {
    Android = "android",
    Desktop = "desktop",
    Unknown = "unknown",
}
