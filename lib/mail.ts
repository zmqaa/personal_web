import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';

/**
 * 邮件连接配置
 */
const config = {
    host: process.env.MAIL_IMAP_HOST || 'imap.qq.com',
    port: parseInt(process.env.MAIL_IMAP_PORT || '993'),
    secure: true,
    auth: {
        user: process.env.MAIL_USER || '',
        pass: process.env.MAIL_PASS || '', // QQ邮箱授权码
    }
};

/**
 * 获取未读的账单邮件内容
 */
export async function fetchUnreadBills() {
    if (!config.auth.user || !config.auth.pass) {
        throw new Error('未配置邮件账号或授权码');
    }

    const client = new ImapFlow({
        host: config.host,
        port: config.port,
        secure: config.secure,
        auth: {
            user: config.auth.user,
            pass: config.auth.pass
        },
        logger: false
    });

    await client.connect();
    
    // 选择收件箱
    const lock = await client.getMailboxLock('INBOX');
    const bills: { subject: string, text: string, html: string, date: Date }[] = [];

    try {
        // 搜索来自特定发送者或包含关键词的邮件 (例如：账单, 消费通知, 支付)
        // 这里默认搜寻最近 1 天的未读邮件
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        for await (const message of client.list({ unseen: true, since: yesterday }, { source: true })) {
            const parsed = await simpleParser(message.source);
            
            // 可以在这里增加过滤逻辑，比如匹配发件人
            const content = {
                subject: parsed.subject || '',
                text: parsed.text || '',
                html: parsed.html || '',
                date: parsed.date || new Date()
            };

            bills.push(content);
            
            // 将邮件标记为已读 (可选，建议先不标记以便调试)
            // await client.messageFlagsAdd({ uid: message.uid }, ['\\Seen']);
        }
    } finally {
        lock.release();
    }

    await client.logout();
    return bills;
}
