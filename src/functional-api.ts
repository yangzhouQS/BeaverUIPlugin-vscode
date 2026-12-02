// beaver-ui 函数式 API 补全数据（BMessage / BNotification / BMessageBox）
// 数据来源：beaver-ui 源码 message/method.ts / notification/notify.ts / message-box/messageBox.ts
// 这些 API 不是 Vue 组件，无法通过标签补全覆盖，需要在 .ts / .tsx 文件中通过对象方法补全

export interface FunctionalMethod {
    /** 方法名 */
    name: string;
    /** 函数签名 */
    signature: string;
    /** 说明 */
    description: string;
    /** 返回值说明 */
    returns: string;
}

export interface FunctionalApi {
    /** 对象名（BMessage / BNotification / BMessageBox） */
    object: string;
    /** 说明 */
    description: string;
    /** 方法列表 */
    methods: FunctionalMethod[];
}

export const functionalApis: FunctionalApi[] = [
    {
        object: 'BMessage',
        description: '全局消息提示',
        methods: [
            { name: 'success', signature: '(message: string | MessageOptions) => MessageHandler', description: '显示成功消息', returns: 'MessageHandler' },
            { name: 'warning', signature: '(message: string | MessageOptions) => MessageHandler', description: '显示警告消息', returns: 'MessageHandler' },
            { name: 'info', signature: '(message: string | MessageOptions) => MessageHandler', description: '显示信息消息', returns: 'MessageHandler' },
            { name: 'error', signature: '(message: string | MessageOptions) => MessageHandler', description: '显示错误消息', returns: 'MessageHandler' },
        ],
    },
    {
        object: 'BNotification',
        description: '全局通知提醒',
        methods: [
            { name: 'success', signature: '(options: NotifyOptions) => NotificationHandle', description: '显示成功通知', returns: 'NotificationHandle' },
            { name: 'warning', signature: '(options: NotifyOptions) => NotificationHandle', description: '显示警告通知', returns: 'NotificationHandle' },
            { name: 'info', signature: '(options: NotifyOptions) => NotificationHandle', description: '显示信息通知', returns: 'NotificationHandle' },
            { name: 'error', signature: '(options: NotifyOptions) => NotificationHandle', description: '显示错误通知', returns: 'NotificationHandle' },
        ],
    },
    {
        object: 'BMessageBox',
        description: '全局消息弹窗',
        methods: [
            { name: 'alert', signature: '(message: string, options?: MessageBoxOptions) => Promise<MessageBoxData>', description: '消息弹窗（仅确定按钮）', returns: 'Promise<MessageBoxData>' },
            { name: 'confirm', signature: '(message: string, options?: MessageBoxOptions) => Promise<MessageBoxData>', description: '确认弹窗（确定 + 取消按钮）', returns: 'Promise<MessageBoxData>' },
            { name: 'prompt', signature: '(message: string, options?: MessageBoxOptions) => Promise<MessageBoxData>', description: '输入弹窗（含输入框）', returns: 'Promise<MessageBoxData>' },
            { name: 'close', signature: '() => void', description: '关闭当前弹窗', returns: 'void' },
        ],
    },
];
