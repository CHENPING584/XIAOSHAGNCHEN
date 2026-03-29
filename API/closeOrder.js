const config = require('./pay_config.js');
const request = require('superagent');
const path = require('path');

const db = require(path.join(__dirname, 'link', 'link.js'));

const pay = config.createWechatPay();

async function closeTimeoutOrders() {
    try {
        const selectQuery = 'SELECT id, order_no FROM `order` WHERE status = 0 AND delete_status = 0 AND TIMESTAMPDIFF(MINUTE, create_time, NOW()) > 30;';
        const timeoutOrders = await db.queryAsync(selectQuery);

        if (timeoutOrders.length > 0) {
            const orderIds = timeoutOrders.map((item) => item.id);
            const updateQuery = 'UPDATE `order` SET delete_status = 1 WHERE id IN (?)';
            await db.queryAsync(updateQuery, [orderIds]);

            if (pay) {
                for (const order of timeoutOrders) {
                    try {
                        await pay.close(order.order_no);
                        console.log(`Order ${order.order_no} has been closed.`);
                    } catch (error) {
                        console.error(`Error closing wechat order ${order.order_no}:`, error.message);
                    }
                }
            } else {
                console.error('WxPay 未初始化，已跳过关闭微信订单。');
            }
        }

        const updateCouponQuery = 'UPDATE coupon SET status = 2 WHERE status = 0 AND end_time < NOW();';
        await db.queryAsync(updateCouponQuery);
    } catch (error) {
        console.error('Error closing orders:', error.message);
    }
}

module.exports = { closeTimeoutOrders };
