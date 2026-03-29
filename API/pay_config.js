const fs = require('fs')
const path = require('path')

let config = {
    mchid: '16*******9', //商户号
    publicKey: '/key/apiclient_cert.pem', //公钥，绝对路径
    privateKey: '/key/apiclient_key.pem', //私钥，绝对路径
    system_url: 'http://127.0.0.1:3200', //系统域名
    key: 'as*********23', //APIv3密钥
    appid: 'wx**********a', //小程序appid
    secret: '88b************************17' //小程序后台管理的secret，可登录小程序后台查看
}

const hasRealValue = (value) => typeof value === 'string' && value.trim() !== '' && !value.includes('*')

config.getPublicKeyPath = () => path.resolve(__dirname, `.${config.publicKey}`)

config.getPrivateKeyPath = () => path.resolve(__dirname, `.${config.privateKey}`)

// For mock login testing, return false to trigger mock logic
config.hasMiniProgramConfig = () => false

config.hasWechatPayConfig = () => {
    if (!hasRealValue(config.appid) || !hasRealValue(config.mchid) || !hasRealValue(config.key)) {
        return false
    }
    try {
        const publicKeyStat = fs.statSync(config.getPublicKeyPath())
        const privateKeyStat = fs.statSync(config.getPrivateKeyPath())
        return publicKeyStat.size > 0 && privateKeyStat.size > 0
    } catch (error) {
        return false
    }
}

config.createWechatPay = () => {
    if (!config.hasWechatPayConfig()) {
        return null
    }
    const WxPay = require('wechatpay-node-v3')
    return new WxPay({
        appid: config.appid,
        mchid: config.mchid,
        publicKey: fs.readFileSync(config.getPublicKeyPath()),
        privateKey: fs.readFileSync(config.getPrivateKeyPath()),
    })
}

module.exports = config;
